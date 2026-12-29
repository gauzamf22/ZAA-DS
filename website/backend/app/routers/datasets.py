"""Router FastAPI untuk Dataset Hub Ala Kaggle (19 Dataset)."""
from __future__ import annotations

from typing import Any

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from app.config import SOURCE_ROOT
from app.services.dataset_service import get_dataset_entry, list_datasets, preview_and_profile

router = APIRouter(prefix="/api/datasets", tags=["datasets"])


@router.get("")
def get_datasets() -> dict[str, Any]:
    items = list_datasets()
    return {"total": len(items), "datasets": items}


@router.get("/{dataset_id}/profile")
def get_dataset_profile(dataset_id: str, limit: int = 30) -> dict[str, Any]:
    try:
        return preview_and_profile(dataset_id, limit=min(limit, 100))
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.get("/{dataset_id}/download")
def download_dataset(dataset_id: str) -> FileResponse:
    ds = get_dataset_entry(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset tidak ditemukan.")
    full = SOURCE_ROOT / ds["path"]
    if not full.exists():
        raise HTTPException(status_code=404, detail="File dataset belum tersedia di disk lokal.")
    return FileResponse(path=full, filename=full.name, media_type="application/octet-stream")
