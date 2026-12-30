"""Dual SQL Engine (SQLite Read Only + DuckDB Big Data Parquet OLAP) dan Auto Grader."""
from __future__ import annotations

import json
import math
import re
import sqlite3
import time
from pathlib import Path
from typing import Any

from app.config import SHARED_DIR, SOURCE_ROOT

FORBIDDEN_SQL = re.compile(
    r"\b(DROP|DELETE|UPDATE|INSERT|ALTER|CREATE|ATTACH|DETACH|REPLACE|TRUNCATE|VACUUM|COPY|LOAD|INSTALL|EXPORT|IMPORT|CALL|SET|LOAD_EXTENSION)\b"
    r"|\b(read_text|read_blob|read_csv|read_csv_auto|read_parquet|read_json|read_json_auto|parquet_scan|glob|httpfs|getenv)\s*\("
    r"|/(?:etc|proc|sys|root)/",
    flags=re.IGNORECASE,
)


def _is_safe_readonly(sql: str) -> bool:
    if len(sql) > 15_000:
        return False
    cleaned = re.sub(r"--[^\n]*", "", sql)
    cleaned = re.sub(r"/\*.*?\*/", "", cleaned, flags=re.S).strip()
    if not cleaned:
        return False
    first = cleaned.split()[0].upper()
    if first not in ("SELECT", "WITH", "EXPLAIN", "DESCRIBE", "SHOW", "SUMMARIZE"):
        return False
    return not bool(FORBIDDEN_SQL.search(cleaned))


def _serialize_val(v: Any) -> Any:
    if v is None:
        return None
    if isinstance(v, float):
        if math.isnan(v) or math.isinf(v):
            return None
        return round(v, 6)
    if isinstance(v, (int, str, bool)):
        return v
    return str(v)


def _db_path(database: str) -> Path:
    if database == "kaggle_lab.db":
        return SOURCE_ROOT / "data" / "processed" / "kaggle_lab.db"
    return SOURCE_ROOT / "data" / "processed" / "belajar.db"


def get_schema(engine: str = "sqlite", database: str = "belajar.db") -> dict[str, Any]:
    if engine == "duckdb":
        return _get_duckdb_schema()

    path = _db_path(database)
    if not path.exists():
        return {"engine": "sqlite", "database": database, "tables": []}

    conn = sqlite3.connect(f"file:{path.as_posix()}?mode=ro", uri=True)
    try:
        cur = conn.cursor()
        tables = [r[0] for r in cur.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").fetchall()]
        out = []
        for tbl in tables:
            cols = [
                {"name": c[1], "type": c[2], "pk": bool(c[5])}
                for c in cur.execute(f"PRAGMA table_info('{tbl}')").fetchall()
            ]
            cnt = cur.execute(f"SELECT COUNT(*) FROM \"{tbl}\"").fetchone()[0]
            out.append({"name": tbl, "rows": int(cnt), "columns": cols})
        return {"engine": "sqlite", "database": database, "tables": out}
    finally:
        conn.close()


def _connect_duckdb():
    import duckdb

    con = duckdb.connect(database=":memory:")
    big_dir = SOURCE_ROOT / "data" / "bigdata"
    taxi = big_dir / "nyc_taxi_trips.parquet"
    fraud = big_dir / "creditcard_fraud.parquet"
    if taxi.exists():
        con.execute(f"CREATE VIEW nyc_taxi AS SELECT * FROM read_parquet('{taxi.as_posix()}')")
    if fraud.exists():
        con.execute(f"CREATE VIEW credit_fraud AS SELECT * FROM read_parquet('{fraud.as_posix()}')")
    # Daftarkan juga 9 CSV Kaggle agar bisa diquery dengan DuckDB OLAP
    k_dir = SOURCE_ROOT / "data" / "kaggle"
    if k_dir.exists():
        for csv_p in sorted(k_dir.glob("*.csv")):
            vname = f"kaggle_{csv_p.stem}"
            con.execute(f"CREATE VIEW {vname} AS SELECT * FROM read_csv_auto('{csv_p.as_posix()}', ignore_errors=true)")
    # Kunci akses file eksternal & ekstensi jarak jauh setelah view resmi terdaftar (anti LFI & SSRF)
    try:
        con.execute("SET allow_community_extensions = false")
        con.execute("SET enable_external_access = false")
    except Exception:
        pass
    return con


def _get_duckdb_schema() -> dict[str, Any]:
    con = _connect_duckdb()
    try:
        views = [r[0] for r in con.execute("SHOW TABLES").fetchall()]
        out = []
        for v in views:
            try:
                cols = [{"name": r[0], "type": r[1], "pk": False} for r in con.execute(f"DESCRIBE {v}").fetchall()]
                cnt = int(con.execute(f"SELECT COUNT(*) FROM {v}").fetchone()[0])
                out.append({"name": v, "rows": cnt, "columns": cols})
            except Exception:
                continue
        return {"engine": "duckdb", "database": "bigdata", "tables": out}
    finally:
        con.close()


def execute_sql(sql: str, engine: str = "sqlite", database: str = "belajar.db", limit: int = 500) -> dict[str, Any]:
    if not _is_safe_readonly(sql):
        return {
            "ok": False,
            "error": "Hanya query baca (SELECT, WITH, PRAGMA, EXPLAIN, DESCRIBE) yang diizinkan pada sandbox SQL Studio.",
            "columns": [],
            "rows": [],
            "row_count": 0,
            "elapsed_ms": 0.0,
        }

    t0 = time.perf_counter()
    if engine == "duckdb":
        try:
            con = _connect_duckdb()
            try:
                res = con.execute(sql)
                cols = [d[0] for d in (res.description or [])]
                fetched = res.fetchmany(limit + 1)
                truncated = len(fetched) > limit
                rows = [[_serialize_val(v) for v in r] for r in fetched[:limit]]
                return {
                    "ok": True,
                    "engine": "duckdb",
                    "database": "bigdata",
                    "columns": cols,
                    "rows": rows,
                    "row_count": len(rows),
                    "truncated": truncated,
                    "elapsed_ms": round((time.perf_counter() - t0) * 1000, 2),
                }
            finally:
                con.close()
        except Exception as exc:
            return {"ok": False, "error": str(exc), "columns": [], "rows": [], "row_count": 0, "elapsed_ms": round((time.perf_counter() - t0) * 1000, 2)}

    path = _db_path(database)
    if not path.exists():
        return {"ok": False, "error": f"Database {database} tidak ditemukan.", "columns": [], "rows": [], "row_count": 0, "elapsed_ms": 0.0}

    try:
        conn = sqlite3.connect(f"file:{path.as_posix()}?mode=ro", uri=True)
        try:
            cur = conn.cursor()
            cur.execute(sql)
            cols = [d[0] for d in (cur.description or [])]
            fetched = cur.fetchmany(limit + 1)
            truncated = len(fetched) > limit
            rows = [[_serialize_val(v) for v in r] for r in fetched[:limit]]
            return {
                "ok": True,
                "engine": "sqlite",
                "database": database,
                "columns": cols,
                "rows": rows,
                "row_count": len(rows),
                "truncated": truncated,
                "elapsed_ms": round((time.perf_counter() - t0) * 1000, 2),
            }
        finally:
            conn.close()
    except Exception as exc:
        return {"ok": False, "error": str(exc), "columns": [], "rows": [], "row_count": 0, "elapsed_ms": round((time.perf_counter() - t0) * 1000, 2)}


def _values_match(a: Any, b: Any) -> bool:
    if a is None and b is None:
        return True
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return abs(float(a) - float(b)) <= 0.02
    return str(a).strip().lower() == str(b).strip().lower()


def grade_challenge(challenge_id: str, user_sql: str) -> dict[str, Any]:
    challenges_path = SHARED_DIR / "sql-challenges.json"
    items = json.loads(challenges_path.read_text(encoding="utf-8"))["challenges"]
    ch = next((c for c in items if c["id"] == challenge_id), None)
    if not ch:
        return {"passed": False, "feedback": "ID tantangan tidak ditemukan."}

    engine = ch.get("engine", "sqlite")
    db = ch.get("database", "belajar.db")
    user_res = execute_sql(user_sql, engine=engine, database=db)
    if not user_res.get("ok"):
        return {"passed": False, "feedback": f"Query gagal dieksekusi: {user_res.get('error')}", "user_result": user_res}

    exp_res = execute_sql(ch["solution_sql"], engine=engine, database=db)
    if not exp_res.get("ok"):
        return {"passed": False, "feedback": f"Database target belum siap: {exp_res.get('error')}", "user_result": user_res}

    if len(user_res["columns"]) != len(exp_res["columns"]):
        return {
            "passed": False,
            "feedback": f"Jumlah kolom belum cocok: hasil Anda {len(user_res['columns'])} kolom ({user_res['columns']}), diharapkan {len(exp_res['columns'])} kolom ({exp_res['columns']}).",
            "user_result": user_res,
            "expected_preview": exp_res["rows"][:5],
            "expected_columns": exp_res["columns"],
        }

    if user_res["row_count"] != exp_res["row_count"]:
        return {
            "passed": False,
            "feedback": f"Jumlah baris belum cocok: hasil Anda {user_res['row_count']} baris, diharapkan {exp_res['row_count']} baris.",
            "user_result": user_res,
            "expected_preview": exp_res["rows"][:5],
            "expected_columns": exp_res["columns"],
        }

    u_rows = user_res["rows"]
    e_rows = exp_res["rows"]
    if not ch.get("order_sensitive", True):
        u_rows = sorted(u_rows, key=lambda r: [str(x) for x in r])
        e_rows = sorted(e_rows, key=lambda r: [str(x) for x in r])

    for i, (ur, er) in enumerate(zip(u_rows, e_rows)):
        if not all(_values_match(a, b) for a, b in zip(ur, er)):
            return {
                "passed": False,
                "feedback": f"Nilai berbeda pada baris ke {i + 1}: hasil Anda {ur}, diharapkan {er}.",
                "user_result": user_res,
                "expected_preview": exp_res["rows"][:5],
                "expected_columns": exp_res["columns"],
            }

    return {
        "passed": True,
        "feedback": f"Lulus 100 persen! Query Anda cocok tepat pada {user_res['row_count']} baris dalam {user_res['elapsed_ms']} ms.",
        "user_result": user_res,
    }
