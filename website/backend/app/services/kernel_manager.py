"""Prewarmed IPython Kernel Pool, WebSocket Streaming, dan Live Variable Inspector."""
from __future__ import annotations

import asyncio
import json
import os
import queue
import re
import threading
import time
from dataclasses import dataclass, field
from typing import Any, AsyncIterator

import psutil
from jupyter_client import KernelManager

from app.config import KERNEL_EXEC_TIMEOUT, PREWARM_KERNEL, SOURCE_ROOT

IS_CLOUD_MODE = os.environ.get("BACKEND_MODE", "").lower() == "fastapi-cloud"
MAX_ACTIVE_KERNELS = int(os.environ.get("MAX_ACTIVE_KERNELS", "4" if IS_CLOUD_MODE else "12"))
KERNEL_IDLE_TTL_SEC = int(os.environ.get("KERNEL_IDLE_TTL_SEC", "300" if IS_CLOUD_MODE else "1800"))
MAX_MEMORY_PCT = float(os.environ.get("MAX_KERNEL_MEMORY_PCT", "88.0"))


class KernelBusyError(RuntimeError):
    """Dilempar saat kapasitas kernel server penuh agar frontend otomatis beralih ke Browser WASM."""


class KernelSecurityError(RuntimeError):
    """Dilempar saat kode melanggar batas sandbox keamanan pada mode cloud publik."""


_SECRET_ENV_SUBSTRINGS = ("KEY", "TOKEN", "SECRET", "PASSWORD", "CREDENTIAL", "AUTH", "RAILWAY_", "RENDER_", "VERCEL_", "WA_")
_CLOUD_FORBIDDEN_CODE = re.compile(
    r"(?:"
    r"\b(?:subprocess|pty|ctypes|fcntl|termios|resource|socket|http\.server|xmlrpc|ftplib|smtplib|telnetlib)\b"
    r"|os\.(?:system|popen|exec\w*|spawn\w*|fork\w*|kill|remove|unlink|rmdir|chmod|chown|environ)"
    r"|shutil\.rmtree"
    r"|__import__\s*\(\s*['\"](?:os|subprocess|socket|sys|shutil|ctypes)['\"]"
    r"|open\s*\(\s*['\"](?:/etc/|/proc/|/root/|/sys/)"
    r")",
    flags=re.IGNORECASE,
)


def _sanitized_kernel_env() -> dict[str, str]:
    safe: dict[str, str] = {}
    for k, v in os.environ.items():
        ku = k.upper()
        if any(bad in ku for bad in _SECRET_ENV_SUBSTRINGS):
            continue
        safe[k] = v
    safe["MPLBACKEND"] = "module://matplotlib_inline.backend_inline"
    safe["PYTHONIOENCODING"] = "utf-8"
    return safe


def _validate_cloud_code(code: str) -> None:
    if not IS_CLOUD_MODE:
        return
    if len(code) > 40_000:
        raise KernelSecurityError("Ukuran kode melebihi batas aman 40 KB pada server cloud publik.")
    m = _CLOUD_FORBIDDEN_CODE.search(code)
    if m:
        raise KernelSecurityError(
            f"Perintah sistem sensitif ({m.group(0)}) diblokir pada server cloud publik. Jalankan pada Docker lokal jika memerlukan akses OS penuh."
        )

ANSI_ESCAPE = re.compile(r"\x1B(?:[@-Z\\-_]|\[[0-?]*[ -/]*[@-~])")

BOOTSTRAP_WARMUP = f"""
import os, sys
os.environ["MPLBACKEND"] = "module://matplotlib_inline.backend_inline"
if {str(SOURCE_ROOT)!r} not in sys.path:
    sys.path.insert(0, {str(SOURCE_ROOT)!r})
try:
    import matplotlib
    matplotlib.use("module://matplotlib_inline.backend_inline", force=True)
except Exception:
    pass
"""

INSPECT_VARS_CODE = """
import json as _json
_out = []
for _k, _v in list(globals().items()):
    if _k.startswith("_") or _k in ("In", "Out", "get_ipython", "exit", "quit", "open"):
        continue
    _t = type(_v).__name__
    if _t in ("module", "function", "type", "builtin_function_or_method"):
        continue
    _shape = ""
    _preview = ""
    try:
        if hasattr(_v, "shape"):
            _shape = str(tuple(_v.shape))
        elif isinstance(_v, (list, dict, tuple, set, str)):
            _shape = f"len={len(_v)}"
        _preview = repr(_v).replace("\\n", " ")[:90]
    except Exception:
        _preview = "<objek>"
    _out.append({"name": _k, "type": _t, "shape": _shape, "preview": _preview})
print("__VAR_INSPECT__" + _json.dumps(_out[:60]))
"""


@dataclass
class KernelSession:
    session_id: str
    km: KernelManager
    kc: Any
    lock: threading.Lock = field(default_factory=threading.Lock)
    execution_count: int = 0
    status: str = "idle"
    last_used: float = field(default_factory=time.time)


_CLOUD_SSRF_GUARD_CODE = """
def _install_zaads_ssrf_guard():
    import ipaddress as _ipaddr
    import socket as _sock
    from urllib.parse import urlparse as _urlparse

    def _assert_public_url(url):
        try:
            parsed = _urlparse(str(url))
        except Exception:
            return
        scheme = (parsed.scheme or "").lower()
        if scheme not in ("http", "https"):
            return
        host = (parsed.hostname or "").strip().lower()
        if not host:
            raise PermissionError("Hostname tujuan tidak valid.")
        if host in ("localhost", "ip6-localhost", "metadata.google.internal") or host.endswith((".internal", ".local", ".localhost")):
            raise PermissionError(f"Akses ke jaringan internal ({host}) diblokir pada mode cloud.")
        try:
            infos = _sock.getaddrinfo(host, parsed.port or (443 if scheme == "https" else 80))
        except Exception:
            return
        for info in infos:
            ip_str = info[4][0]
            try:
                ip_obj = _ipaddr.ip_address(ip_str)
                if ip_obj.is_private or ip_obj.is_loopback or ip_obj.is_link_local or ip_obj.is_reserved or ip_obj.is_multicast:
                    raise PermissionError(f"Akses ke IP privat/internal ({ip_str}) diblokir pada mode cloud.")
            except ValueError:
                pass

    try:
        import requests.adapters as _req_adp
        _orig_send = _req_adp.HTTPAdapter.send
        def _safe_req_send(self, request, *args, **kwargs):
            _assert_public_url(getattr(request, "url", ""))
            return _orig_send(self, request, *args, **kwargs)
        _req_adp.HTTPAdapter.send = _safe_req_send
    except Exception:
        pass

    try:
        import urllib.request as _ureq
        _orig_open = _ureq.OpenerDirector.open
        def _safe_uopen(self, fullurl, *args, **kwargs):
            target = fullurl.full_url if hasattr(fullurl, "full_url") else str(fullurl)
            _assert_public_url(target)
            return _orig_open(self, fullurl, *args, **kwargs)
        _ureq.OpenerDirector.open = _safe_uopen
    except Exception:
        pass

    try:
        import httpx as _httpx
        _orig_hsend = _httpx.Client.send
        def _safe_hsend(self, request, *args, **kwargs):
            _assert_public_url(str(getattr(request, "url", "")))
            return _orig_hsend(self, request, *args, **kwargs)
        _httpx.Client.send = _safe_hsend
    except Exception:
        pass

_install_zaads_ssrf_guard()
del _install_zaads_ssrf_guard
"""


class StatefulKernelPool:
    def __init__(self) -> None:
        self._sessions: dict[str, KernelSession] = {}
        self._warm_queue: queue.Queue[tuple[KernelManager, Any]] = queue.Queue(maxsize=2)
        self._pool_lock = threading.Lock()
        self._shutdown = False

    def _spawn_raw_kernel(self) -> tuple[KernelManager, Any]:
        env = _sanitized_kernel_env()
        km = KernelManager(kernel_name="python3")
        km.start_kernel(cwd=str(SOURCE_ROOT), env=env)
        kc = km.client()
        kc.start_channels()
        kc.wait_for_ready(timeout=30)
        self._run_silent(kc, BOOTSTRAP_WARMUP)
        if IS_CLOUD_MODE:
            self._run_silent(
                kc,
                "import resource\n"
                "try:\n"
                "  resource.setrlimit(resource.RLIMIT_CPU, (25, 25))\n"
                "  resource.setrlimit(resource.RLIMIT_FSIZE, (16 * 1024 * 1024, 16 * 1024 * 1024))\n"
                "except Exception:\n"
                "  pass\n" + _CLOUD_SSRF_GUARD_CODE,
            )
        return km, kc

    def _run_silent(self, kc: Any, code: str) -> str:
        msg_id = kc.execute(code, silent=False, store_history=False)
        stdout_buf = []
        deadline = time.time() + 20
        while time.time() < deadline:
            try:
                msg = kc.get_iopub_msg(timeout=0.5)
            except queue.Empty:
                continue
            if msg.get("parent_header", {}).get("msg_id") != msg_id:
                continue
            mtype = msg.get("msg_type")
            content = msg.get("content", {})
            if mtype == "stream" and content.get("name") == "stdout":
                stdout_buf.append(content.get("text", ""))
            elif mtype == "status" and content.get("execution_state") == "idle":
                break
        return "".join(stdout_buf)

    def _refill_warm_async(self) -> None:
        if not PREWARM_KERNEL or self._shutdown:
            return

        def _worker() -> None:
            if self._warm_queue.full() or self._shutdown:
                return
            try:
                pair = self._spawn_raw_kernel()
                try:
                    self._warm_queue.put_nowait(pair)
                except queue.Full:
                    km, kc = pair
                    kc.stop_channels()
                    km.shutdown_kernel(now=True)
            except Exception:
                pass

        threading.Thread(target=_worker, daemon=True).start()

    def start_prewarm(self) -> None:
        self._refill_warm_async()
        threading.Thread(target=self._idle_reaper_loop, daemon=True).start()

    def _shutdown_session(self, sess: KernelSession) -> None:
        try:
            sess.kc.stop_channels()
            sess.km.shutdown_kernel(now=True)
        except Exception:
            pass

    def _reap_idle_kernels(self) -> int:
        now = time.time()
        to_close: list[KernelSession] = []
        with self._pool_lock:
            for sid, sess in list(self._sessions.items()):
                if not sess.km.is_alive() or (sess.status == "idle" and (now - sess.last_used) > KERNEL_IDLE_TTL_SEC):
                    to_close.append(self._sessions.pop(sid))
        for sess in to_close:
            self._shutdown_session(sess)
        return len(to_close)

    def _idle_reaper_loop(self) -> None:
        while not self._shutdown:
            time.sleep(45)
            try:
                self._reap_idle_kernels()
            except Exception:
                pass

    def get_or_create(self, session_id: str) -> KernelSession:
        with self._pool_lock:
            existing = self._sessions.get(session_id)
            if existing and existing.km.is_alive():
                existing.last_used = time.time()
                return existing

        # Bersihkan kernel idle terlebih dahulu sebelum membuat kernel baru (anti OOM)
        self._reap_idle_kernels()

        evicted: KernelSession | None = None
        with self._pool_lock:
            if len(self._sessions) >= MAX_ACTIVE_KERNELS:
                idle_candidates = [s for s in self._sessions.values() if s.status == "idle"]
                if idle_candidates:
                    oldest = min(idle_candidates, key=lambda s: s.last_used)
                    evicted = self._sessions.pop(oldest.session_id, None)
                else:
                    raise KernelBusyError("Seluruh slot kernel server sedang sibuk; beralih otomatis ke Browser WASM.")

        if evicted:
            self._shutdown_session(evicted)

        try:
            if psutil.virtual_memory().percent >= MAX_MEMORY_PCT:
                raise KernelBusyError("Memori server mendekati batas aman; beralih otomatis ke Browser WASM.")
        except KernelBusyError:
            raise
        except Exception:
            pass

        try:
            km, kc = self._warm_queue.get_nowait()
        except queue.Empty:
            km, kc = self._spawn_raw_kernel()

        self._refill_warm_async()
        sess = KernelSession(session_id=session_id, km=km, kc=kc)
        with self._pool_lock:
            self._sessions[session_id] = sess
        return sess

    def _format_iopub_msg(self, msg: dict[str, Any]) -> dict[str, Any] | None:
        mtype = msg.get("msg_type")
        content = msg.get("content", {})
        if mtype == "stream":
            return {
                "output_type": "stream",
                "name": content.get("name", "stdout"),
                "text": ANSI_ESCAPE.sub("", content.get("text", "")),
            }
        if mtype in ("display_data", "execute_result"):
            data = content.get("data", {})
            cleaned: dict[str, Any] = {}
            for k in ("image/png", "image/svg+xml", "text/html", "text/plain"):
                if k in data:
                    val = data[k]
                    if isinstance(val, bytes):
                        import base64
                        val = base64.b64encode(val).decode("ascii")
                    cleaned[k] = val
            return {
                "output_type": mtype,
                "data": cleaned,
                "execution_count": content.get("execution_count"),
            }
        if mtype == "error":
            tb = [ANSI_ESCAPE.sub("", line) for line in content.get("traceback", [])]
            return {
                "output_type": "error",
                "ename": content.get("ename", "Error"),
                "evalue": ANSI_ESCAPE.sub("", content.get("evalue", "")),
                "traceback": tb,
            }
        return None

    def execute_sync(self, session_id: str, code: str, timeout: int = KERNEL_EXEC_TIMEOUT) -> dict[str, Any]:
        _validate_cloud_code(code)
        eff_timeout = min(timeout, 25) if IS_CLOUD_MODE else timeout
        sess = self.get_or_create(session_id)
        with sess.lock:
            sess.status = "busy"
            sess.last_used = time.time()
            started = time.perf_counter()
            outputs: list[dict[str, Any]] = []
            had_error = False
            try:
                msg_id = sess.kc.execute(code)
                sess.execution_count += 1
                deadline = time.time() + eff_timeout
                while time.time() < deadline:
                    try:
                        msg = sess.kc.get_iopub_msg(timeout=0.25)
                    except queue.Empty:
                        continue
                    if msg.get("parent_header", {}).get("msg_id") != msg_id:
                        continue
                    mtype = msg.get("msg_type")
                    if mtype == "status" and msg.get("content", {}).get("execution_state") == "idle":
                        break
                    formatted = self._format_iopub_msg(msg)
                    if formatted:
                        if formatted["output_type"] == "error":
                            had_error = True
                        outputs.append(formatted)
                else:
                    sess.km.interrupt_kernel()
                    had_error = True
                    outputs.append(
                        {
                            "output_type": "error",
                            "ename": "TimeoutError",
                            "evalue": f"Eksekusi melebihi batas {timeout} detik dan dihentikan otomatis.",
                            "traceback": [],
                        }
                    )
            finally:
                sess.status = "idle"
                sess.last_used = time.time()

            elapsed_ms = round((time.perf_counter() - started) * 1000, 1)
            return {
                "session_id": session_id,
                "execution_count": sess.execution_count,
                "elapsed_ms": elapsed_ms,
                "status": "error" if had_error else "ok",
                "outputs": outputs,
            }

    async def execute_stream(self, session_id: str, code: str, timeout: int = KERNEL_EXEC_TIMEOUT) -> AsyncIterator[dict[str, Any]]:
        """Alirkan output per event secara real time untuk WebSocket tanpa jeda."""
        sess = await asyncio.to_thread(self.get_or_create, session_id)
        event_q: asyncio.Queue[dict[str, Any] | None] = asyncio.Queue()
        loop = asyncio.get_running_loop()

        def _runner() -> None:
            with sess.lock:
                sess.status = "busy"
                started = time.perf_counter()
                had_error = False
                try:
                    msg_id = sess.kc.execute(code)
                    sess.execution_count += 1
                    loop.call_soon_threadsafe(
                        event_q.put_nowait,
                        {"type": "start", "execution_count": sess.execution_count},
                    )
                    deadline = time.time() + timeout
                    while time.time() < deadline:
                        try:
                            msg = sess.kc.get_iopub_msg(timeout=0.1)
                        except queue.Empty:
                            continue
                        if msg.get("parent_header", {}).get("msg_id") != msg_id:
                            continue
                        mtype = msg.get("msg_type")
                        if mtype == "status" and msg.get("content", {}).get("execution_state") == "idle":
                            break
                        formatted = self._format_iopub_msg(msg)
                        if formatted:
                            if formatted["output_type"] == "error":
                                had_error = True
                            loop.call_soon_threadsafe(
                                event_q.put_nowait,
                                {"type": "output", "output": formatted},
                            )
                    else:
                        sess.km.interrupt_kernel()
                        had_error = True
                        loop.call_soon_threadsafe(
                            event_q.put_nowait,
                            {
                                "type": "output",
                                "output": {
                                    "output_type": "error",
                                    "ename": "TimeoutError",
                                    "evalue": f"Melebihi batas {timeout} detik.",
                                    "traceback": [],
                                },
                            },
                        )
                finally:
                    sess.status = "idle"
                    sess.last_used = time.time()
                    elapsed_ms = round((time.perf_counter() - started) * 1000, 1)
                    loop.call_soon_threadsafe(
                        event_q.put_nowait,
                        {
                            "type": "done",
                            "status": "error" if had_error else "ok",
                            "execution_count": sess.execution_count,
                            "elapsed_ms": elapsed_ms,
                        },
                    )
                    loop.call_soon_threadsafe(event_q.put_nowait, None)

        threading.Thread(target=_runner, daemon=True).start()
        while True:
            item = await event_q.get()
            if item is None:
                break
            yield item

    def get_variables(self, session_id: str) -> list[dict[str, str]]:
        sess = self._sessions.get(session_id)
        if not sess or not sess.km.is_alive():
            return []
        with sess.lock:
            raw = self._run_silent(sess.kc, INSPECT_VARS_CODE)
        for line in raw.splitlines():
            if line.startswith("__VAR_INSPECT__"):
                try:
                    return json.loads(line[len("__VAR_INSPECT__") :])
                except json.JSONDecodeError:
                    return []
        return []

    def restart(self, session_id: str) -> dict[str, Any]:
        with self._pool_lock:
            old = self._sessions.pop(session_id, None)
        if old:
            try:
                old.kc.stop_channels()
                old.km.shutdown_kernel(now=True)
            except Exception:
                pass
        self.get_or_create(session_id)
        return {"session_id": session_id, "status": "restarted"}

    def interrupt(self, session_id: str) -> dict[str, Any]:
        sess = self._sessions.get(session_id)
        if sess and sess.km.is_alive():
            sess.km.interrupt_kernel()
            return {"session_id": session_id, "status": "interrupted"}
        return {"session_id": session_id, "status": "not_running"}

    def status_summary(self) -> dict[str, Any]:
        return {
            "active_sessions": len(self._sessions),
            "warm_kernels_ready": self._warm_queue.qsize(),
            "sessions": [
                {
                    "session_id": s.session_id,
                    "status": s.status,
                    "execution_count": s.execution_count,
                    "alive": s.km.is_alive(),
                }
                for s in self._sessions.values()
            ],
        }

    def shutdown_all(self) -> None:
        self._shutdown = True
        with self._pool_lock:
            sessions = list(self._sessions.values())
            self._sessions.clear()
        for s in sessions:
            try:
                s.kc.stop_channels()
                s.km.shutdown_kernel(now=True)
            except Exception:
                pass
        while not self._warm_queue.empty():
            try:
                km, kc = self._warm_queue.get_nowait()
                kc.stop_channels()
                km.shutdown_kernel(now=True)
            except Exception:
                pass


kernel_pool = StatefulKernelPool()
