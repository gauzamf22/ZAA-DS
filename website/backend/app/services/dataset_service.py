"""Layanan Dataset Hub Ala Kaggle: daftar 19 dataset, pratinjau tabel, dan profil statistik kolom."""
from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any

import pandas as pd

from app.config import SHARED_DIR, SOURCE_ROOT


def _load_catalog() -> list[dict[str, Any]]:
    path = SHARED_DIR / "datasets-catalog.json"
    return json.loads(path.read_text(encoding="utf-8"))["datasets"]


def _clean_val(v: Any) -> Any:
    if v is None:
        return None
    if isinstance(v, float) and (math.isnan(v) or math.isinf(v)):
        return None
    if pd.isna(v):
        return None
    if isinstance(v, (int, float, str, bool)):
        return v
    return str(v)


def list_datasets() -> list[dict[str, Any]]:
    out = []
    for ds in _load_catalog():
        full = SOURCE_ROOT / ds["path"]
        item = dict(ds)
        item["exists"] = full.exists()
        item["size_bytes"] = full.stat().st_size if full.exists() else 0
        out.append(item)
    return out


def get_dataset_entry(dataset_id: str) -> dict[str, Any] | None:
    return next((d for d in _load_catalog() if d["id"] == dataset_id), None)


def _read_sample_df(ds: dict[str, Any], max_rows: int = 5000) -> tuple[pd.DataFrame, int]:
    full = SOURCE_ROOT / ds["path"]
    if not full.exists():
        raise FileNotFoundError(f"File dataset {ds['path']} belum tersedia.")

    fmt = ds.get("format", "csv")
    if fmt == "parquet":
        import duckdb

        total_rows = int(duckdb.sql(f"SELECT COUNT(*) FROM read_parquet('{full.as_posix()}')").fetchone()[0])
        df = duckdb.sql(f"SELECT * FROM read_parquet('{full.as_posix()}') LIMIT {max_rows}").df()
        return df, total_rows
    if fmt == "sqlite":
        import sqlite3

        conn = sqlite3.connect(f"file:{full.as_posix()}?mode=ro", uri=True)
        try:
            tbl = ds.get("sql_table") or "orders"
            total_rows = int(conn.execute(f"SELECT COUNT(*) FROM {tbl}").fetchone()[0])
            df = pd.read_sql_query(f"SELECT * FROM {tbl} LIMIT {max_rows}", conn)
            return df, total_rows
        finally:
            conn.close()
    if fmt == "tsv":
        df = pd.read_csv(full, sep="\t", header=None, names=["label", "text"], encoding="utf-8")
        return df, len(df)
    for enc in ("utf-8", "utf-8-sig", "latin-1"):
        try:
            df = pd.read_csv(full, encoding=enc)
            return df, len(df)
        except UnicodeDecodeError:
            continue
    df = pd.read_csv(full, encoding="latin-1", on_bad_lines="skip")
    return df, len(df)


def preview_and_profile(dataset_id: str, limit: int = 30) -> dict[str, Any]:
    ds = get_dataset_entry(dataset_id)
    if not ds:
        raise KeyError(f"Dataset {dataset_id} tidak ditemukan.")

    df, total_rows = _read_sample_df(ds)
    columns_profile = []
    for col in df.columns:
        ser = df[col]
        miss = int(ser.isna().sum())
        prof: dict[str, Any] = {
            "name": str(col),
            "dtype": str(ser.dtype),
            "missing": miss,
            "missing_pct": round(miss * 100.0 / max(len(df), 1), 2),
            "unique": int(ser.nunique(dropna=True)),
        }
        if pd.api.types.is_numeric_dtype(ser) and ser.notna().any():
            prof["min"] = _clean_val(round(float(ser.min()), 4))
            prof["mean"] = _clean_val(round(float(ser.mean()), 4))
            prof["max"] = _clean_val(round(float(ser.max()), 4))
        else:
            top = ser.dropna().astype(str).value_counts().head(2).index.tolist()
            prof["top_values"] = top
        columns_profile.append(prof)

    preview_rows = [
        [_clean_val(v) for v in row]
        for row in df.head(limit).itertuples(index=False, name=None)
    ]

    return {
        "dataset": ds,
        "total_rows": total_rows,
        "profiled_rows": len(df),
        "total_cols": len(df.columns),
        "columns": [str(c) for c in df.columns],
        "profile": columns_profile,
        "preview": preview_rows,
        "python_snippet": (
            f"import duckdb\ndf = duckdb.sql(\"SELECT * FROM read_parquet('{ds['path']}') LIMIT 50000\").df()\ndf.head()"
            if ds.get("format") == "parquet"
            else f"import pandas as pd\ndf = pd.read_csv(ROOT / '{ds['path']}')\ndf.head()"
        ),
    }
