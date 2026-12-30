"""Konfigurasi path, OVHcloud AI Endpoints, dan daftar model fallback."""
from __future__ import annotations

import os
from pathlib import Path


def _resolve_source_root() -> Path:
    env_root = os.environ.get("SOURCE_ROOT")
    if env_root and Path(env_root).exists():
        return Path(env_root).resolve()
    # Lokal: website/backend/app/config.py -> parents[3] adalah belajar-data-science
    here = Path(__file__).resolve()
    for candidate in [here.parents[3], here.parents[2], Path.cwd()]:
        if (candidate / "requirements.txt").exists() and (candidate / "data").exists():
            return candidate
    return here.parents[3]


SOURCE_ROOT: Path = _resolve_source_root()
WEBSITE_ROOT: Path = Path(os.environ.get("WEBSITE_ROOT", str(SOURCE_ROOT / "website"))).resolve()
SHARED_DIR: Path = Path(os.environ.get("SHARED_DIR", str(WEBSITE_ROOT / "shared"))).resolve()
APP_DATA_DIR: Path = Path(os.environ.get("APP_DATA_DIR", str(WEBSITE_ROOT / "workspace-data"))).resolve()
USER_NOTEBOOKS_DIR: Path = APP_DATA_DIR / "user-notebooks"
PROGRESS_DB_PATH: Path = APP_DATA_DIR / "app_progress.db"

OVH_AI_BASE_URL: str = os.environ.get(
    "OVH_AI_BASE_URL",
    "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1",
).rstrip("/")
OVH_AI_API_KEY: str = os.environ.get("OVH_AI_API_KEY", "").strip()

OVH_FREE_MODELS: list[str] = [
    "Meta-Llama-3_3-70B-Instruct",
    "Mistral-Small-3.2-24B-Instruct-2506",
    "Qwen2.5-VL-72B-Instruct",
    "gemma-4-26b-a4b",
    "Qwen3.5-9B",
    "nemotron3-nano-30b",
    "qwen3.6-35b-a3b",
    "DeepSeek-V4.1-Flash-1017",
    "Olala-v1.0-mini-7A1B",
    "laguna-xs-2.1",
    "qwen3-vl-30b-a3b",
    "nemotron3-omni-30b",
    "Qwen3.6-27B",
    "Qwen3.8-27B",
    "gpt-oss-20b",
    "gpt-oss-120b",
    "Qwen3.5-397B-A17B",
]

POLLINATIONS_CHAT_URL: str = "https://text.pollinations.ai/openai"

KERNEL_EXEC_TIMEOUT: int = int(os.environ.get("KERNEL_EXEC_TIMEOUT", "180"))
PREWARM_KERNEL: bool = os.environ.get("PREWARM_KERNEL", "true").lower() == "true"

APP_DATA_DIR.mkdir(parents=True, exist_ok=True)
USER_NOTEBOOKS_DIR.mkdir(parents=True, exist_ok=True)
