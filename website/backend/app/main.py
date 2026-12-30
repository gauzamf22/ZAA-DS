"""Entrypoint utama FastAPI Backend Platform Belajar Data Science (GPU Ready + Zero Delay)."""
from __future__ import annotations

import os
import platform
import subprocess
import time
from collections import defaultdict, deque
from contextlib import asynccontextmanager
from typing import Any

import psutil
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse

from app.config import OVH_FREE_MODELS, SOURCE_ROOT
from app.routers import ai, auth, competitions, datasets, kernel, notebooks, progress, sql, workspace
from app.services.auth_store import init_auth_db
from app.services.kernel_manager import kernel_pool
from app.services.knowledge_rag import knowledge_index
from app.services.progress_store import init_db


def _gpu_info() -> dict[str, Any]:
    info: dict[str, Any] = {
        "available": False,
        "name": "CPU",
        "vram_used_mb": 0,
        "vram_total_mb": 0,
        "utilization_pct": 0,
        "torch_cuda": False,
    }
    try:
        import torch

        info["torch_version"] = torch.__version__
        if torch.cuda.is_available():
            info["torch_cuda"] = True
            info["available"] = True
            info["name"] = torch.cuda.get_device_name(0)
            props = torch.cuda.get_device_properties(0)
            info["vram_total_mb"] = round(props.total_memory / 1048576)
            info["vram_used_mb"] = round(torch.cuda.memory_allocated(0) / 1048576)
    except Exception:
        pass

    try:
        out = subprocess.check_output(
            ["nvidia-smi", "--query-gpu=name,memory.used,memory.total,utilization.gpu", "--format=csv,noheader,nounits"],
            text=True,
            timeout=3,
        ).strip()
        if out:
            parts = [p.strip() for p in out.splitlines()[0].split(",")]
            if len(parts) >= 4:
                info["available"] = True
                info["name"] = parts[0]
                info["vram_used_mb"] = int(float(parts[1]))
                info["vram_total_mb"] = int(float(parts[2]))
                info["utilization_pct"] = int(float(parts[3]))
    except Exception:
        pass
    return info


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        init_db()
    except Exception as exc:
        print(f"[WARN] init_db deferred: {exc}")
    try:
        init_auth_db()
    except Exception as exc:
        print(f"[WARN] init_auth_db deferred: {exc}")
    knowledge_index.build()
    kernel_pool.start_prewarm()
    yield
    kernel_pool.shutdown_all()


app = FastAPI(
    title="Belajar Data Science & AI Backend API",
    version="1.0.0",
    description="Backend FastAPI dengan Prewarmed IPython Kernel, WebSocket Streaming, SQLite & DuckDB Big Data, 19 Dataset Hub, GPU RTX 4050, dan OVHcloud AI RAG.",
    lifespan=lifespan,
)

ALLOWED_CORS_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://zaa-ds.vercel.app",
    "https://gauzads-learning.vercel.app",
]
ALLOWED_CORS_ORIGIN_REGEX = r"^https://(zaa-ds|frontend-[a-z0-9-]+-gauzamf22s-projects)\.vercel\.app$"
import re as _re

_CORS_REGEX_COMPILED = _re.compile(ALLOWED_CORS_ORIGIN_REGEX)


def is_origin_allowed(origin: str) -> bool:
    clean = (origin or "").strip()
    if not clean:
        return True
    return clean in ALLOWED_CORS_ORIGINS or bool(_CORS_REGEX_COMPILED.match(clean))


app.add_middleware(GZipMiddleware, minimum_size=1024)
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_CORS_ORIGINS,
    allow_origin_regex=ALLOWED_CORS_ORIGIN_REGEX,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "X-No-Hop"],
)


@app.middleware("http")
async def strict_cors_origin_guard(request: Request, call_next):
    origin = request.headers.get("origin", "").strip()
    path = request.url.path
    # Tolak eksplisit request lintas origin tidak sah ke endpoint auth/admin
    if origin and not is_origin_allowed(origin):
        if path.startswith("/api/auth"):
            return JSONResponse(
                status_code=403,
                headers={"Vary": "Origin"},
                content={"detail": "Origin tidak diizinkan oleh kebijakan CORS ZAA'DS."},
            )
    resp = await call_next(request)
    if origin:
        resp.headers["Vary"] = "Origin"
    return resp


@app.middleware("http")
async def security_headers_middleware(request: Request, call_next):
    resp = await call_next(request)
    resp.headers["X-Content-Type-Options"] = "nosniff"
    resp.headers["X-Frame-Options"] = "DENY"
    resp.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    resp.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    return resp

# Pelindung traffic spike & anti flood per IP agar server tidak pernah down saat ramai pengunjung
_RATE_BUCKETS: dict[str, deque[float]] = defaultdict(deque)
_RATE_WINDOW_SEC = 60.0
_RATE_LIMIT_GENERAL = int(os.environ.get("RATE_LIMIT_GENERAL_PER_MIN", "240"))
_RATE_LIMIT_HEAVY = int(os.environ.get("RATE_LIMIT_HEAVY_PER_MIN", "50"))


@app.middleware("http")
async def rate_limit_guard(request: Request, call_next):
    path = request.url.path
    if path in ("/", "/api/health", "/api/system/diagnostics") or request.method == "OPTIONS":
        return await call_next(request)

    xff = request.headers.get("x-forwarded-for", "")
    client_ip = (xff.split(",")[0].strip() if xff else "") or (request.client.host if request.client else "unknown")
    is_heavy = path.startswith(("/api/kernel/execute", "/api/ai/chat", "/api/sql/execute"))
    bucket_key = f"{client_ip}:{'H' if is_heavy else 'G'}"
    limit = _RATE_LIMIT_HEAVY if is_heavy else _RATE_LIMIT_GENERAL

    now = time.monotonic()
    q = _RATE_BUCKETS[bucket_key]
    while q and (now - q[0]) > _RATE_WINDOW_SEC:
        q.popleft()
    if len(q) >= limit:
        return JSONResponse(
            status_code=429,
            headers={"Retry-After": "10"},
            content={"detail": "Permintaan terlalu cepat, coba ulang beberapa detik lagi.", "fallback": "browser-wasm"},
        )
    q.append(now)
    # Jaga ukuran kamus rate limit agar memori tetap konstan
    if len(_RATE_BUCKETS) > 4000:
        stale = [k for k, dq in list(_RATE_BUCKETS.items()) if not dq or (now - dq[-1]) > _RATE_WINDOW_SEC]
        for k in stale[:2000]:
            _RATE_BUCKETS.pop(k, None)
    return await call_next(request)

app.include_router(auth.router)
app.include_router(kernel.router)
app.include_router(sql.router)
app.include_router(datasets.router)
app.include_router(notebooks.router)
app.include_router(competitions.router)
app.include_router(progress.router)
app.include_router(ai.router)
app.include_router(workspace.router)


@app.get("/")
def root_status() -> dict[str, Any]:
    return {
        "ok": True,
        "service": "Belajar Data Science & AI Backend API",
        "mode": "fastapi-cloud" if (os.environ.get("SPACE_ID") or os.environ.get("BACKEND_MODE") == "fastapi-cloud") else "fastapi-local",
        "docs": "/docs",
        "health": "/api/health",
    }


@app.get("/api/health")
def health() -> dict[str, Any]:
    if not knowledge_index._built:
        knowledge_index.build()
    gpu = _gpu_info()
    vm = psutil.virtual_memory()
    is_cloud = bool(os.environ.get("SPACE_ID") or os.environ.get("BACKEND_MODE") == "fastapi-cloud")
    return {
        "ok": True,
        "mode": "fastapi-cloud" if is_cloud else "fastapi-local",
        "python": platform.python_version(),
        "source_root": str(SOURCE_ROOT),
        "ram_total_gb": round(vm.total / (1024**3), 1),
        "cpu_count": psutil.cpu_count(logical=True),
        "gpu": gpu,
        "kernel": kernel_pool.status_summary(),
        "knowledge_chunks": len(knowledge_index.chunks),
    }


@app.get("/api/system/diagnostics")
def system_diagnostics() -> dict[str, Any]:
    libs: dict[str, str | None] = {}
    for mod in (
        "numpy",
        "pandas",
        "matplotlib",
        "seaborn",
        "scipy",
        "sklearn",
        "lightgbm",
        "xgboost",
        "catboost",
        "optuna",
        "shap",
        "statsmodels",
        "onnxruntime",
        "duckdb",
        "polars",
        "pyarrow",
        "torch",
    ):
        try:
            m = __import__(mod)
            libs[mod] = getattr(m, "__version__", "installed")
        except Exception:
            libs[mod] = None

    vm = psutil.virtual_memory()
    return {
        "ok": True,
        "python": platform.python_version(),
        "cpu_count": psutil.cpu_count(logical=True),
        "ram_used_gb": round(vm.used / (1024**3), 2),
        "ram_total_gb": round(vm.total / (1024**3), 2),
        "ram_pct": vm.percent,
        "gpu": _gpu_info(),
        "kernel": kernel_pool.status_summary(),
        "knowledge_chunks": len(knowledge_index.chunks),
        "ovh_models": OVH_FREE_MODELS,
        "libraries": libs,
        "bigdata_parquet_ready": (SOURCE_ROOT / "data" / "bigdata" / "nyc_taxi_trips.parquet").exists(),
    }
