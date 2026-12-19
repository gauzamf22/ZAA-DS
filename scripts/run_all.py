"""Jalankan setup data yang belum ada lalu eksekusi 28 notebook dengan nbclient."""
import json
import os
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

os.environ.setdefault("MPLBACKEND", "Agg")

import nbformat  # noqa: E402
from nbclient import NotebookClient  # noqa: E402

NOTEBOOK_ORDER = [
    "notebooks/00_mulai_di_sini.ipynb",
    "notebooks/01_python_untuk_data.ipynb",
    "notebooks/02_numpy.ipynb",
    "notebooks/03_pandas_dasar.ipynb",
    "notebooks/04_data_cleaning.ipynb",
    "notebooks/05_visualisasi_dan_eda.ipynb",
    "notebooks/06_statistika_dan_ab_testing.ipynb",
    "notebooks/07_sql_dasar_sampai_window.ipynb",
    "notebooks/08_ml_fondasi_dan_pipeline.ipynb",
    "notebooks/09_regresi_end_to_end.ipynb",
    "notebooks/10_klasifikasi_dan_metrik_bisnis.ipynb",
    "notebooks/11_feature_engineering_gbdt_explainability.ipynb",
    "notebooks/12_unsupervised_clustering_pca_anomaly.ipynb",
    "notebooks/13_time_series_forecasting.ipynb",
    "notebooks/14_nlp_dasar_tfidf.ipynb",
    "notebooks/15_deep_learning_dasar_mlp.ipynb",
    "notebooks/16_simulasi_ara_its.ipynb",
    "notebooks/17_template_notebook_ara.ipynb",
    "notebooks/18_ai_modern_rag_demo.ipynb",
    "notebooks/19_computer_vision_pipeline_lengkap.ipynb",
    "notebooks/20_nlp_pipeline_lengkap.ipynb",
    "notebooks/21_llm_tokenizer_attention_rag_evaluasi.ipynb",
    "notebooks/optional/01_ml_dari_nol.ipynb",
    "notebooks/optional/02_bayesian_ab_testing.ipynb",
    "notebooks/optional/03_attention_dari_nol.ipynb",
    "notebooks/optional/04_recommender_sederhana.ipynb",
    "notebooks/optional/05_causal_difference_in_differences.ipynb",
    "notebooks/optional/06_cv_image_enhancement_lanjut.ipynb",
]


def run_script(name):
    print(f"SETUP {name}")
    subprocess.run([sys.executable, str(ROOT / "scripts" / name)], cwd=ROOT, check=True)


def ensure_setup():
    raw = [ROOT / "data" / "raw" / f for f in ["titanic.csv", "tips.csv", "penguins.csv", "telco_churn.csv", "sms_spam.tsv"]]
    if not all(p.exists() for p in raw):
        run_script("fetch_data.py")
    ara = [ROOT / "data" / "ara_practice" / f for f in ["train.csv", "test.csv", "sample_submission.csv", "private_test_labels.csv"]]
    if not all(p.exists() for p in ara):
        run_script("make_extra_data.py")
    if not (ROOT / "data" / "processed" / "belajar.db").exists():
        run_script("setup_sql.py")
    assets = list((ROOT / "docs" / "assets").glob("*.png"))
    if len(assets) < 12:
        run_script("build_visuals.py")


def execute_notebook(rel_path):
    path = ROOT / rel_path
    nb = nbformat.read(path, as_version=4)
    client = NotebookClient(
        nb,
        timeout=900,
        kernel_name="python3",
        allow_errors=True,
        resources={"metadata": {"path": str(ROOT)}},
    )
    started = time.perf_counter()
    client.execute()
    elapsed = round(time.perf_counter() - started, 2)
    errors = []
    for index, cell in enumerate(nb.cells):
        for output in cell.get("outputs", []):
            if output.output_type == "error":
                errors.append({"cell_index": index, "ename": output.get("ename"), "evalue": output.get("evalue")})
    return nb, errors, elapsed


def main():
    started_at = time.strftime("%Y-%m-%dT%H:%M:%S")
    ensure_setup()
    reports = ROOT / "reports"
    executed_dir = reports / "executed"
    executed_dir.mkdir(parents=True, exist_ok=True)
    summary = {
        "started_at": started_at,
        "total": len(NOTEBOOK_ORDER),
        "passed": 0,
        "failed": 0,
        "status": "",
        "notebooks": [],
    }
    for rel in NOTEBOOK_ORDER:
        print(f"RUN {rel}", flush=True)
        try:
            nb, errors, elapsed = execute_notebook(rel)
        except Exception as exc:
            summary["failed"] += 1
            summary["notebooks"].append({"path": rel, "status": "error", "seconds": 0, "errors": [{"ename": type(exc).__name__, "evalue": str(exc)}]})
            summary["status"] = f"{summary['passed']}/{summary['total']} ok"
            break
        if errors:
            out = executed_dir / (Path(rel).stem + "_failed.ipynb")
            nbformat.write(nb, str(out))
            summary["failed"] += 1
            summary["notebooks"].append({"path": rel, "status": "error", "seconds": elapsed, "errors": errors})
            summary["status"] = f"{summary['passed']}/{summary['total']} ok"
            break
        summary["passed"] += 1
        summary["notebooks"].append({"path": rel, "status": "ok", "seconds": elapsed, "errors": []})
        print(f"OK {rel} ({elapsed}s)", flush=True)
    summary["finished_at"] = time.strftime("%Y-%m-%dT%H:%M:%S")
    if not summary["status"]:
        summary["status"] = f"{summary['passed']}/{summary['total']} ok"
    (reports / "run_summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print("STATUS:", summary["status"])
    raise SystemExit(0 if summary["failed"] == 0 else 1)


if __name__ == "__main__":
    main()
