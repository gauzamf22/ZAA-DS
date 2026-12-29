"""Unduh 9 dataset Kaggle ringan ke data/kaggle/ dan bangun data/processed/kaggle_lab.db."""
from __future__ import annotations

import json
import shutil
import sqlite3
import tempfile
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "data" / "kaggle"
KAGGLE_DB = ROOT / "data" / "processed" / "kaggle_lab.db"

KAGGLE_DATASETS = [
    {
        "id": "california_housing",
        "slug": "camnugent/california-housing-prices",
        "filename": "california_housing.csv",
        "table": "california_housing",
        "title": "California Housing Prices",
        "domain": "Regresi dan Geospatial",
        "level": "Pemula sampai Menengah",
        "target": "median_house_value",
        "description": "Data harga rumah distrik California lengkap dengan koordinat, usia bangunan, dan pendapatan median untuk latihan regresi, missing value, dan GBDT.",
    },
    {
        "id": "heart_failure",
        "slug": "fedesoriano/heart-failure-prediction",
        "filename": "heart_failure.csv",
        "table": "heart_failure",
        "title": "Heart Failure Prediction",
        "domain": "Klasifikasi Klinis",
        "level": "Pemula sampai Menengah",
        "target": "HeartDisease",
        "description": "Data klinis pasien penyakit jantung untuk klasifikasi biner, ROC AUC, kalibrasi probabilitas, dan SHAP explainability.",
    },
    {
        "id": "stroke_prediction",
        "slug": "fedesoriano/stroke-prediction-dataset",
        "filename": "stroke_prediction.csv",
        "table": "stroke_prediction",
        "title": "Stroke Prediction Dataset",
        "domain": "Klasifikasi Imbalanced",
        "level": "Menengah",
        "target": "stroke",
        "description": "Dataset klinis imbalanced dengan proporsi positif sekitar 5 persen untuk latihan PR AUC, class weight, dan threshold biaya.",
    },
    {
        "id": "mall_customers",
        "slug": "vjchoudhary7/customer-segmentation-tutorial-in-python",
        "filename": "mall_customers.csv",
        "table": "mall_customers",
        "title": "Mall Customer Segmentation",
        "domain": "Unsupervised Clustering",
        "level": "Pemula",
        "target": "tidak ada (unsupervised)",
        "description": "Data pelanggan pusat perbelanjaan berisi usia, pendapatan tahunan, dan skor belanja untuk latihan K Means, Elbow, dan Silhouette.",
    },
    {
        "id": "red_wine_quality",
        "slug": "uciml/red-wine-quality-cortez-et-al-2009",
        "filename": "red_wine_quality.csv",
        "table": "red_wine_quality",
        "title": "Red Wine Quality",
        "domain": "Regresi dan Tuning",
        "level": "Menengah",
        "target": "quality",
        "description": "Pengukuran fisikokimia anggur merah untuk latihan korelasi, regresi, klasifikasi multikelas, dan hyperparameter tuning Optuna.",
    },
    {
        "id": "german_credit",
        "slug": "uciml/german-credit",
        "filename": "german_credit.csv",
        "table": "german_credit",
        "title": "German Credit Risk",
        "domain": "Credit Risk Scoring",
        "level": "Menengah sampai Lanjut",
        "target": "Risk atau Credit amount",
        "description": "Profil nasabah kredit perbankan untuk analisis risiko, feature engineering, dan evaluasi matriks biaya keputusan.",
    },
    {
        "id": "superstore_sales",
        "slug": "rohitsahoo/sales-forecasting",
        "filename": "superstore_sales.csv",
        "table": "superstore_sales",
        "title": "Superstore Sales Forecasting",
        "domain": "SQL Bisnis dan Time Series",
        "level": "Menengah",
        "target": "Sales",
        "description": "Riwayat transaksi ritel multi kategori dan wilayah untuk latihan SQL analitik, cohort, window function, dan forecasting penjualan.",
    },
    {
        "id": "netflix_shows",
        "slug": "shivamb/netflix-shows",
        "filename": "netflix_shows.csv",
        "table": "netflix_shows",
        "title": "Netflix Movies and TV Shows",
        "domain": "Data Cleaning dan Recommender",
        "level": "Pemula sampai Menengah",
        "target": "type atau rekomendasi konten",
        "description": "Katalog film dan serial Netflix untuk latihan pembersihan teks, parsing multi label, EDA storytelling, dan content based recommender.",
    },
    {
        "id": "twitter_airline_sentiment",
        "slug": "crowdflower/twitter-airline-sentiment",
        "filename": "twitter_airline_sentiment.csv",
        "table": "twitter_airline_sentiment",
        "title": "Twitter US Airline Sentiment",
        "domain": "NLP Sentimen 3 Kelas",
        "level": "Menengah sampai Lanjut",
        "target": "airline_sentiment",
        "description": "Kumpulan tweet pelanggan maskapai dengan label negatif, netral, dan positif untuk NLP TF IDF, klasifikasi teks, dan error analysis.",
    },
]


def _pick_primary_csv(folder: Path) -> Path:
    csvs = sorted(folder.rglob("*.csv"), key=lambda p: p.stat().st_size, reverse=True)
    if not csvs:
        raise FileNotFoundError(f"Tidak ada file CSV di {folder}")
    return csvs[0]


def _read_csv_safe(path: Path) -> pd.DataFrame:
    for enc in ("utf-8", "utf-8-sig", "latin-1"):
        try:
            return pd.read_csv(path, encoding=enc)
        except UnicodeDecodeError:
            continue
    return pd.read_csv(path, encoding="latin-1", on_bad_lines="skip")


def main() -> None:
    from kaggle.api.kaggle_api_extended import KaggleApi

    api = KaggleApi()
    api.authenticate()

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    KAGGLE_DB.parent.mkdir(parents=True, exist_ok=True)

    summary = []
    conn = sqlite3.connect(KAGGLE_DB)

    try:
        for item in KAGGLE_DATASETS:
            target_csv = OUT_DIR / item["filename"]
            if not target_csv.exists():
                print(f"FETCH {item['slug']} -> {item['filename']}", flush=True)
                with tempfile.TemporaryDirectory() as tmp:
                    tmp_path = Path(tmp)
                    api.dataset_download_files(item["slug"], path=str(tmp_path), unzip=True, quiet=True)
                    src_csv = _pick_primary_csv(tmp_path)
                    shutil.copy2(src_csv, target_csv)
            else:
                print(f"SKIP {item['filename']} (sudah ada)", flush=True)

            df = _read_csv_safe(target_csv)
            # Normalkan nama kolom agar ramah SQL
            clean_df = df.copy()
            clean_df.columns = [
                str(c).strip().replace(" ", "_").replace("-", "_").replace(".", "_").replace("(", "").replace(")", "")
                for c in clean_df.columns
            ]
            clean_df.to_sql(item["table"], conn, if_exists="replace", index=False)

            size_kb = round(target_csv.stat().st_size / 1024, 1)
            summary.append(
                {
                    "id": item["id"],
                    "slug": item["slug"],
                    "filename": item["filename"],
                    "table": item["table"],
                    "title": item["title"],
                    "domain": item["domain"],
                    "level": item["level"],
                    "target": item["target"],
                    "description": item["description"],
                    "rows": int(df.shape[0]),
                    "cols": int(df.shape[1]),
                    "missing": int(df.isna().sum().sum()),
                    "size_kb": size_kb,
                    "columns": list(df.columns),
                }
            )
            print(f"OK {item['filename']}: {df.shape[0]} baris, {df.shape[1]} kolom, {size_kb} KB", flush=True)
    finally:
        conn.close()

    (OUT_DIR / "manifest.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8")

    lines = [
        "# Dataset Kaggle Terkurasi",
        "",
        "Seluruh dataset di folder ini diunduh otomatis melalui Kaggle API memakai skrip `scripts/fetch_kaggle_datasets.py` dan juga dimuat ke database SQLite `data/processed/kaggle_lab.db`.",
        "",
        "| File | Sumber Kaggle | Baris | Kolom | Ukuran (KB) | Domain |",
        "|---|---|---:|---:|---:|---|",
    ]
    for row in summary:
        lines.append(
            f"| `{row['filename']}` | `{row['slug']}` | {row['rows']} | {row['cols']} | {row['size_kb']} | {row['domain']} |"
        )
    (OUT_DIR / "README.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"SELESAI: {len(summary)} dataset Kaggle tersimpan di {OUT_DIR} dan dimuat ke {KAGGLE_DB}")


if __name__ == "__main__":
    main()
