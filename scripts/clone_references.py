"""Clone shallow repo referensi ke references/ tanpa LFS dan tulis laporan."""
import concurrent.futures
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REFS = ROOT / "references"
REFS.mkdir(parents=True, exist_ok=True)

REPOS = [
    ("microsoft/Data-Science-For-Beginners", "kurikulum luas untuk pemula"),
    ("Asabeneh/30-Days-Of-Python", "latihan Python harian"),
    ("rougier/numpy-100", "100 latihan NumPy"),
    ("guipsamora/pandas_exercises", "latihan Pandas dari nyata"),
    ("jakevdp/PythonDataScienceHandbook", "referensi Pandas dan visualisasi"),
    ("AllenDowney/ThinkStats2", "statistika dengan kode"),
    ("microsoft/ML-For-Beginners", "kurikulum ML aplikatif"),
    ("ageron/handson-ml3", "ML end to end modern"),
    ("DataTalksClub/machine-learning-zoomcamp", "pipeline dan deployment"),
    ("matheusfacure/python-causality-handbook", "causal inference praktis"),
    ("DataTalksClub/mlops-zoomcamp", "MLOps praktis"),
    ("GokuMohandas/Made-With-ML", "ML produksi"),
    ("ossu/data-science", "peta belajar umum"),
    ("mrdbourke/pytorch-deep-learning", "deep learning dengan PyTorch"),
    ("karpathy/nn-zero-to-hero", "neural network dari nol"),
    ("fastai/fastbook", "deep learning aplikatif"),
    ("huggingface/course", "NLP dan Transformer"),
    ("huggingface/transformers", "dokumentasi library"),
    ("rasbt/LLMs-from-scratch", "membangun LLM dari nol"),
    ("huggingface/peft", "fine tuning efisien"),
    ("unslothai/unsloth", "fine tuning cepat"),
    ("huggingface/optimum", "optimasi inference"),
    ("microsoft/onnxruntime", "inference lintas platform"),
    ("vllm-project/vllm", "serving LLM"),
    ("chiphuyen/dmls-book", "design ML systems"),
    ("chiphuyen/machine-learning-systems-design", "desain sistem ML"),
    ("gradio-app/gradio", "demo antarmuka model"),
    ("abhishekkrthakur/approachingalmost", "strategi lomba Kaggle"),
]


def repo_dir(name):
    return REFS / name.split("/")[-1]


def commit_hash(path):
    if not (path / ".git").exists():
        return ""
    try:
        top = subprocess.run(["git", "-C", str(path), "rev-parse", "--show-toplevel"], capture_output=True, text=True, check=True).stdout.strip()
        if Path(top).resolve() != path.resolve():
            return ""
        out = subprocess.run(["git", "-C", str(path), "rev-parse", "--short", "HEAD"], capture_output=True, text=True, check=True)
        return out.stdout.strip()
    except Exception:
        return ""


def dir_size_mb(path):
    total = 0
    for root, _, files in os.walk(path):
        for f in files:
            try:
                total += (Path(root) / f).stat().st_size
            except OSError:
                pass
    return round(total / (1024 * 1024), 1)


def clone_one(item):
    name, reason = item
    target = repo_dir(name)
    env = os.environ.copy()
    env["GIT_LFS_SKIP_SMUDGE"] = "1"
    if (target / ".git").exists():
        return {"name": name, "reason": reason, "status": "sudah ada", "commit": commit_hash(target), "size_mb": dir_size_mb(target)}
    if target.exists():
        shutil.rmtree(target, ignore_errors=True)
    url = f"https://github.com/{name}.git"
    last = ""
    for attempt in range(1, 3):
        try:
            subprocess.run(
                ["git", "clone", "--depth", "1", "--single-branch", url, str(target)],
                env=env,
                capture_output=True,
                text=True,
                timeout=600,
                check=True,
            )
            return {"name": name, "reason": reason, "status": "ok", "commit": commit_hash(target), "size_mb": dir_size_mb(target)}
        except Exception as exc:
            last = str(exc)
            if target.exists():
                shutil.rmtree(target, ignore_errors=True)
    return {"name": name, "reason": reason, "status": f"gagal: {last[:160]}", "commit": "", "size_mb": 0.0}


def write_report(results, mode):
    lines = [
        "# Repo Referensi",
        "",
        "Repo referensi di-clone ke folder ini oleh `scripts/clone_references.py`. Seluruh isi folder di-ignore dari Git kecuali file README ini.",
        "",
        f"Mode: `{mode}`. Jumlah repo: {len(results)}.",
        "",
        "| No | Repo | URL | Alasan | Status | Commit | Ukuran MB |",
        "|---:|---|---|---|---|---|---:|",
    ]
    for i, r in enumerate(results, 1):
        lines.append(f"| {i} | `{r['name']}` | https://github.com/{r['name']} | {r['reason']} | {r['status']} | `{r['commit']}` | {r['size_mb']} |")
    lines += [
        "",
        "## Cara Clone",
        "",
        "```bash",
        "python scripts/clone_references.py",
        "python scripts/clone_references.py --check",
        "```",
        "",
        "## Catatan",
        "",
        "Clone memakai `--depth 1 --single-branch` dan `GIT_LFS_SKIP_SMUDGE=1`. Jika satu repo gagal, script mencatat dan melanjutkan. Ulangi yang gagal satu kali.",
    ]
    (REFS / "README.md").write_text("\n".join(lines) + "\n", encoding="utf-8")


def main():
    check_only = "--check" in sys.argv
    if check_only:
        results = []
        for name, reason in REPOS:
            target = repo_dir(name)
            commit = commit_hash(target)
            if commit:
                results.append({"name": name, "reason": reason, "status": "ada", "commit": commit, "size_mb": dir_size_mb(target)})
            else:
                results.append({"name": name, "reason": reason, "status": "belum lengkap", "commit": "", "size_mb": 0.0})
        write_report(results, "check")
        present = sum(1 for r in results if r["status"] == "ada")
        print(f"CHECK {present}/{len(results)} repo ada")
        return
    results = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        futures = [pool.submit(clone_one, item) for item in REPOS]
        for future in concurrent.futures.as_completed(futures):
            result = future.result()
            results.append(result)
            print(result["name"], result["status"], result["size_mb"], "MB")
    order = {name: i for i, (name, _) in enumerate(REPOS)}
    results.sort(key=lambda r: order.get(r["name"], 999))
    write_report(results, "clone")
    ok = sum(1 for r in results if r["status"] in ("ok", "sudah ada"))
    print(f"OK {ok}/{len(results)} repo referensi tersedia")


if __name__ == "__main__":
    main()
