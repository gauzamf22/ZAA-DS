"""Router FastAPI untuk membaca, menyimpan editan, mereset, dan mengekspor notebook .ipynb."""
from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.config import SHARED_DIR, SOURCE_ROOT, USER_NOTEBOOKS_DIR

router = APIRouter(prefix="/api/notebooks", tags=["notebooks"])
IS_CLOUD_MODE = os.environ.get("BACKEND_MODE", "").lower() == "fastapi-cloud"
MAX_NOTEBOOK_BYTES = 1_500_000


def _safe_resolve_source(nb_path: str) -> Path:
    clean = nb_path.strip().lstrip("/").replace("\\", "/")
    if ".." in clean or not clean.endswith(".ipynb"):
        raise HTTPException(status_code=400, detail="Path notebook tidak valid.")
    if clean.startswith("advanced/"):
        target = (SHARED_DIR / "advanced-notebooks" / clean[len("advanced/") :]).resolve()
        base = (SHARED_DIR / "advanced-notebooks").resolve()
    else:
        rel = clean[len("notebooks/") :] if clean.startswith("notebooks/") else clean
        target = (SOURCE_ROOT / "notebooks" / rel).resolve()
        base = (SOURCE_ROOT / "notebooks").resolve()
    if not target.is_relative_to(base) or not target.exists():
        raise HTTPException(status_code=404, detail=f"Notebook tidak ditemukan: {nb_path}")
    return target


def _user_copy_path(nb_path: str) -> Path:
    safe_key = nb_path.strip().lstrip("/").replace("\\", "/").replace("/", "__")
    return USER_NOTEBOOKS_DIR / safe_key


class SaveNotebookReq(BaseModel):
    notebook: dict[str, Any]


@router.get("/{nb_path:path}")
def load_notebook(nb_path: str) -> dict[str, Any]:
    src = _safe_resolve_source(nb_path)
    user_copy = _user_copy_path(nb_path)
    is_modified = user_copy.exists()
    active = user_copy if is_modified else src
    data = json.loads(active.read_text(encoding="utf-8"))
    return {"path": nb_path, "is_modified": is_modified, "notebook": data}


@router.put("/{nb_path:path}")
def save_notebook(nb_path: str, req: SaveNotebookReq) -> dict[str, Any]:
    if IS_CLOUD_MODE:
        raise HTTPException(status_code=403, detail="Simpan notebook publik disimpan privat di browser masing masing pengguna.")
    _safe_resolve_source(nb_path)
    serialized = json.dumps(req.notebook, indent=1, ensure_ascii=False)
    if len(serialized.encode("utf-8")) > MAX_NOTEBOOK_BYTES:
        raise HTTPException(status_code=413, detail="Ukuran notebook melebihi batas aman 1.5 MB.")
    user_copy = _user_copy_path(nb_path)
    user_copy.parent.mkdir(parents=True, exist_ok=True)
    user_copy.write_text(serialized, encoding="utf-8")
    return {"ok": True, "path": nb_path, "is_modified": True}


@router.delete("/{nb_path:path}")
def reset_notebook(nb_path: str) -> dict[str, Any]:
    if IS_CLOUD_MODE:
        raise HTTPException(status_code=403, detail="Reset notebook publik berjalan privat di browser masing masing pengguna.")
    src = _safe_resolve_source(nb_path)
    user_copy = _user_copy_path(nb_path)
    if user_copy.exists():
        user_copy.unlink()
    data = json.loads(src.read_text(encoding="utf-8"))
    return {"ok": True, "path": nb_path, "is_modified": False, "notebook": data}
