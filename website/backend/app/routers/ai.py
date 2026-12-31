"""Router FastAPI untuk AI Tutor Gratis (Streaming SSE + Hybrid Adaptive RAG + 3 Mode)."""
from __future__ import annotations

import json
from typing import Any

from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.config import OVH_FREE_MODELS
from app.services.knowledge_rag import (
    build_effective_rag_query,
    knowledge_index,
    should_blend_active_context,
)
from app.services.ovh_client import build_messages, stream_ovh_chat

router = APIRouter(prefix="/api/ai", tags=["ai"])


class ChatMessage(BaseModel):
    role: str = Field(..., max_length=20)
    content: str = Field(..., max_length=6000)


class AiChatReq(BaseModel):
    messages: list[ChatMessage] = Field(..., max_length=20)
    mode: str = Field(default="guide", max_length=20)
    model: str | None = Field(default=None, max_length=80)
    active_context: dict[str, Any] | None = None
    top_k: int = Field(default=4, ge=1, le=6)


@router.get("/models")
def list_models() -> dict[str, Any]:
    return {"models": OVH_FREE_MODELS, "default": OVH_FREE_MODELS[0]}


@router.get("/search")
def search_knowledge(q: str, top_k: int = 8) -> dict[str, Any]:
    return {"query": q, "results": knowledge_index.search(q, top_k=top_k)}


@router.post("/chat")
async def ai_chat(req: AiChatReq) -> StreamingResponse:
    raw_msgs = [m.model_dump() for m in req.messages]
    last_user = next((m["content"] for m in reversed(raw_msgs) if m["role"] == "user"), "")
    rag_query, intent = build_effective_rag_query(raw_msgs, req.mode, req.active_context)
    include_ctx = should_blend_active_context(last_user, req.mode)
    citations = (
        []
        if intent == "chitchat"
        else knowledge_index.search(rag_query, top_k=req.top_k, strict_rag=True, intent=intent)
    )
    full_messages = build_messages(
        raw_msgs,
        mode=req.mode,
        context_chunks=citations,
        active_context=req.active_context,
        intent=intent,
        include_active_context=include_ctx,
    )

    async def event_stream():
        yield f"data: {json.dumps({'type': 'citations', 'citations': citations}, ensure_ascii=False)}\n\n"
        async for ev in stream_ovh_chat(full_messages, preferred_model=req.model):
            yield f"data: {json.dumps(ev, ensure_ascii=False)}\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
