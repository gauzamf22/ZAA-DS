"""Router Workspace Pribadi: folder, notebook (.ipynb), skrip (.py/.sql/.md), & unggahan gambar terkompresi (Cloudflare Edge -> Backend)."""
from __future__ import annotations

import base64
import io
import json
import os
import re
import shutil
import zipfile
from pathlib import Path
from typing import Any

import httpx
from fastapi import APIRouter, File, Form, Header, HTTPException, UploadFile
from fastapi.responses import Response
from PIL import Image
from pydantic import BaseModel

from app.config import APP_DATA_DIR
from app.services.auth_store import verify_token

router = APIRouter(prefix="/api/workspace", tags=["workspace"])
WORKSPACE_DIR = APP_DATA_DIR / "my-workspace"
WORKSPACE_DIR.mkdir(parents=True, exist_ok=True)

IS_CLOUD_MODE = os.environ.get("BACKEND_MODE", "").lower() == "fastapi-cloud"
MAX_FILE_BYTES = 512_000
MAX_WORKSPACE_FILES = 200
MAX_WORKSPACE_TOTAL_BYTES = 25 * 1024 * 1024
ALLOWED_EXTS = {".ipynb", ".py", ".sql", ".md", ".txt", ".json", ".csv"}

# Batas aman unggahan gambar & dataset Google Drive Workspace
MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB mentah per gambar
MAX_IMAGE_DIMENSION = 1280
MAX_IMAGES_PER_USER = 30
IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp"}
MAX_GDRIVE_BYTES = 25 * 1024 * 1024  # 25 MB maksimal per dataset / arsip Google Drive
MAX_ZIP_ENTRIES = 120
GDRIVE_ID_PATTERNS = [
    re.compile(r"/file/d/([A-Za-z0-9_-]{15,80})"),
    re.compile(r"[?&]id=([A-Za-z0-9_-]{15,80})"),
    re.compile(r"^([A-Za-z0-9_-]{20,80})$"),
]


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


def _safe_user_image_dir(authorization: str | None) -> tuple[str, Path]:
    uid = "public_guest"
    if authorization and authorization.lower().startswith("bearer "):
        claims = verify_token(authorization[7:].strip())
        if claims and claims.get("sub"):
            uid = re.sub(r"[^a-zA-Z0-9_-]", "", str(claims["sub"]))[:48] or "public_guest"
    img_root = (WORKSPACE_DIR / "uploads" / uid).resolve()
    img_root.mkdir(parents=True, exist_ok=True)
    return uid, img_root


def _safe_image_rel(raw_path: str) -> str:
    clean = raw_path.strip().replace("\\", "/").lstrip("/")
    parts = [re.sub(r"[^a-zA-Z0-9._ -]", "_", p).strip() for p in clean.split("/") if p and p not in (".", "..")]
    if not parts:
        parts = ["gambar.webp"]
    stem = Path(parts[-1]).stem or "gambar"
    parts[-1] = f"{stem}.webp"
    return "/".join(parts)


def _list_tree(base: Path) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    if not base.exists():
        return items
    for p in sorted(base.iterdir(), key=lambda x: (not x.is_dir(), x.name.lower())):
        if p.name.startswith(".") or p.name == "uploads":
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


@router.post("/image")
async def upload_workspace_image(
    file: UploadFile = File(...),
    path: str = Form(default=""),
    original_bytes: int = Form(default=0),
    compressed_by: str = Form(default=""),
    authorization: str | None = Header(default=None),
    x_compressed_by: str | None = Header(default=None),
) -> dict[str, Any]:
    raw_data = await file.read()
    if not raw_data:
        raise HTTPException(status_code=400, detail="Berkas gambar kosong.")
    if len(raw_data) > MAX_IMAGE_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"Ukuran gambar melebihi batas maksimal {MAX_IMAGE_UPLOAD_BYTES // 1048576} MB.",
        )

    uid, img_root = _safe_user_image_dir(authorization)
    existing_images = [p for p in img_root.rglob("*.webp") if p.is_file()]
    if len(existing_images) >= MAX_IMAGES_PER_USER:
        raise HTTPException(
            status_code=413,
            detail=f"Batas maksimal {MAX_IMAGES_PER_USER} gambar per akun tercapai. Hapus gambar lama terlebih dahulu.",
        )

    # Validasi ketat format gambar menggunakan Pillow (mencegah file non-gambar menyamar)
    try:
        with Image.open(io.BytesIO(raw_data)) as img:
            img.load()
            width, height = img.size
            orig_format = (img.format or "").upper()
            if orig_format not in {"PNG", "JPEG", "WEBP", "GIF", "BMP"}:
                raise HTTPException(status_code=415, detail="Format gambar harus PNG, JPG/JPEG, WebP, GIF, atau BMP.")

            source_tag = (x_compressed_by or compressed_by or "").strip().lower()
            already_cf_webp = source_tag == "cloudflare-edge" and orig_format == "WEBP" and len(raw_data) <= 1_200_000

            if already_cf_webp:
                final_bytes = raw_data
                pipeline = "cloudflare-edge -> backend"
            else:
                # Fail-safe kompresi WebP di backend menggunakan Pillow (maks 1280px, kualitas 80)
                if width > MAX_IMAGE_DIMENSION or height > MAX_IMAGE_DIMENSION:
                    img.thumbnail((MAX_IMAGE_DIMENSION, MAX_IMAGE_DIMENSION), Image.Resampling.LANCZOS)
                    width, height = img.size
                if img.mode not in ("RGB", "RGBA"):
                    img = img.convert("RGB")
                buf = io.BytesIO()
                img.save(buf, format="WEBP", quality=80, method=4)
                final_bytes = buf.getvalue()
                pipeline = (
                    "browser-webp -> backend"
                    if source_tag == "browser-canvas"
                    else "backend-pillow-webp"
                )
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Berkas bukan gambar yang valid: {exc}") from exc

    rel_img = _safe_image_rel(path or file.filename or "gambar.webp")
    target = (img_root / rel_img).resolve()
    if img_root not in target.parents and target != img_root:
        raise HTTPException(status_code=400, detail="Path gambar tidak valid.")
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(final_bytes)

    orig_size = max(original_bytes or len(raw_data), len(final_bytes))
    comp_size = len(final_bytes)
    saved_pct = max(0, round((1 - comp_size / max(1, orig_size)) * 100))
    data_url = f"data:image/webp;base64,{base64.b64encode(final_bytes).decode('ascii')}"

    return {
        "ok": True,
        "path": rel_img,
        "user_id": uid,
        "mime": "image/webp",
        "width": width,
        "height": height,
        "original_bytes": orig_size,
        "compressed_bytes": comp_size,
        "saved_pct": saved_pct,
        "compressed_by": pipeline,
        "data_url": data_url,
        "backend_disk_path": str(target),
        "limits": {
            "max_mb": MAX_IMAGE_UPLOAD_BYTES // 1048576,
            "max_dimension": MAX_IMAGE_DIMENSION,
            "max_images": MAX_IMAGES_PER_USER,
        },
    }


@router.get("/image")
def get_workspace_image(path: str, authorization: str | None = Header(default=None)) -> Response:
    _, img_root = _safe_user_image_dir(authorization)
    rel_img = _safe_image_rel(path)
    target = (img_root / rel_img).resolve()
    if (img_root not in target.parents and target != img_root) or not target.exists():
        raise HTTPException(status_code=404, detail="Gambar tidak ditemukan.")
    return Response(
        content=target.read_bytes(),
        media_type="image/webp",
        headers={"Cache-Control": "private, max-age=86400"},
    )


class GDriveImportReq(BaseModel):
    url: str
    folder: str = ""


def _extract_gdrive_id(raw_url: str) -> str:
    clean = (raw_url or "").strip()
    if "folders/" in clean:
        raise HTTPException(
            status_code=400,
            detail="Gunakan tautan file publik (.zip, .csv, .parquet, gambar, atau .ipynb). Jika punya folder Google Drive, kompres menjadi .zip terlebih dahulu lalu bagikan publik.",
        )
    for pat in GDRIVE_ID_PATTERNS:
        m = pat.search(clean)
        if m:
            return m.group(1)
    raise HTTPException(
        status_code=400,
        detail="Format link Google Drive tidak dikenali. Contoh: https://drive.google.com/file/d/FILE_ID/view",
    )


@router.post("/gdrive-import")
async def import_from_gdrive(
    req: GDriveImportReq,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    file_id = _extract_gdrive_id(req.url)
    uid, user_root = _safe_user_image_dir(authorization)
    folder_clean = re.sub(r"[^a-zA-Z0-9/_ -]", "_", (req.folder or "").strip().replace("\\", "/")).strip("/")
    dest_dir = (user_root / "gdrive" / folder_clean).resolve() if folder_clean else (user_root / "gdrive").resolve()
    if user_root not in dest_dir.parents and dest_dir != user_root:
        raise HTTPException(status_code=400, detail="Nama folder tujuan tidak valid.")
    dest_dir.mkdir(parents=True, exist_ok=True)

    # Cek total kapasitas akun saat ini (maks 25 MB total per akun)
    current_used = sum(p.stat().st_size for p in user_root.rglob("*") if p.is_file())
    if current_used >= MAX_GDRIVE_BYTES:
        raise HTTPException(
            status_code=413,
            detail="Kapasitas dataset Workspace akunmu mencapai batas aman 25 MB.",
        )

    dl_url = f"https://drive.usercontent.google.com/download?id={file_id}&export=download&confirm=t"
    chunks: list[bytes] = []
    total_read = 0
    file_name = f"gdrive_{file_id[:10]}"

    try:
        async with httpx.AsyncClient(follow_redirects=True, timeout=45.0) as client:
            async with client.stream("GET", dl_url, headers={"User-Agent": "ZAADS-Workspace/1.0"}) as resp:
                if resp.status_code != 200:
                    raise HTTPException(
                        status_code=400,
                        detail=f"Gagal mengunduh dari Google Drive (HTTP {resp.status_code}). Pastikan akses file diatur ke 'Anyone with the link'.",
                    )
                cd = resp.headers.get("content-disposition", "")
                m_fn = re.search(r'filename\*?=(?:UTF-8\'\')?"?([^";\r\n]+)"?', cd, flags=re.IGNORECASE)
                if m_fn:
                    file_name = re.sub(r"[^a-zA-Z0-9._ -]", "_", m_fn.group(1).strip())
                ctype = (resp.headers.get("content-type") or "").lower()

                async for chunk in resp.aiter_bytes(65536):
                    total_read += len(chunk)
                    if total_read > MAX_GDRIVE_BYTES:
                        raise HTTPException(
                            status_code=413,
                            detail="Ukuran file Google Drive melebihi batas maksimal 25 MB.",
                        )
                    chunks.append(chunk)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Gagal terhubung ke Google Drive: {exc}") from exc

    raw_bytes = b"".join(chunks)
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="File Google Drive kosong.")
    if raw_bytes[:500].lstrip().lower().startswith((b"<!doctype html", b"<html")) and "html" in ctype:
        raise HTTPException(
            status_code=403,
            detail="File Google Drive ini masih privat atau dibatasi. Ubah pengaturan berbagi ke 'Siapa saja yang memiliki link (Viewer)'.",
        )

    ext = Path(file_name).suffix.lower()
    saved_files: list[dict[str, Any]] = []

    # Jika arsip ZIP: ekstrak aman (anti Zip-Slip + batas 120 file & 25 MB)
    if ext == ".zip" or raw_bytes[:4] == b"PK\x03\x04":
        extract_dir = (dest_dir / (Path(file_name).stem or f"dataset_{file_id[:8]}")).resolve()
        extract_dir.mkdir(parents=True, exist_ok=True)
        extracted_bytes = 0
        try:
            with zipfile.ZipFile(io.BytesIO(raw_bytes)) as zf:
                infos = [zi for zi in zf.infolist() if not zi.is_dir() and not zi.filename.startswith("__MACOSX/")]
                if len(infos) > MAX_ZIP_ENTRIES:
                    raise HTTPException(
                        status_code=413,
                        detail=f"Arsip ZIP berisi terlalu banyak file ({len(infos)}). Maksimal {MAX_ZIP_ENTRIES} file.",
                    )
                for zi in infos:
                    rel_member = zi.filename.replace("\\", "/").lstrip("/")
                    if ".." in rel_member.split("/"):
                        continue
                    out_path = (extract_dir / rel_member).resolve()
                    if extract_dir not in out_path.parents and out_path != extract_dir:
                        continue
                    member_data = zf.read(zi.filename)
                    extracted_bytes += len(member_data)
                    if extracted_bytes > MAX_GDRIVE_BYTES:
                        raise HTTPException(
                            status_code=413,
                            detail="Total ukuran isi ZIP melebihi batas maksimal 25 MB.",
                        )
                    out_path.parent.mkdir(parents=True, exist_ok=True)
                    out_path.write_bytes(member_data)
                    saved_files.append(
                        {
                            "name": out_path.name,
                            "rel_path": out_path.relative_to(user_root).as_posix(),
                            "disk_path": str(out_path),
                            "size": len(member_data),
                        }
                    )
        except HTTPException:
            raise
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"Gagal mengekstrak ZIP: {exc}") from exc

        snippet = (
            f"from pathlib import Path\nimport os\n\n"
            f"DATA_DIR = Path(r'{extract_dir}')\n"
            f"print('Total file dataset:', len(list(DATA_DIR.rglob('*'))))\n"
            f"for p in sorted(DATA_DIR.rglob('*'))[:15]:\n"
            f"    if p.is_file(): print(' -', p.relative_to(DATA_DIR))"
        )
        return {
            "ok": True,
            "kind": "zip",
            "file_name": file_name,
            "saved_dir": str(extract_dir),
            "total_bytes": extracted_bytes,
            "files": saved_files[:60],
            "total_files": len(saved_files),
            "python_snippet": snippet,
            "limits": {"max_mb": MAX_GDRIVE_BYTES // 1048576, "max_zip_files": MAX_ZIP_ENTRIES},
        }

    # Jika file tunggal (CSV, Parquet, JSON, gambar, .ipynb, .py, dll.)
    if not ext:
        if raw_bytes[:8] == b"\x89PNG\r\n\x1a\n":
            ext = ".png"
            file_name += ext
        elif raw_bytes[:2] == b"\xff\xd8":
            ext = ".jpg"
            file_name += ext
        elif raw_bytes[:2] == b"BM":
            ext = ".bmp"
            file_name += ext
        else:
            ext = ".csv"
            file_name += ext

    out_file = (dest_dir / file_name).resolve()
    if dest_dir not in out_file.parents and out_file != dest_dir:
        raise HTTPException(status_code=400, detail="Nama file tidak valid.")
    out_file.write_bytes(raw_bytes)

    if ext == ".csv":
        snippet = f"import pandas as pd\ndf = pd.read_csv(r'{out_file}')\nprint(df.shape)\ndf.head()"
    elif ext == ".parquet":
        snippet = f"import duckdb\ndf = duckdb.sql(\"SELECT * FROM read_parquet('{out_file.as_posix()}') LIMIT 1000\").df()\ndf.head()"
    elif ext in IMAGE_EXTS:
        snippet = f"from PIL import Image\nimport matplotlib.pyplot as plt\nimg = Image.open(r'{out_file}')\nprint('Ukuran:', img.size, '| Mode:', img.mode)\nplt.imshow(img); plt.axis('off'); plt.show()"
    else:
        snippet = f"from pathlib import Path\np = Path(r'{out_file}')\nprint(p.name, p.stat().st_size, 'bytes')"

    return {
        "ok": True,
        "kind": "file",
        "file_name": file_name,
        "saved_dir": str(dest_dir),
        "disk_path": str(out_file),
        "total_bytes": len(raw_bytes),
        "files": [
            {
                "name": file_name,
                "rel_path": out_file.relative_to(user_root).as_posix(),
                "disk_path": str(out_file),
                "size": len(raw_bytes),
            }
        ],
        "total_files": 1,
        "python_snippet": snippet,
        "limits": {"max_mb": MAX_GDRIVE_BYTES // 1048576, "max_zip_files": MAX_ZIP_ENTRIES},
    }
