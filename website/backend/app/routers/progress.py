"""Router Persistensi Progress Belajar & Riwayat Chat Session (SQLite per client_id)."""
from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Query
from pydantic import BaseModel

from app.services.progress_store import (
    delete_chat_session,
    get_all_progress,
    list_chat_sessions,
    sync_chat_sessions,
    upsert_progress,
)

router = APIRouter(prefix="/api/progress", tags=["progress"])


class ProgressUpdateReq(BaseModel):
    namespace: str
    item_key: str
    data: Any


class ChatSessionsSyncReq(BaseModel):
    client_id: str
    sessions: list[dict[str, Any]]


@router.get("")
def read_progress() -> dict[str, Any]:
    return {"progress": get_all_progress()}


@router.post("")
def write_progress(req: ProgressUpdateReq) -> dict[str, Any]:
    return upsert_progress(req.namespace, req.item_key, req.data)


@router.get("/chat-sessions")
def read_chat_sessions(client_id: str = Query(..., min_length=3, max_length=120)) -> dict[str, Any]:
    return {"ok": True, "sessions": list_chat_sessions(client_id)}


@router.put("/chat-sessions")
def save_chat_sessions(req: ChatSessionsSyncReq) -> dict[str, Any]:
    return sync_chat_sessions(req.client_id, req.sessions)


@router.delete("/chat-sessions/{session_id}")
def remove_chat_session(session_id: str, client_id: str = Query(..., min_length=3, max_length=120)) -> dict[str, Any]:
    return delete_chat_session(client_id, session_id)
