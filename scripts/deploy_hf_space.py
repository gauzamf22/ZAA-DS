"""Skrip otomatis untuk menyiapkan dan mendeploy Backend FastAPI ke Hugging Face Spaces (Docker SDK gratis).

Penggunaan:
  1. Set token Hugging Face (izin Write) di environment:
     PowerShell: $env:HF_TOKEN = "hf_xxx"
  2. Jalankan:
     python scripts/deploy_hf_space.py
  3. Untuk simulasi cek isi paket tanpa upload:
     python scripts/deploy_hf_space.py --dry-run
"""
from __future__ import annotations

import argparse
import os
import shutil
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WEBSITE_DIR = ROOT / "website"
BACKEND_DIR = WEBSITE_DIR / "backend"
HF_TEMPLATE_DIR = WEBSITE_DIR / "hf-space"

SOURCE_FOLDERS = [
    "kurikulum",
    "notebooks",
    "docs",
    "sql",
    "src",
    "data/kaggle",
    "data/raw",
    "data/processed",
]


def _ignore_junk(_dir: str, names: list[str]) -> list[str]:
    ignored = []
    for n in names:
        if n in ("__pycache__", ".pytest_cache", ".ipynb_checkpoints", ".git", "node_modules", ".next"):
            ignored.append(n)
        elif n.endswith((".pyc", ".pyo", ".log")):
            ignored.append(n)
    return ignored


def stage_space_bundle(stage_dir: Path, include_bigdata: bool = True) -> dict[str, float]:
    """Menyusun paket bersih siap unggah untuk Hugging Face Spaces."""
    shutil.copy2(HF_TEMPLATE_DIR / "README.md", stage_dir / "README.md")
    shutil.copy2(HF_TEMPLATE_DIR / "Dockerfile", stage_dir / "Dockerfile")

    # Backend FastAPI
    dst_backend = stage_dir / "backend"
    dst_backend.mkdir(parents=True, exist_ok=True)
    shutil.copy2(BACKEND_DIR / "requirements.txt", dst_backend / "requirements.txt")
    shutil.copytree(BACKEND_DIR / "app", dst_backend / "app", ignore=_ignore_junk)

    # Materi sumber 100 persen verbatim
    dst_source = stage_dir / "source"
    dst_source.mkdir(parents=True, exist_ok=True)
    if (ROOT / "requirements.txt").exists():
        shutil.copy2(ROOT / "requirements.txt", dst_source / "requirements.txt")

    for rel in SOURCE_FOLDERS:
        src_p = ROOT / rel
        if src_p.exists():
            shutil.copytree(src_p, dst_source / rel, ignore=_ignore_junk)

    # Shared catalog, kuis 460 soal, 7 notebook lanjutan, 55 repo GitHub
    src_shared = WEBSITE_DIR / "shared"
    if src_shared.exists():
        shutil.copytree(src_shared, dst_source / "website" / "shared", ignore=_ignore_junk)

    # Big Data Parquet (opsional, otomatis via Git LFS di Hugging Face)
    src_bigdata = ROOT / "data" / "bigdata"
    dst_bigdata = dst_source / "data" / "bigdata"
    dst_bigdata.mkdir(parents=True, exist_ok=True)
    if (src_bigdata / "README.md").exists():
        shutil.copy2(src_bigdata / "README.md", dst_bigdata / "README.md")
    if include_bigdata and src_bigdata.exists():
        for pq in sorted(src_bigdata.glob("*.parquet")):
            shutil.copy2(pq, dst_bigdata / pq.name)

    file_count = sum(1 for f in stage_dir.rglob("*") if f.is_file())
    total_mb = sum(f.stat().st_size for f in stage_dir.rglob("*") if f.is_file()) / (1024 * 1024)
    return {"files": float(file_count), "total_mb": round(total_mb, 2)}


def main() -> int:
    parser = argparse.ArgumentParser(description="Deploy Backend FastAPI ke Hugging Face Spaces (Docker gratis)")
    parser.add_argument("--space-name", default="belajar-data-science-backend", help="Nama Space di Hugging Face")
    parser.add_argument("--username", default="", help="Username Hugging Face (otomatis terdeteksi dari token jika kosong)")
    parser.add_argument("--private", action="store_true", help="Buat Space bersifat privat")
    parser.add_argument("--no-bigdata", action="store_true", help="Lewati file Big Data Parquet agar upload lebih ringkas (~32 MB)")
    parser.add_argument("--dry-run", action="store_true", help="Hanya bangun folder staging lokal untuk verifikasi tanpa upload")
    parser.add_argument("--wait", action="store_true", help="Tunggu hingga status runtime Space menjadi RUNNING")
    args = parser.parse_args()

    with tempfile.TemporaryDirectory(prefix="hf_space_ds_") as tmp:
        stage_dir = Path(tmp)
        stats = stage_space_bundle(stage_dir, include_bigdata=not args.no_bigdata)
        print(f"[STAGE] Paket HF Space siap: {int(stats['files'])} berkas, total {stats['total_mb']} MB")

        if args.dry_run:
            print("[DRY RUN] Verifikasi struktur root staging:")
            for child in sorted(stage_dir.iterdir()):
                print(f"  * {child.name}")
            print("[DRY RUN] Sukses tanpa upload.")
            return 0

        token = os.environ.get("HF_TOKEN", "").strip() or os.environ.get("HUGGINGFACE_HUB_TOKEN", "").strip()
        try:
            from huggingface_hub import HfApi
        except ImportError:
            print("[ERROR] Pustaka huggingface_hub belum terpasang. Jalankan: pip install huggingface_hub", file=sys.stderr)
            return 1

        api = HfApi(token=token or None)
        try:
            who = api.whoami()
        except Exception as exc:
            print(
                "[ERROR] Token Hugging Face belum ditemukan atau tidak valid.\n"
                "Set variabel $env:HF_TOKEN dengan token Write dari https://huggingface.co/settings/tokens lalu ulangi.",
                file=sys.stderr,
            )
            print(f"Detail: {exc}", file=sys.stderr)
            return 1

        username = args.username.strip() or who.get("name", "")
        if not username:
            print("[ERROR] Gagal membaca username Hugging Face.", file=sys.stderr)
            return 1

        repo_id = f"{username}/{args.space_name}"
        print(f"[HF] Menyiapkan Docker Space: {repo_id} (private={args.private})")
        api.create_repo(
            repo_id=repo_id,
            repo_type="space",
            space_sdk="docker",
            private=args.private,
            exist_ok=True,
        )

        print(f"[HF] Mengunggah {int(stats['files'])} berkas ({stats['total_mb']} MB) ke {repo_id}...")
        api.upload_folder(
            folder_path=str(stage_dir),
            repo_id=repo_id,
            repo_type="space",
            commit_message="Deploy Belajar Data Science FastAPI Backend (Docker SDK)",
            delete_patterns=["*"],
        )

        slug = repo_id.lower().replace("/", "-").replace("_", "-")
        direct_url = f"https://{slug}.hf.space"
        space_page = f"https://huggingface.co/spaces/{repo_id}"
        print("\n[SUKSES] Backend berhasil diunggah ke Hugging Face Spaces!")
        print(f"  Halaman Space : {space_page}")
        print(f"  URL API Cloud : {direct_url}")
        print(f"  Cek Health    : {direct_url}/api/health")

        if args.wait:
            print("[HF] Memantau proses build Docker di Hugging Face (maksimal 10 menit)...")
            deadline = time.time() + 600
            last_stage = None
            while time.time() < deadline:
                rt = api.get_space_runtime(repo_id=repo_id)
                stage = getattr(rt, "stage", "UNKNOWN")
                if stage != last_stage:
                    print(f"  Status runtime: {stage}")
                    last_stage = stage
                if stage == "RUNNING":
                    print(f"[READY] Backend cloud aktif penuh di {direct_url}")
                    return 0
                if stage in ("BUILD_ERROR", "RUNTIME_ERROR", "CONFIG_ERROR"):
                    print(f"[ERROR] Space gagal dijalankan dengan status: {stage}", file=sys.stderr)
                    return 1
                time.sleep(8)
            print("[WARN] Waktu tunggu habis, pantau log build di halaman Space.", file=sys.stderr)
        return 0


if __name__ == "__main__":
    raise SystemExit(main())
