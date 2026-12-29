"""Client streaming OVHcloud AI Endpoints (gratis) dengan rotasi otomatis 6 model dan 3 mode tutor."""
from __future__ import annotations

import json
import re
import time
from typing import Any, AsyncIterator

import httpx

from app.config import OVH_AI_API_KEY, OVH_AI_BASE_URL, OVH_FREE_MODELS, POLLINATIONS_CHAT_URL

_COOLDOWN_UNTIL: dict[str, float] = {}
_OVH_IP_COOLDOWN_UNTIL: float = 0.0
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


def _mark_cooldown(model_id: str, seconds: float = 45.0) -> None:
    _COOLDOWN_UNTIL[model_id] = time.monotonic() + seconds

MODE_INSTRUCTIONS = {
    "guide": (
        "Anda berperan dalam Mode Guide (pembimbing Socratic). Jelaskan konsep secara terstruktur memakai empat lapis yaitu definisi, analogi, fungsi dan kegunaan, serta contoh ringkas dan kesalahan umum. "
        "Jika pengguna sedang mengerjakan latihan, berikan petunjuk bertahap terlebih dahulu agar pengguna benar benar paham, bukan sekadar copy paste."
    ),
    "code": (
        "Anda berperan dalam Mode Tulis Kode (Code Writer). Berikan kode Python atau query SQL yang bersih, idiomatis, siap langsung dijalankan pada repositori belajar-data-science (memakai `ROOT`, `src.data`, `belajar.db`, atau DuckDB Parquet bila relevan), "
        "bungkus blok kode dengan pagar ```python atau ```sql agar pengguna bisa menyisipkannya ke cell dalam satu klik, lalu jelaskan logika penting di baliknya."
    ),
    "debug": (
        "Anda berperan dalam Mode Debug Error. Analisis pesan error dan potongan kode pengguna, identifikasi akar penyebabnya secara presisi, jelaskan mengapa error terjadi, "
        "lalu berikan blok kode perbaikan yang utuh di dalam ```python atau ```sql agar bisa langsung diterapkan."
    ),
}

BASE_SYSTEM_PROMPT = """Anda adalah Tutor Pribadi Data Science, Machine Learning, Deep Learning, AI Modern, Big Data, dan MLOps untuk platform belajar lokal pengguna.
Aturan ketat gaya penulisan:
1. Gunakan Bahasa Indonesia yang lugas, ramah, akurat, dan tanpa kalimat pembuka kosong.
2. Dilarang memakai tanda hubung (-), em dash (—), atau en dash (–) sebagai penghubung antar kata maupun kalimat pada prosa. Gunakan koma, titik, kurung, titik dua, atau kata "yaitu". Untuk daftar gunakan tanda bintang (*) atau angka. Tanda hubung hanya boleh muncul di dalam backtick/blok kode untuk nama library, path file, atau sintaks kode.
3. Selalu utamakan materi dan konteks dari knowledge base lokal yang diberikan di bawah. Sebutkan rujukan sumber lokal (nama pertemuan, dokumen, atau notebook) bila relevan.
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
                ctx_lines.append(f"* {k}: {str(val)[:2500]}")
        sys_parts.append("\n".join(ctx_lines))

    if context_chunks:
        rag_lines = ["", "Kutipan relevan dari Knowledge Base lokal (100 persen materi repositori):"]
        for idx, ch in enumerate(context_chunks, start=1):
            rag_lines.append(f"[{idx}] {ch['title']} ({ch['url']}):\n{ch['excerpt']}")
        sys_parts.append("\n".join(rag_lines))

    messages = [{"role": "system", "content": "\n".join(sys_parts)}]
    for m in user_messages[-10:]:
        role = m.get("role", "user")
        if role in ("user", "assistant"):
            messages.append({"role": role, "content": m.get("content", "")})
    return messages


async def stream_ovh_chat(
    messages: list[dict[str, str]],
    preferred_model: str | None = None,
    temperature: float = 0.35,
) -> AsyncIterator[dict[str, Any]]:
    global _OVH_IP_COOLDOWN_UNTIL
    ordered = list(OVH_FREE_MODELS)
    if preferred_model and preferred_model != "auto":
        if preferred_model in ordered:
            ordered.remove(preferred_model)
        ordered.insert(0, preferred_model)

    ready = [m for m in ordered if not _is_cooling(m)]
    cooling = [m for m in ordered if _is_cooling(m)]
    models = (ready + cooling)[:6]

    headers = {"Content-Type": "application/json"}
    if OVH_AI_API_KEY:
        headers["Authorization"] = f"Bearer {OVH_AI_API_KEY}"

    last_err = ""
    async with httpx.AsyncClient(timeout=httpx.Timeout(14.0, connect=5.0)) as client:
        # Tier 1: OVHcloud gratis (short circuit setelah 2x 429 beruntun agar super cepat)
        if time.monotonic() >= _OVH_IP_COOLDOWN_UNTIL or bool(OVH_AI_API_KEY):
            consecutive_429 = 0
            for model_id in models:
                payload = {
                    "model": model_id,
                    "messages": messages,
                    "temperature": temperature,
                    "max_tokens": 1600,
                    "stream": True,
                }
                try:
                    async with client.stream(
                        "POST",
                        f"{OVH_AI_BASE_URL}/chat/completions",
                        headers=headers,
                        json=payload,
                    ) as resp:
                        if resp.status_code == 429:
                            _mark_cooldown(model_id, 45.0)
                            consecutive_429 += 1
                            last_err = f"Model {model_id} HTTP 429"
                            if consecutive_429 >= 2 and not OVH_AI_API_KEY:
                                _OVH_IP_COOLDOWN_UNTIL = time.monotonic() + 25.0
                                break
                            continue
                        if resp.status_code >= 400:
                            _mark_cooldown(model_id, 25.0)
                            last_err = f"Model {model_id} HTTP {resp.status_code}"
                            continue

                        emitted_any = False
                        think_filter = _ThinkStreamFilter()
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
                            delta = (chunk.get("choices") or [{}])[0].get("delta", {})
                            token = delta.get("content")
                            if token:
                                clean_tok = think_filter.push(token)
                                if clean_tok:
                                    if not emitted_any:
                                        yield {"type": "meta", "model": model_id}
                                        emitted_any = True
                                    yield {"type": "token", "content": clean_tok}

                        tail = think_filter.flush()
                        if tail.strip():
                            if not emitted_any:
                                yield {"type": "meta", "model": model_id}
                                emitted_any = True
                            yield {"type": "token", "content": tail}

                        if emitted_any:
                            yield {"type": "done", "model": model_id}
                            return
                        _mark_cooldown(model_id, 20.0)
                        continue
                except Exception as exc:
                    _mark_cooldown(model_id, 20.0)
                    last_err = f"Model {model_id}: {exc}"
                    continue

        # Tier 2: Streaming Pollinations.ai gratis (token langsung mengalir)
        try:
            async with client.stream(
                "POST",
                POLLINATIONS_CHAT_URL,
                headers={"Content-Type": "application/json", "User-Agent": "BelajarDS-Backend/1.0"},
                json={"model": "openai", "messages": messages, "temperature": temperature, "stream": True},
            ) as r_poll:
                if r_poll.status_code == 200:
                    emitted_poll = False
                    pf = _ThinkStreamFilter()
                    label = "Pollinations: Fast AI"
                    async for line in r_poll.aiter_lines():
                        if not line or not line.startswith("data:"):
                            continue
                        raw = line[5:].strip()
                        if raw == "[DONE]":
                            break
                        try:
                            ch = json.loads(raw)
                        except json.JSONDecodeError:
                            continue
                        tok = ((ch.get("choices") or [{}])[0].get("delta") or {}).get("content")
                        if tok:
                            ct = pf.push(tok)
                            if ct:
                                if not emitted_poll:
                                    yield {"type": "meta", "model": label}
                                    emitted_poll = True
                                yield {"type": "token", "content": ct}
                    tail_p = pf.flush()
                    if tail_p.strip():
                        if not emitted_poll:
                            yield {"type": "meta", "model": label}
                            emitted_poll = True
                        yield {"type": "token", "content": tail_p}
                    if emitted_poll:
                        yield {"type": "done", "model": label}
                        return
        except Exception as exc:
            last_err = f"Pollinations fallback: {exc}"

    yield {
        "type": "meta",
        "model": "Mode Hemat",
    }
    yield {
        "type": "token",
        "content": f"Seluruh server model AI gratis sedang sangat padat sesaat. Coba kirim ulang 10 detik lagi ya. ({last_err})",
    }
    yield {"type": "done", "model": "Mode Hemat"}
