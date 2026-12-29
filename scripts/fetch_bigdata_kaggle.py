"""Unduh 2 dataset Big Data Kaggle ke data/bigdata/ dan konversi ke Apache Parquet (ZSTD)."""
from __future__ import annotations

import json
import tempfile
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "data" / "bigdata"

BIGDATA_DATASETS = [
    {
        "id": "nyc_taxi_bigdata",
        "slug": "yasserh/nyc-taxi-trip-duration",
        "parquet": "nyc_taxi_trips.parquet",
        "title": "NYC Taxi Trip Duration (1,45 Juta Baris)",
        "domain": "Big Data Regresi, Geospatial, dan DuckDB OLAP",
        "target": "trip_duration",
        "description": "Lebih dari 1,45 juta perjalanan taksi New York dalam format Apache Parquet ZSTD untuk latihan DuckDB SQL, Polars LazyFrame, dan tuning XGBoost GPU.",
    },
    {
        "id": "credit_card_fraud_bigdata",
        "slug": "isaikumar/creditcardfraud",
        "parquet": "creditcard_fraud.parquet",
        "title": "Credit Card Fraud Detection (284 Ribu Transaksi)",
        "domain": "Big Data Extreme Imbalanced Classification",
        "target": "Class",
        "description": "Sebanyak 284.807 transaksi kartu kredit nyata dengan tingkat fraud 0,17 persen dalam format Parquet ZSTD untuk PR AUC dan tuning cepat di GPU.",
    },
]


def _pick_largest_csv(folder: Path) -> Path:
    csvs = sorted(folder.rglob("*.csv"), key=lambda p: p.stat().st_size, reverse=True)
    if not csvs:
        raise FileNotFoundError(f"Tidak ada CSV ditemukan di {folder}")
    return csvs[0]


def _write_parquet(df: pd.DataFrame, out_path: Path) -> None:
    try:
        import pyarrow as pa
        import pyarrow.parquet as pq

        table = pa.Table.from_pandas(df, preserve_index=False)
        pq.write_table(table, out_path, compression="zstd")
    except ImportError:
        df.to_parquet(out_path, index=False)


def main() -> None:
    from kaggle.api.kaggle_api_extended import KaggleApi

    api = KaggleApi()
    api.authenticate()
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    manifest = []
    for item in BIGDATA_DATASETS:
        parquet_path = OUT_DIR / item["parquet"]
        if not parquet_path.exists():
            print(f"FETCH BIGDATA {item['slug']} -> {item['parquet']}", flush=True)
            with tempfile.TemporaryDirectory() as tmp:
                tmp_path = Path(tmp)
                api.dataset_download_files(item["slug"], path=str(tmp_path), unzip=True, quiet=True)
                src_csv = _pick_largest_csv(tmp_path)
                print(f"  Konversi {src_csv.name} ({round(src_csv.stat().st_size / 1048576, 1)} MB) ke Parquet ZSTD...", flush=True)
                df = pd.read_csv(src_csv)
                # Downcast float64 ke float32 untuk hemat memori & kecepatan GPU
                for col in df.select_dtypes(include=["float64"]).columns:
                    df[col] = df[col].astype("float32")
                if "pickup_datetime" in df.columns:
                    dt = pd.to_datetime(df["pickup_datetime"], errors="coerce")
                    df["pickup_month"] = dt.dt.month.fillna(0).astype("int16")
                    df["pickup_hour"] = dt.dt.hour.fillna(0).astype("int16")
                    df["pickup_dayofweek"] = dt.dt.dayofweek.fillna(0).astype("int16")
                _write_parquet(df, parquet_path)
                rows, cols = int(df.shape[0]), int(df.shape[1])
                columns = list(df.columns)
        else:
            print(f"SKIP {item['parquet']} (sudah ada)", flush=True)
            df = pd.read_parquet(parquet_path)
            rows, cols = int(df.shape[0]), int(df.shape[1])
            columns = list(df.columns)

        size_mb = round(parquet_path.stat().st_size / 1048576, 2)
        manifest.append(
            {
                "id": item["id"],
                "slug": item["slug"],
                "parquet": item["parquet"],
                "title": item["title"],
                "domain": item["domain"],
                "target": item["target"],
                "description": item["description"],
                "rows": rows,
                "cols": cols,
                "size_mb": size_mb,
                "columns": columns,
            }
        )
        print(f"OK {item['parquet']}: {rows:,} baris, {cols} kolom, {size_mb} MB", flush=True)

    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")

    readme = [
        "# Dataset Big Data Parquet (Lokal)",
        "",
        "Folder ini menyimpan dataset berskala besar dalam format Apache Parquet ZSTD agar bisa diquery dalam milidetik memakai DuckDB dan dilatih cepat pada GPU RTX 4050. File Parquet masuk ke `.gitignore` agar repositori GitHub dan build Vercel tetap ringan.",
        "",
        "Jalankan ulang kapan saja dengan perintah:",
        "",
        "```bash",
        "python scripts/fetch_bigdata_kaggle.py",
        "```",
        "",
        "| File Parquet | Sumber Kaggle | Baris | Kolom | Ukuran (MB) |",
        "|---|---|---:|---:|---:|",
    ]
    for m in manifest:
        readme.append(f"| `{m['parquet']}` | `{m['slug']}` | {m['rows']:,} | {m['cols']} | {m['size_mb']} |")
    (OUT_DIR / "README.md").write_text("\n".join(readme) + "\n", encoding="utf-8")
    print("SELESAI Big Data Parquet siap dipakai.")


if __name__ == "__main__":
    main()
