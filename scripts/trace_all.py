"""Full End to End System Trace: uji seluruh halaman frontend, FastAPI, GPU RTX 4050, kernel + PNG, SQLite + DuckDB 1.45M, dan OVHcloud AI."""
from __future__ import annotations

import json
import sys
import time
from urllib.request import Request, urlopen

FE = "http://127.0.0.1:3000"
BE = "http://127.0.0.1:8000"


def get_json(url: str, timeout: int = 20) -> dict:
    with urlopen(url, timeout=timeout) as r:
        assert r.status == 200, f"HTTP {r.status} pada {url}"
        return json.loads(r.read().decode("utf-8"))


def post_json(url: str, payload: dict, timeout: int = 60) -> dict:
    req = Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urlopen(req, timeout=timeout) as r:
        assert r.status == 200, f"HTTP {r.status} pada {url}"
        return json.loads(r.read().decode("utf-8"))


def check_page(path: str) -> None:
    with urlopen(f"{FE}{path}", timeout=20) as r:
        body = r.read().decode("utf-8", "ignore")
        assert r.status == 200, f"Halaman {path} mengembalikan {r.status}"
        assert "__next_error__" not in body, f"Terdeteksi __next_error__ pada {path}"


def main() -> None:
    failures: list[str] = []

    def step(name: str, fn) -> None:
        t0 = time.perf_counter()
        try:
            info = fn()
            dt = round((time.perf_counter() - t0) * 1000, 1)
            print(f"[PASS] {name:46s} | {dt:7.1f} ms | {info}")
        except Exception as exc:
            failures.append(f"{name}: {exc}")
            print(f"[FAIL] {name:46s} | {exc}")

    # 1. Backend Health & GPU RTX 4050 Diagnostics
    step(
        "Backend /api/health & GPU",
        lambda: (lambda d: f"py={d['python']} gpu={d['gpu']['name']} cuda={d['gpu'].get('torch_cuda')} chunks={d['knowledge_chunks']}")(
            get_json(f"{BE}/api/health")
        ),
    )
    step(
        "Backend /api/system/diagnostics",
        lambda: (
            lambda d: f"xgb={d['libraries']['xgboost']} lgb={d['libraries']['lightgbm']} cat={d['libraries']['catboost']} duck={d['libraries']['duckdb']} polars={d['libraries']['polars']} torch={d['libraries']['torch']}"
        )(get_json(f"{BE}/api/system/diagnostics")),
    )

    # 2. Prewarmed Kernel Execution + PNG Plot + Variable Inspector + CUDA Check
    def test_kernel_all():
        r1 = post_json(
            f"{BE}/api/kernel/execute",
            {
                "session_id": "trace-nb",
                "code": (
                    "import matplotlib.pyplot as plt, numpy as np, torch, xgboost as xgb\n"
                    "from src import data as repo_data\n"
                    "df_titanic = repo_data.load_titanic()\n"
                    "fig, ax = plt.subplots(figsize=(4,2))\n"
                    "ax.plot([1,2,3],[1,4,9])\n"
                    "plt.show()\n"
                    "print('ROWS:', len(df_titanic), 'CUDA:', torch.cuda.is_available())"
                ),
            },
        )
        assert r1["status"] == "ok", f"Kernel error: {r1}"
        has_png = any("image/png" in o.get("data", {}) for o in r1["outputs"])
        assert has_png, "Grafik PNG matplotlib tidak terhasilkan!"
        v = get_json(f"{BE}/api/kernel/variables/trace-nb")
        assert any(x["name"] == "df_titanic" for x in v["variables"]), "Variable Inspector tidak mendeteksi df_titanic"
        return f"elapsed={r1['elapsed_ms']}ms png=True vars={len(v['variables'])}"

    step("Kernel Prewarmed + src + PNG + Vars", test_kernel_all)

    # 3. SQL SQLite + DuckDB Big Data 1.45M Parquet + Auto Grader
    def test_sql_all():
        g1 = post_json(
            f"{BE}/api/sql/grade",
            {"challenge_id": "sql-13", "sql": "WITH monthly AS (SELECT strftime('%Y-%m', o.order_date) AS bulan, COUNT(DISTINCT o.order_id) AS n_orders, ROUND(SUM(oi.quantity * oi.unit_price), 2) AS revenue FROM orders o JOIN order_items oi ON o.order_id = oi.order_id WHERE o.status != 'cancelled' GROUP BY 1) SELECT bulan, n_orders, revenue FROM monthly ORDER BY bulan ASC;"},
        )
        assert g1["passed"] is True, f"SQLite grader gagal: {g1}"
        g2 = post_json(
            f"{BE}/api/sql/grade",
            {"challenge_id": "bigsql-01", "sql": "SELECT vendor_id, COUNT(*) AS n_trips, ROUND(AVG(trip_duration), 1) AS avg_sec, ROUND(MEDIAN(trip_duration), 1) AS median_sec FROM nyc_taxi GROUP BY vendor_id ORDER BY vendor_id ASC;"},
        )
        assert g2["passed"] is True, f"DuckDB BigData grader gagal: {g2}"
        return f"sqlite=PASS duckdb_1.45M={g2['user_result']['elapsed_ms']}ms"

    step("SQLite + DuckDB 1.45M Parquet Grader", test_sql_all)

    # 4. Datasets Hub (19 datasets + profile)
    def test_datasets():
        d = get_json(f"{BE}/api/datasets")
        assert d["total"] == 19
        p = get_json(f"{BE}/api/datasets/california_housing/profile?limit=5")
        assert p["total_rows"] == 20640
        return f"total={d['total']} housing_rows={p['total_rows']}"

    step("Dataset Hub 19 Dataset + Profiler", test_datasets)

    # 5. Live OVHcloud AI Streaming Endpoint
    def test_ovh_ai():
        req = Request(
            f"{BE}/api/ai/chat",
            data=json.dumps({
                "messages": [{"role": "user", "content": "Jelaskan singkat apa itu data leakage dalam 2 kalimat."}],
                "mode": "guide",
            }).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        tokens = []
        used_model = ""
        with urlopen(req, timeout=45) as r:
            for raw_line in r:
                line = raw_line.decode("utf-8", "ignore").strip()
                if not line.startswith("data:"):
                    continue
                ev = json.loads(line[5:].strip())
                if ev.get("type") == "meta":
                    used_model = ev.get("model", "")
                elif ev.get("type") == "token":
                    tokens.append(ev.get("content", ""))
                elif ev.get("type") == "done":
                    break
        reply = "".join(tokens).strip()
        assert len(reply) > 20, f"Respons AI terlalu pendek: {reply}"
        return f"model={used_model} chars={len(reply)}"

    step("OVHcloud AI Live Streaming + RAG", test_ovh_ai)

    # 6. Seluruh Rute Halaman Frontend Next.js
    routes = [
        "/",
        "/kurikulum",
        "/kurikulum/minggu-01-orientasi",
        "/kurikulum/minggu-57-llm-rag-evaluasi-mendalam",
        "/notebook",
        "/notebook/notebooks/00_mulai_di_sini",
        "/notebook/advanced/a07_big_data_duckdb_polars_parquet_gpu_tuning",
        "/datasets",
        "/sql",
        "/kasus",
        "/algoritma",
        "/bigdata",
        "/mlops",
        "/ai-ml-mastery",
        "/docs",
        "/docs/04-strategi-ara-its-8",
        "/cheatsheet",
        "/glosarium",
        "/referensi",
        "/ai-tutor",
    ]
    for rt in routes:
        step(f"Frontend GET {rt}", lambda p=rt: (check_page(p), "HTTP 200 OK")[1])

    if failures:
        print(f"\nTOTAL GAGAL: {len(failures)}")
        for f in failures:
            print("  *", f)
        sys.exit(1)
    print(f"\nSEMUA TRACE LULUS 100 PERSEN ({len(routes) + 6} pemeriksaan, 0 bug).")


if __name__ == "__main__":
    main()
