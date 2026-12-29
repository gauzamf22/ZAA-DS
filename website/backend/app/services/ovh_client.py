"""Client streaming OVHcloud AI Endpoints (gratis) dengan rotasi otomatis 6 model dan 3 mode tutor."""
from __future__ import annotations

import json
from typing import Any, AsyncIterator

import httpx

from app.config import OVH_AI_API_KEY, OVH_AI_BASE_URL, OVH_FREE_MODELS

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
    models = list(OVH_FREE_MODELS)
    if preferred_model and preferred_model in models:
        models.remove(preferred_model)
        models.insert(0, preferred_model)
    elif preferred_model:
        models.insert(0, preferred_model)

    headers = {"Content-Type": "application/json"}
    if OVH_AI_API_KEY:
        headers["Authorization"] = f"Bearer {OVH_AI_API_KEY}"

    last_err = ""
    async with httpx.AsyncClient(timeout=httpx.Timeout(60.0, connect=15.0)) as client:
        for model_id in models:
            payload = {
                "model": model_id,
                "messages": messages,
                "temperature": temperature,
                "max_tokens": 2400,
                "stream": True,
            }
            try:
                async with client.stream(
                    "POST",
                    f"{OVH_AI_BASE_URL}/chat/completions",
                    headers=headers,
                    json=payload,
                ) as resp:
                    if resp.status_code in (429, 500, 502, 503, 504):
                        last_err = f"Model {model_id} mengembalikan HTTP {resp.status_code}"
                        continue
                    if resp.status_code >= 400:
                        body = await resp.aread()
                        last_err = f"Model {model_id} HTTP {resp.status_code}: {body.decode('utf-8', 'ignore')[:200]}"
                        continue

                    emitted_any = False
                    reasoning_fallback: list[str] = []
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
                            if not emitted_any:
                                yield {"type": "meta", "model": model_id}
                                emitted_any = True
                            yield {"type": "token", "content": token}
                        elif delta.get("reasoning") or delta.get("reasoning_content"):
                            reasoning_fallback.append(delta.get("reasoning") or delta.get("reasoning_content"))

                    if emitted_any:
                        yield {"type": "done", "model": model_id}
                        return
                    if reasoning_fallback:
                        yield {"type": "meta", "model": model_id}
                        yield {"type": "token", "content": "".join(reasoning_fallback)}
                        yield {"type": "done", "model": model_id}
                        return
                    last_err = f"Model {model_id} selesai tanpa token konten"
                    continue
            except Exception as exc:
                last_err = f"Model {model_id} gagal dihubungi: {exc}"
                continue

    yield {
        "type": "error",
        "message": f"Seluruh model OVHcloud AI sedang sibuk atau terkena batas laju. Detail terakhir: {last_err}",
    }
