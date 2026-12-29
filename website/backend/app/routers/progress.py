"""Router Persistensi Progress Belajar (Kuis, Checklist, Refleksi, Latihan SQL, Kasus)."""
from __future__ import annotations

from typing import Any

from fastapi import APIRouter
from pydantic import BaseModel

from app.services.progress_store import get_all_progress, upsert_progress

router = APIRouter(prefix="/api/progress", tags=["progress"])


class ProgressUpdateReq(BaseModel):
    namespace: str
    item_key: str
    data: Any


@router.get("")
def read_progress() -> dict[str, Any]:
    return {"progress": get_all_progress()}


@router.post("")
def write_progress(req: ProgressUpdateReq) -> dict[str, Any]:
    return upsert_progress(req.namespace, req.item_key, req.data)
