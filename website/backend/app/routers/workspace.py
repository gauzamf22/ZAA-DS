"""Router Workspace Pribadi: buat folder, buat notebook baru (.ipynb), edit skrip (.py/.sql/.md), dan hapus item."""
from __future__ import annotations

import json
import shutil
from pathlib import Path
from typing import Any

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.config import APP_DATA_DIR

router = APIRouter(prefix="/api/workspace", tags=["workspace"])
WORKSPACE_DIR = APP_DATA_DIR / "my-workspace"
WORKSPACE_DIR.mkdir(parents=True, exist_ok=True)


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
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(req.content, encoding="utf-8")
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
