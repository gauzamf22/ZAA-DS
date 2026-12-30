"""Router Workspace Pribadi: buat folder, buat notebook baru (.ipynb), edit skrip (.py/.sql/.md), dan hapus item."""
from __future__ import annotations

import json
import os
import shutil
from pathlib import Path
from typing import Any

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.config import APP_DATA_DIR

router = APIRouter(prefix="/api/workspace", tags=["workspace"])
WORKSPACE_DIR = APP_DATA_DIR / "my-workspace"
WORKSPACE_DIR.mkdir(parents=True, exist_ok=True)

IS_CLOUD_MODE = os.environ.get("BACKEND_MODE", "").lower() == "fastapi-cloud"
MAX_FILE_BYTES = 512_000
MAX_WORKSPACE_FILES = 200
MAX_WORKSPACE_TOTAL_BYTES = 25 * 1024 * 1024
ALLOWED_EXTS = {".ipynb", ".py", ".sql", ".md", ".txt", ".json", ".csv"}


def _enforce_workspace_quota(incoming_bytes: int) -> None:
    if incoming_bytes > MAX_FILE_BYTES:
        raise HTTPException(status_code=413, detail="Ukuran berkas melebihi batas aman 512 KB.")
    if not IS_CLOUD_MODE:
        return
    files = [p for p in WORKSPACE_DIR.rglob("*") if p.is_file()]
    if len(files) >= MAX_WORKSPACE_FILES:
        raise HTTPException(status_code=413, detail="Jumlah berkas workspace mencapai batas aman server cloud.")
    total_size = sum(p.stat().st_size for p in files)
    if total_size + incoming_bytes > MAX_WORKSPACE_TOTAL_BYTES:
        raise HTTPException(status_code=413, detail="Kapasitas total workspace cloud mencapai batas aman 25 MB.")


def _safe_path(rel_path: str) -> Path:
    clean = rel_path.strip().replace("\\", "/").lstrip("/")
    if not clean or ".." in clean.split("/"):
        raise HTTPException(status_code=400, detail="Path tidak valid.")
    target = (WORKSPACE_DIR / clean).resolve()
    if WORKSPACE_DIR.resolve() not in target.parents and target != WORKSPACE_DIR.resolve():
        raise HTTPException(status_code=400, detail="Path di luar folder workspace pribadi.")
    return target


def _list_tree(base: Path) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    if not base.exists():
        return items
    for p in sorted(base.iterdir(), key=lambda x: (not x.is_dir(), x.name.lower())):
        if p.name.startswith("."):
            continue
        rel = p.relative_to(WORKSPACE_DIR).as_posix()
        if p.is_dir():
            items.append({"type": "folder", "name": p.name, "path": rel, "children": _list_tree(p)})
        else:
            items.append(
                {
                    "type": "file",
                    "name": p.name,
                    "path": rel,
                    "size": p.stat().st_size,
                    "ext": p.suffix.lower(),
                }
            )
    return items


class FolderCreateReq(BaseModel):
    path: str


class FileWriteReq(BaseModel):
    path: str
    content: str


@router.get("/tree")
def get_tree() -> dict[str, Any]:
    WORKSPACE_DIR.mkdir(parents=True, exist_ok=True)
    return {"ok": True, "root": str(WORKSPACE_DIR), "items": _list_tree(WORKSPACE_DIR)}


@router.post("/folder")
def create_folder(req: FolderCreateReq) -> dict[str, Any]:
    target = _safe_path(req.path)
    target.mkdir(parents=True, exist_ok=True)
    return {"ok": True, "path": target.relative_to(WORKSPACE_DIR).as_posix(), "items": _list_tree(WORKSPACE_DIR)}


@router.get("/file")
def read_file(path: str) -> dict[str, Any]:
    target = _safe_path(path)
    if not target.exists() or target.is_dir():
        raise HTTPException(status_code=404, detail="Berkas tidak ditemukan.")
    content = target.read_text(encoding="utf-8", errors="ignore")
    parsed_nb = None
    if target.suffix.lower() == ".ipynb":
        try:
            parsed_nb = json.loads(content)
        except Exception:
            parsed_nb = None
    return {
        "ok": True,
        "path": target.relative_to(WORKSPACE_DIR).as_posix(),
        "name": target.name,
        "ext": target.suffix.lower(),
        "content": content,
        "notebook": parsed_nb,
    }


@router.post("/file")
def write_file(req: FileWriteReq) -> dict[str, Any]:
    target = _safe_path(req.path)
    if target.suffix.lower() not in ALLOWED_EXTS:
        raise HTTPException(status_code=400, detail="Ekstensi berkas tidak diizinkan pada Workspace.")
    raw_bytes = req.content.encode("utf-8")
    _enforce_workspace_quota(len(raw_bytes))
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(raw_bytes)
    return {"ok": True, "path": target.relative_to(WORKSPACE_DIR).as_posix(), "items": _list_tree(WORKSPACE_DIR)}


@router.delete("/item")
def delete_item(path: str) -> dict[str, Any]:
    target = _safe_path(path)
    if not target.exists():
        raise HTTPException(status_code=404, detail="Item tidak ditemukan.")
    if target.is_dir():
        shutil.rmtree(target)
    else:
        target.unlink()
    return {"ok": True, "items": _list_tree(WORKSPACE_DIR)}
