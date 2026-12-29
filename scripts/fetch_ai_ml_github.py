"""Ambil metadata 55 repositori GitHub (28 asli + 27 AI/ML Intermediate & Advanced) ke katalog lokal."""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
OUT_JSON = ROOT / "website" / "shared" / "github-ai-ml-catalog.json"
REF_DIR = ROOT / "references"

REPOS = [
    # 28 Repo Asli dari docs/11-referensi-repo.md
    ("microsoft/Data-Science-For-Beginners", "Fondasi Data Science", "Pemula", 1, "00, 01, 03, 05", "Kurikulum dasar Data Science luas untuk pemula"),
    ("Asabeneh/30-Days-Of-Python", "Fondasi Data Science", "Pemula", 2, "01", "Latihan Python harian bertahap"),
    ("rougier/numpy-100", "Fondasi Data Science", "Pemula", 3, "02", "Seratus latihan praktik NumPy"),
    ("guipsamora/pandas_exercises", "Fondasi Data Science", "Pemula", 4, "03, 04", "Latihan Pandas berbasis data nyata"),
    ("jakevdp/PythonDataScienceHandbook", "Fondasi Data Science", "Pemula", 5, "03, 05", "Referensi lengkap Pandas, NumPy, dan visualisasi"),
    ("AllenDowney/ThinkStats2", "Fondasi Data Science", "Pemula", 6, "06", "Statistika aplikatif dengan kode Python"),
    ("microsoft/ML-For-Beginners", "Machine Learning Inti", "Pemula", 7, "08, 09, 10, 11", "Kurikulum Machine Learning aplikatif"),
    ("ageron/handson-ml3", "Machine Learning Inti", "Menengah", 8, "08, 09, 10, 11, 15", "Machine Learning end to end modern"),
    ("DataTalksClub/machine-learning-zoomcamp", "Machine Learning Inti", "Menengah", 9, "08, 11, 16", "Pipeline Machine Learning dan deployment"),
    ("matheusfacure/python-causality-handbook", "Spesialisasi ML dan MLOps", "Menengah", 10, "optional/05", "Causal inference praktis dengan Python"),
    ("DataTalksClub/mlops-zoomcamp", "Spesialisasi ML dan MLOps", "Menengah", 11, "11, 16, 17", "MLOps praktis dari eksperimen sampai monitoring"),
    ("GokuMohandas/Made-With-ML", "Spesialisasi ML dan MLOps", "Menengah", 12, "08, 09, 10, 11", "Rekayasa sistem ML produksi"),
    ("ossu/data-science", "Fondasi Data Science", "Pemula", 13, "00", "Peta belajar akademis Data Science"),
    ("mrdbourke/pytorch-deep-learning", "Deep Learning dan PyTorch", "Menengah", 14, "15", "Deep learning praktis memakai PyTorch"),
    ("karpathy/nn-zero-to-hero", "Deep Learning dan PyTorch", "Menengah", 15, "15, optional/03", "Membangun neural network dan GPT dari nol"),
    ("fastai/fastbook", "Deep Learning dan PyTorch", "Menengah", 16, "15", "Deep learning aplikatif pendekatan top down"),
    ("huggingface/course", "NLP dan Transformer", "Menengah", 17, "14, 18, 20", "Kursus resmi NLP dan Transformer"),
    ("huggingface/transformers", "NLP dan Transformer", "Menengah", 18, "14, 18, 20, 21", "Pustaka utama model Transformer modern"),
    ("rasbt/LLMs-from-scratch", "LLM dan Pretraining", "Lanjut", 19, "18, 21, optional/03", "Membangun LLM bergaya GPT dari nol dengan PyTorch"),
    ("huggingface/peft", "Post Training dan Alignment", "Lanjut", 20, "18, 21", "Fine tuning efisien parameter termasuk LoRA"),
    ("unslothai/unsloth", "Post Training dan Alignment", "Lanjut", 21, "18, 21", "Fine tuning LLM cepat dan hemat VRAM"),
    ("huggingface/optimum", "Inference dan ML Systems", "Lanjut", 22, "18, 21", "Optimasi inference dan quantization"),
    ("microsoft/onnxruntime", "Inference dan ML Systems", "Lanjut", 23, "17, 19", "Runtime inference lintas platform berkecepatan tinggi"),
    ("vllm-project/vllm", "Inference dan ML Systems", "Lanjut", 24, "17, 18, 21", "Engine serving LLM produksi dengan PagedAttention"),
    ("chiphuyen/dmls-book", "Inference dan ML Systems", "Lanjut", 25, "17", "Desain sistem Machine Learning produksi"),
    ("chiphuyen/machine-learning-systems-design", "Inference dan ML Systems", "Lanjut", 26, "17", "Studi kasus perancangan sistem ML"),
    ("gradio-app/gradio", "Spesialisasi ML dan MLOps", "Menengah", 27, "17", "Antarmuka demo cepat dan deploy ke Hugging Face Spaces"),
    ("abhishekkrthakur/approachingalmost", "Machine Learning Inti", "Menengah", 28, "16, 17", "Strategi praktis kompetisi tabular dan Kaggle"),
    # 27 Repo Tambahan AI/ML Full Maxing (Intermediate sampai Advanced)
    ("d2l-ai/d2l-en", "Deep Learning dan PyTorch", "Menengah", 29, "15, 19, 20", "Buku interaktif Dive into Deep Learning lengkap dengan matematika dan kode"),
    ("karpathy/nanoGPT", "LLM dan Pretraining", "Lanjut", 30, "21, optional/03", "Implementasi ringkas dan paling bersih untuk melatih GPT"),
    ("mlabonne/llm-course", "LLM dan Pretraining", "Menengah", 31, "18, 21", "Roadmap lengkap LLM Fundamentals, LLM Scientist, dan LLM Engineer"),
    ("QihongRuan/stanford-cs336-notes", "LLM dan Pretraining", "Lanjut", 32, "21", "Catatan lengkap Stanford CS336 Language Modeling from Scratch"),
    ("datamixir/Hands-On-Large-Language-Models", "LLM dan Pretraining", "Menengah", 33, "18, 21", "Kode resmi buku Hands On Large Language Models"),
    ("DataTalksClub/llm-zoomcamp", "RAG dan Evaluasi", "Menengah", 34, "18, 21", "Bootcamp gratis membangun aplikasi LLM dan RAG produksi"),
    ("FullStackRetrieval-com/Retrieval-Tutorials", "RAG dan Evaluasi", "Menengah", 35, "18, 21", "Panduan mendalam chunking, reranking, dan RAG dari nol"),
    ("explodinggradients/ragas", "RAG dan Evaluasi", "Lanjut", 36, "18, 21", "Kerangka evaluasi objektif faithfulness dan recall pada RAG"),
    ("Shubhamsaboo/awesome-llm-apps", "RAG dan Evaluasi", "Menengah", 37, "18, 21", "Kumpulan arsitektur aplikasi RAG dan multi modal siap praktik"),
    ("huggingface/trl", "Post Training dan Alignment", "Lanjut", 38, "21", "Pustaka resmi SFT, DPO, PPO, dan GRPO di ekosistem Hugging Face"),
    ("sail-sg/oat", "Post Training dan Alignment", "Lanjut", 39, "21", "Online Alignment Toolkit untuk PPO, DPO, dan GRPO reasoning"),
    ("PKU-Alignment/align-anything", "Post Training dan Alignment", "Lanjut", 40, "21", "Toolkit alignment lintas modalitas teks dan gambar"),
    ("ContextualAI/HALOs", "Post Training dan Alignment", "Lanjut", 41, "21", "Implementasi bersih DPO, KTO, ORPO, dan preference tuning"),
    ("OpenPipe/ART", "Post Training dan Alignment", "Lanjut", 42, "21", "Agent Reinforcement Trainer memakai GRPO untuk agent nyata"),
    ("huggingface/smolagents", "AI Agents dan MCP", "Menengah", 43, "18, 21", "Kerangka Code Agents ringan dan mudah dipelajari dari Hugging Face"),
    ("microsoft/ai-agents-for-beginners", "AI Agents dan MCP", "Menengah", 44, "18, 21", "Kurikulum terstruktur membangun AI Agent, tool calling, dan multi agent"),
    ("NirDiamant/GenAI_Agents", "AI Agents dan MCP", "Lanjut", 45, "18, 21", "Implementasi pola arsitektur reflection, planning, dan kolaborasi agent"),
    ("langchain-ai/langgraph", "AI Agents dan MCP", "Lanjut", 46, "18, 21", "Orkestrasi workflow agent stateful berbasis graf"),
    ("modelcontextprotocol/servers", "AI Agents dan MCP", "Lanjut", 47, "18, 21", "Implementasi referensi server Model Context Protocol untuk integrasi alat AI"),
    ("ultralytics/ultralytics", "Computer Vision dan Multimodal", "Menengah", 48, "19", "Deteksi objek, segmentasi, dan pose real time berbasis YOLO"),
    ("huggingface/diffusers", "Computer Vision dan Multimodal", "Lanjut", 49, "19", "Model generatif gambar dan video berbasis Diffusion"),
    ("EvolvingLMMs-Lab/lmms-eval", "Computer Vision dan Multimodal", "Lanjut", 50, "19, 21", "Toolkit benchmark evaluasi model multimodal dan VLM"),
    ("Liuziyu77/Visual-RFT", "Computer Vision dan Multimodal", "Lanjut", 51, "19, 21", "Visual Reinforcement Fine Tuning dengan GRPO pada model VLM"),
    ("iusztinpaul/llm-twin-course", "Inference dan ML Systems", "Lanjut", 52, "18, 21", "Kursus arsitektur LLMOps lengkap dari ingestion sampai serving"),
    ("huggingface/lerobot", "Reinforcement Learning dan Robotics", "Lanjut", 53, "15, 19", "Pustaka robotics, imitation learning, dan Vision Language Action"),
    ("vwxyzjn/cleanrl", "Reinforcement Learning dan Robotics", "Lanjut", 54, "15", "Implementasi satu file bersih untuk DQN, PPO, dan algoritma RL"),
    ("duckdb/duckdb", "Big Data dan SQL OLAP", "Menengah", 55, "07", "Engine database analitik in process super cepat untuk Parquet dan SQL OLAP"),
]


def fetch_github_meta(slug: str, token: str | None) -> dict:
    url = f"https://api.github.com/repos/{slug}"
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "belajar-data-science-catalog-fetcher",
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = Request(url, headers=headers)
    try:
        with urlopen(req, timeout=12) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        return {
            "stars": data.get("stargazers_count"),
            "forks": data.get("forks_count"),
            "language": data.get("language") or "Multi",
            "description": data.get("description") or "",
            "topics": data.get("topics") or [],
            "updated_at": data.get("pushed_at") or data.get("updated_at") or "",
            "license": (data.get("license") or {}).get("spdx_id") or "",
            "fetched": True,
        }
    except (HTTPError, URLError, TimeoutError) as exc:
        return {
            "stars": None,
            "forks": None,
            "language": "Python",
            "description": "",
            "topics": [],
            "updated_at": "",
            "license": "",
            "fetched": False,
            "note": str(exc),
        }


def clone_repo(slug: str) -> str:
    name = slug.split("/")[-1]
    dest = REF_DIR / name
    if dest.exists():
        return f"SKIP {slug}"
    env = os.environ.copy()
    env["GIT_LFS_SKIP_SMUDGE"] = "1"
    res = subprocess.run(
        ["git", "clone", "--depth", "1", "--single-branch", f"https://github.com/{slug}.git", str(dest)],
        env=env,
        capture_output=True,
        text=True,
        timeout=180,
    )
    return f"CLONED {slug}" if res.returncode == 0 else f"FAIL {slug}: {res.stderr.strip()[:120]}"


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--clone-all", action="store_true", help="Shallow clone repo yang belum ada di references/")
    args = parser.parse_args()

    token = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")
    existing_cloned = {p.name.lower() for p in REF_DIR.iterdir() if p.is_dir()} if REF_DIR.exists() else set()

    results = []
    with ThreadPoolExecutor(max_workers=6) as pool:
        futs = {pool.submit(fetch_github_meta, item[0], token): item for item in REPOS}
        for fut in as_completed(futs):
            slug, category, level, order, nb_map, reason = futs[fut]
            meta = fut.result()
            repo_name = slug.split("/")[-1]
            results.append(
                {
                    "order": order,
                    "slug": slug,
                    "name": repo_name,
                    "url": f"https://github.com/{slug}",
                    "category": category,
                    "level": level,
                    "notebook_mapping": nb_map,
                    "reason": reason,
                    "source_group": "asli" if order <= 28 else "ai_ml_mastery",
                    "cloned_locally": repo_name.lower() in existing_cloned,
                    **meta,
                }
            )

    results.sort(key=lambda r: r["order"])
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "generated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "total": len(results),
        "fetched_live": sum(1 for r in results if r["fetched"]),
        "repos": results,
    }
    OUT_JSON.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"OK katalog {len(results)} repo GitHub tersimpan di {OUT_JSON} (live metadata: {payload['fetched_live']}/{len(results)})")

    if args.clone_all:
        REF_DIR.mkdir(parents=True, exist_ok=True)
        with ThreadPoolExecutor(max_workers=4) as pool:
            for msg in pool.map(clone_repo, [r[0] for r in REPOS]):
                print(msg, flush=True)


if __name__ == "__main__":
    main()
