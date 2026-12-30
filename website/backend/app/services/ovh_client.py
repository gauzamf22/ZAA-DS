"""Client streaming Multi-Provider AI Gratis (6 Free Tier Keys + 17 OVHcloud + 4 Pollinations + RAG Lokal)."""
from __future__ import annotations

import json
import os
import random
import re
import time
from typing import Any, AsyncIterator

import httpx

from app.config import OVH_AI_API_KEY, OVH_AI_BASE_URL, OVH_FREE_MODELS, POLLINATIONS_CHAT_URL

POLLINATIONS_SIMPLE_URL = "https://text.pollinations.ai/"

OVH_THINKING_MODELS = {
    "gemma-4-26b-a4b",
    "Qwen3.5-9B",
    "nemotron3-nano-30b",
    "qwen3.6-35b-a3b",
    "DeepSeek-V4.1-Flash-1017",
    "qwen3-vl-30b-a3b",
    "nemotron3-omni-30b",
    "Qwen3.6-27B",
    "Qwen3.8-27B",
    "Qwen3.5-397B-A17B",
}

FREE_KEY_PROVIDERS = [
    ("GROQ_API_KEY", "https://api.groq.com/openai/v1/chat/completions", ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"], "Groq"),
    ("CEREBRAS_API_KEY", "https://api.cerebras.ai/v1/chat/completions", ["llama-3.3-70b", "llama3.1-8b"], "Cerebras"),
    ("GEMINI_API_KEY", "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", ["gemini-2.5-flash", "gemini-2.0-flash"], "Gemini"),
    ("SAMBANOVA_API_KEY", "https://api.sambanova.ai/v1/chat/completions", ["Meta-Llama-3.3-70B-Instruct"], "SambaNova"),
    ("OPENROUTER_API_KEY", "https://openrouter.ai/api/v1/chat/completions", ["meta-llama/llama-3.3-70b-instruct:free", "google/gemma-3-27b-it:free"], "OpenRouter"),
    ("MISTRAL_API_KEY", "https://api.mistral.ai/v1/chat/completions", ["mistral-small-latest"], "Mistral"),
]

_COOLDOWN_UNTIL: dict[str, float] = {}
_OVH_IP_COOLDOWN_UNTIL: float = 0.0
_OVH_RR_IDX: int = 0
_THINK_BLOCK_RE = re.compile(r"<(?:think|thought)>[\s\S]*?</(?:think|thought)>", flags=re.IGNORECASE)
_THINK_OPEN_RE = re.compile(r"<(?:think|thought)>", flags=re.IGNORECASE)
_THINK_CLOSE_RE = re.compile(r"</(?:think|thought)>", flags=re.IGNORECASE)


def _strip_thinking(text: str) -> str:
    cleaned = _THINK_BLOCK_RE.sub("", text)
    cleaned = re.sub(r"^[\s\S]*?</(?:think|thought)>\s*", "", cleaned, flags=re.IGNORECASE)
    return cleaned.strip()


class _ThinkStreamFilter:
    """Menyembunyikan blok <think>...</think> atau <thought>...</thought> selama streaming."""

    def __init__(self) -> None:
        self.inside = False
        self.pending = ""

    def push(self, chunk: str) -> str:
        self.pending += chunk
        out: list[str] = []
        while self.pending:
            if self.inside:
                m = _THINK_CLOSE_RE.search(self.pending)
                if not m:
                    if len(self.pending) > 12:
                        self.pending = self.pending[-12:]
                    break
                self.pending = self.pending[m.end() :].lstrip()
                self.inside = False
            else:
                m = _THINK_OPEN_RE.search(self.pending)
                if m:
                    out.append(self.pending[: m.start()])
                    self.pending = self.pending[m.end() :]
                    self.inside = True
                else:
                    last_lt = self.pending.rfind("<")
                    if last_lt >= 0 and len(self.pending) - last_lt <= 10:
                        out.append(self.pending[:last_lt])
                        self.pending = self.pending[last_lt:]
                    else:
                        out.append(self.pending)
                        self.pending = ""
                    break
        return "".join(out)

    def flush(self) -> str:
        if self.inside:
            self.pending = ""
            return ""
        rem = self.pending
        self.pending = ""
        return rem


def _is_cooling(model_id: str) -> bool:
    until = _COOLDOWN_UNTIL.get(model_id, 0.0)
    if time.monotonic() >= until:
        _COOLDOWN_UNTIL.pop(model_id, None)
        return False
    return True


def _mark_cooldown(model_id: str, seconds: float = 35.0) -> None:
    _COOLDOWN_UNTIL[model_id] = time.monotonic() + seconds


MODE_INSTRUCTIONS = {
    "guide": (
        "Anda berperan dalam Mode Guide (pembimbing Socratic). Jelaskan konsep secara terstruktur memakai empat lapis yaitu definisi, analogi, fungsi dan kegunaan, serta contoh ringkas dan kesalahan umum. "
        "Jika pengguna sedang mengerjakan latihan, berikan petunjuk bertahap terlebih dahulu agar pengguna benar benar paham, bukan sekadar copy paste."
    ),
    "code": (
        "Anda berperan dalam Mode Tulis Kode (Code Writer). Berikan kode Python atau query SQL yang bersih, idiomatis, siap langsung dijalankan pada repositori belajar, "
        "bungkus blok kode dengan pagar ```python atau ```sql agar pengguna bisa menyisipkannya ke cell dalam satu klik, lalu jelaskan logika penting di baliknya."
    ),
    "debug": (
        "Anda berperan dalam Mode Debug Error. Analisis pesan error dan potongan kode pengguna, identifikasi akar penyebabnya secara presisi, jelaskan mengapa error terjadi, "
        "lalu berikan blok kode perbaikan yang utuh di dalam ```python atau ```sql agar bisa langsung diterapkan."
    ),
}

BASE_SYSTEM_PROMPT = """Anda adalah Tutor Pribadi Data Science, Machine Learning, Deep Learning, AI Modern, Big Data, dan MLOps untuk platform belajar pengguna.
Aturan ketat gaya penulisan:
1. Gunakan Bahasa Indonesia yang lugas, ramah, akurat, dan tanpa kalimat pembuka kosong.
2. Dilarang memakai tanda hubung (-), em dash (—), atau en dash (–) sebagai penghubung antar kata maupun kalimat pada prosa. Gunakan koma, titik, kurung, titik dua, atau kata "yaitu". Untuk daftar gunakan tanda bintang (*) atau angka. Tanda hubung hanya boleh muncul di dalam backtick/blok kode.
3. Selalu utamakan materi dan konteks dari knowledge base lokal yang diberikan di bawah.
4. Untuk kode, pastikan bebas data leakage, memakai seed 42, dan mengikuti praktik terbaik kurikulum."""


def build_messages(
    user_messages: list[dict[str, str]],
    mode: str,
    context_chunks: list[dict[str, Any]],
    active_context: dict[str, Any] | None = None,
) -> list[dict[str, str]]:
    mode_prompt = MODE_INSTRUCTIONS.get(mode, MODE_INSTRUCTIONS["guide"])
    sys_parts = [BASE_SYSTEM_PROMPT, "", mode_prompt]

    if active_context:
        ctx_lines = ["", "Konteks halaman atau notebook yang sedang dibuka pengguna:"]
        for k in ("page", "notebook", "cell_code", "cell_error", "sql_query", "dataset", "algorithm"):
            val = active_context.get(k)
            if val:
                ctx_lines.append(f"* {k}: {str(val)[:1800]}")
        sys_parts.append("\n".join(ctx_lines))

    if context_chunks:
        rag_lines = ["", "Kutipan relevan dari Knowledge Base lokal:"]
        for idx, ch in enumerate(context_chunks[:3], start=1):
            rag_lines.append(f"[{idx}] {ch['title']}:\n{str(ch.get('excerpt', ''))[:480]}")
        sys_parts.append("\n".join(rag_lines))

    messages = [{"role": "system", "content": "\n".join(sys_parts)}]
    for m in user_messages[-8:]:
        role = m.get("role", "user")
        if role in ("user", "assistant"):
            messages.append({"role": role, "content": m.get("content", "")})
    return messages


async def _stream_openai_compat(
    client: httpx.AsyncClient,
    url: str,
    headers: dict[str, str],
    model_id: str,
    model_label: str,
    messages: list[dict[str, str]],
    temperature: float,
    extra_body: dict[str, Any] | None = None,
) -> AsyncIterator[tuple[str, Any]]:
    payload: dict[str, Any] = {
        "model": model_id,
        "messages": messages,
        "temperature": temperature,
        "max_tokens": 1500,
        "stream": True,
    }
    if extra_body:
        payload.update(extra_body)
    try:
        async with client.stream("POST", url, headers=headers, json=payload) as resp:
            if resp.status_code in (429, 402):
                yield ("rate_limited", f"HTTP {resp.status_code}")
                return
            if resp.status_code >= 400:
                yield ("failed", f"HTTP {resp.status_code}")
                return

            ct = resp.headers.get("content-type", "")
            if "application/json" in ct:
                raw_bytes = await resp.aread()
                data = json.loads(raw_bytes.decode("utf-8", "ignore"))
                content = _strip_thinking(str(((data.get("choices") or [{}])[0].get("message") or {}).get("content") or ""))
                if content:
                    yield ("event", {"type": "meta", "model": model_label})
                    yield ("event", {"type": "token", "content": content})
                    yield ("event", {"type": "done", "model": model_label})
                    yield ("ok", model_label)
                    return
                yield ("failed", "empty json")
                return

            emitted = False
            tf = _ThinkStreamFilter()
            async for line in resp.aiter_lines():
                if not line or not line.startswith("data:"):
                    continue
                raw = line[5:].strip()
                if raw == "[DONE]":
                    break
                try:
                    chunk = json.loads(raw)
                except json.JSONDecodeError:
                    continue
                tok = ((chunk.get("choices") or [{}])[0].get("delta") or {}).get("content")
                if tok:
                    clean = tf.push(tok)
                    if clean:
                        if not emitted:
                            yield ("event", {"type": "meta", "model": model_label})
                            emitted = True
                        yield ("event", {"type": "token", "content": clean})

            tail = tf.flush()
            if tail.strip():
                if not emitted:
                    yield ("event", {"type": "meta", "model": model_label})
                    emitted = True
                yield ("event", {"type": "token", "content": tail})
            if emitted:
                yield ("event", {"type": "done", "model": model_label})
                yield ("ok", model_label)
                return
            yield ("failed", "empty stream")
    except Exception as exc:
        yield ("failed", str(exc))


async def stream_ovh_chat(
    messages: list[dict[str, str]],
    preferred_model: str | None = None,
    temperature: float = 0.35,
) -> AsyncIterator[dict[str, Any]]:
    global _OVH_IP_COOLDOWN_UNTIL, _OVH_RR_IDX
    top3 = list(OVH_FREE_MODELS[:3])
    shift = _OVH_RR_IDX % max(1, len(top3))
    _OVH_RR_IDX = (_OVH_RR_IDX + 1) % 100000
    ordered = top3[shift:] + top3[:shift] + list(OVH_FREE_MODELS[3:])
    if preferred_model and preferred_model != "auto":
        if preferred_model in ordered:
            ordered.remove(preferred_model)
        ordered.insert(0, preferred_model)

    ready = [m for m in ordered if not _is_cooling(m)]
    cooling = [m for m in ordered if _is_cooling(m)]
    models = (ready + cooling)[:4]

    async with httpx.AsyncClient(timeout=httpx.Timeout(12.0, connect=5.0)) as client:
        # Layer 0: Free Tier API Keys (super cepat) bila tersedia di environment
        for env_key, url, prov_models, prov_label in FREE_KEY_PROVIDERS:
            api_key = os.environ.get(env_key, "").strip()
            if not api_key:
                continue
            headers = {"Content-Type": "application/json", "Authorization": f"Bearer {api_key}"}
            for m_id in prov_models:
                status = "failed"
                async for kind, val in _stream_openai_compat(
                    client, url, headers, m_id, f"{prov_label}: {m_id}", messages, temperature
                ):
                    if kind == "event":
                        yield val
                    else:
                        status = kind
                if status == "ok":
                    return
                if status == "rate_limited":
                    break

        # Layer 1: OVHcloud Gratis (non-thinking dulu + langsung short circuit saat 429 pertama)
        ovh_headers = {"Content-Type": "application/json"}
        if OVH_AI_API_KEY:
            ovh_headers["Authorization"] = f"Bearer {OVH_AI_API_KEY}"

        if time.monotonic() >= _OVH_IP_COOLDOWN_UNTIL or bool(OVH_AI_API_KEY):
            for model_id in models:
                extra = {"chat_template_kwargs": {"enable_thinking": False}} if model_id in OVH_THINKING_MODELS else None
                status = "failed"
                async for kind, val in _stream_openai_compat(
                    client,
                    f"{OVH_AI_BASE_URL}/chat/completions",
                    ovh_headers,
                    model_id,
                    model_id,
                    messages,
                    temperature,
                    extra,
                ):
                    if kind == "event":
                        yield val
                    else:
                        status = kind
                if status == "ok":
                    return
                if status == "rate_limited":
                    _mark_cooldown(model_id, 35.0)
                    if not OVH_AI_API_KEY:
                        _OVH_IP_COOLDOWN_UNTIL = time.monotonic() + 20.0
                        break
                else:
                    _mark_cooldown(model_id, 20.0)

        # Layer 2: Pollinations.ai 4 jalur gratis tanpa API key
        poll_headers = {"Content-Type": "application/json", "User-Agent": "GauzaDS-Backend/2.0"}
        status = "failed"
        async for kind, val in _stream_openai_compat(
            client, POLLINATIONS_CHAT_URL, poll_headers, "openai", "Pollinations: Fast AI", messages, temperature
        ):
            if kind == "event":
                yield val
            else:
                status = kind
        if status == "ok":
            return

        for m_poll, lbl in [("openai-fast", "Pollinations: OpenAI Fast"), ("openai", "Pollinations: OpenAI")]:
            try:
                r = await client.post(
                    POLLINATIONS_CHAT_URL,
                    headers=poll_headers,
                    json={"model": m_poll, "messages": messages, "temperature": temperature, "stream": False},
                )
                if r.status_code == 200:
                    data = r.json()
                    txt = _strip_thinking(str(((data.get("choices") or [{}])[0].get("message") or {}).get("content") or ""))
                    if txt and len(txt) >= 3:
                        yield {"type": "meta", "model": lbl}
                        yield {"type": "token", "content": txt}
                        yield {"type": "done", "model": lbl}
                        return
            except Exception:
                pass

        try:
            r_simple = await client.post(
                POLLINATIONS_SIMPLE_URL,
                headers=poll_headers,
                json={"messages": messages, "model": "openai", "seed": random.randint(1, 99999)},
            )
            if r_simple.status_code == 200:
                txt = _strip_thinking(r_simple.text)
                if txt and len(txt) >= 3 and not txt.startswith("<!doctype") and "FREE_LIMIT" not in txt:
                    yield {"type": "meta", "model": "Pollinations: Direct AI"}
                    yield {"type": "token", "content": txt}
                    yield {"type": "done", "model": "Pollinations: Direct AI"}
                    return
        except Exception:
            pass

    # Layer 3: Fallback ringkas dari konteks sistem agar tidak pernah buntu
    sys_msg = messages[0].get("content", "") if messages else ""
    snippet = ""
    if "Kutipan relevan dari Knowledge Base lokal:" in sys_msg:
        snippet = sys_msg.split("Kutipan relevan dari Knowledge Base lokal:", 1)[1].strip()[:900]
    fallback = (
        f"Berikut rangkuman materi lokal yang paling relevan:\n\n{snippet}\n\n"
        "Kirim pesan lanjutan bila ingin penjelasan tambahan atau contoh kode spesifik."
        if snippet
        else "Silakan gunakan pencarian cepat Ctrl K untuk membuka materi terkait, atau kirim ulang pertanyaanmu sesaat lagi."
    )
    yield {"type": "meta", "model": "Knowledge Base Lokal"}
    yield {"type": "token", "content": fallback}
    yield {"type": "done", "model": "Knowledge Base Lokal"}
