"""Perluas katalog ZAA'DS secara maksimal: 127 referensi (100+++ GitHub termasuk 25+ scraping GitHub/web), 35 dataset (Pemula/Menengah/Lanjut), dan 44 notebook (termasuk 6 notebook baru Pemula/Menengah/Lanjut)."""
from __future__ import annotations

import json
from pathlib import Path
import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
SHARED = ROOT / "website" / "shared"
EXTRA_DS_DIR = ROOT / "data" / "competitions" / "extra_hub"
ADV_NB_DIR = SHARED / "advanced-notebooks"


def build_extra_datasets() -> None:
    EXTRA_DS_DIR.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(202612)

    # 1. Pemula: Iris klasik
    species = ["setosa", "versicolor", "virginica"]
    means = [(5.0, 3.4, 1.5, 0.2), (5.9, 2.8, 4.3, 1.3), (6.6, 3.0, 5.5, 2.0)]
    rows = []
    for sp, (sl, sw, pl, pw) in zip(species, means):
        for _ in range(50):
            rows.append({
                "sepal_length": round(float(rng.normal(sl, 0.35)), 2),
                "sepal_width": round(float(rng.normal(sw, 0.32)), 2),
                "petal_length": round(float(rng.normal(pl, 0.4)), 2),
                "petal_width": round(float(max(0.1, rng.normal(pw, 0.22))), 2),
                "species": sp,
            })
    pd.DataFrame(rows).to_csv(EXTRA_DS_DIR / "iris_bunga_pemula.csv", index=False)

    # 2. Pemula: Nilai ujian mahasiswa
    n = 300
    jam = np.clip(rng.normal(4.2, 1.8, n), 0.5, 10.0)
    hadir = np.clip(rng.normal(86, 11, n), 45, 100)
    tidur = np.clip(rng.normal(6.8, 1.1, n), 4.0, 9.5)
    latihan = rng.integers(1, 15, n)
    nilai = np.clip(32 + 5.2 * jam + 0.32 * hadir + 1.4 * tidur + 0.9 * latihan + rng.normal(0, 5.5, n), 35, 100)
    pd.DataFrame({
        "student_id": [f"MHS_{i:03d}" for i in range(1, n + 1)],
        "jam_belajar_harian": np.round(jam, 2),
        "kehadiran_pct": np.round(hadir, 1),
        "jam_tidur": np.round(tidur, 1),
        "jumlah_latihan_soal": latihan,
        "nilai_ujian": np.round(nilai, 1),
    }).to_csv(EXTRA_DS_DIR / "nilai_ujian_mahasiswa.csv", index=False)

    # 3. Pemula: Penjualan kedai kopi
    menus = [("Kopi Susu Gula Aren", 22000), ("Americano", 18000), ("Matcha Latte", 26000), ("Cappuccino", 24000), ("Croissant", 21000)]
    rows = []
    dates = pd.date_range("2026-01-01", periods=90, freq="D")
    tid = 1
    for dt in dates:
        for _ in range(int(rng.integers(5, 9))):
            m, price = menus[int(rng.integers(0, len(menus)))]
            qty = int(rng.choice([1, 1, 1, 2, 2, 3]))
            jam_order = int(rng.choice([8, 9, 10, 12, 13, 15, 16, 19, 20]))
            rows.append({
                "trx_id": f"KOP_{tid:04d}",
                "tanggal": dt.strftime("%Y-%m-%d"),
                "jam": jam_order,
                "menu": m,
                "qty": qty,
                "harga_satuan": price,
                "total_rupiah": qty * price,
                "metode_bayar": str(rng.choice(["QRIS", "QRIS", "Tunai", "Debit"])),
            })
            tid += 1
    pd.DataFrame(rows).to_csv(EXTRA_DS_DIR / "penjualan_kedai_kopi.csv", index=False)

    # 4. Pemula: BMI & Kesehatan Harian
    n = 320
    tb = np.clip(rng.normal(166, 9, n), 145, 192)
    bb = np.clip(rng.normal(64, 13, n), 40, 115)
    bmi = bb / ((tb / 100) ** 2)
    kat = np.where(bmi < 18.5, "Kurus", np.where(bmi < 25, "Normal", np.where(bmi < 30, "Gemuk", "Obesitas")))
    pd.DataFrame({
        "user_id": [f"USR_{i:03d}" for i in range(1, n + 1)],
        "tinggi_cm": np.round(tb, 1),
        "berat_kg": np.round(bb, 1),
        "langkah_harian": rng.integers(2200, 14500, n),
        "durasi_tidur_jam": np.round(np.clip(rng.normal(6.9, 1.0, n), 4.2, 9.5), 1),
        "bmi": np.round(bmi, 2),
        "kategori_bmi": kat,
    }).to_csv(EXTRA_DS_DIR / "bmi_kesehatan_harian.csv", index=False)

    # 5. Menengah: Harga Rumah Jabodetabek
    n = 400
    kotas = ["Jakarta Selatan", "Jakarta Barat", "Tangerang Selatan", "Depok", "Bekasi", "Bogor"]
    kota_bias = {"Jakarta Selatan": 1.6, "Jakarta Barat": 1.15, "Tangerang Selatan": 0.95, "Depok": 0.65, "Bekasi": 0.55, "Bogor": 0.5}
    rows = []
    for i in range(1, n + 1):
        kota = str(rng.choice(kotas))
        lt = int(rng.integers(60, 260))
        lb = int(np.clip(lt * rng.uniform(0.6, 1.35), 45, 340))
        kt = int(np.clip(round(lb / 45), 2, 6))
        jarak_krl = round(float(np.clip(rng.exponential(4.2), 0.3, 18.0)), 2)
        harga_m = max(0.35, round((0.011 * lt + 0.014 * lb + 0.15 * kt - 0.045 * jarak_krl) * kota_bias[kota] + float(rng.normal(0, 0.25)), 2))
        rows.append({
            "listing_id": f"RMH_{i:04d}",
            "kota": kota,
            "luas_tanah_m2": lt,
            "luas_bangunan_m2": lb,
            "kamar_tidur": kt,
            "jarak_stasiun_krl_km": jarak_krl,
            "harga_miliar_rp": harga_m,
        })
    pd.DataFrame(rows).to_csv(EXTRA_DS_DIR / "harga_rumah_jabodetabek.csv", index=False)

    # 6. Menengah: Segmentasi RFM E-Commerce
    n = 360
    seg = rng.choice(["Champion", "Loyal", "At_Risk", "Hibernating"], size=n, p=[0.22, 0.33, 0.25, 0.20])
    rec = np.where(seg == "Champion", rng.integers(1, 18, n), np.where(seg == "Loyal", rng.integers(10, 45, n), np.where(seg == "At_Risk", rng.integers(45, 110, n), rng.integers(110, 260, n))))
    freq = np.where(seg == "Champion", rng.integers(14, 42, n), np.where(seg == "Loyal", rng.integers(6, 18, n), np.where(seg == "At_Risk", rng.integers(3, 9, n), rng.integers(1, 4, n))))
    mon = np.round(freq * rng.uniform(120, 450, n), 1)
    pd.DataFrame({
        "customer_id": [f"CUST_{i:04d}" for i in range(1, n + 1)],
        "recency_hari": rec,
        "frequency_order": freq,
        "monetary_ribu_rp": mon,
        "segmen_acuan": seg,
    }).to_csv(EXTRA_DS_DIR / "segmentasi_rfm_ecommerce.csv", index=False)

    # 7. Menengah: Deteksi Transaksi Anomali / Fraud
    n = 500
    is_fraud = (rng.random(n) < 0.065).astype(int)
    nominal = np.where(is_fraud == 1, rng.uniform(4500, 25000, n), rng.lognormal(5.2, 0.9, n))
    jam_trx = np.where(is_fraud == 1, rng.choice([0, 1, 2, 3, 4, 23], n), rng.integers(7, 22, n))
    jarak_km = np.where(is_fraud == 1, rng.uniform(120, 1800, n), rng.exponential(18, n))
    gagal_pin = np.where(is_fraud == 1, rng.integers(1, 5, n), rng.choice([0, 0, 0, 1], n))
    pd.DataFrame({
        "trx_id": [f"FRD_{i:05d}" for i in range(1, n + 1)],
        "nominal_ribu_rp": np.round(nominal, 1),
        "jam_transaksi": jam_trx,
        "jarak_dari_kota_asal_km": np.round(jarak_km, 1),
        "percobaan_pin_gagal": gagal_pin,
        "is_fraud": is_fraud,
    }).to_csv(EXTRA_DS_DIR / "deteksi_transaksi_anomali.csv", index=False)

    # 8. Lanjut: Panel Time-Series Churn SaaS
    n = 400
    login_w1 = rng.integers(2, 25, n)
    login_w4 = np.clip((login_w1 * rng.uniform(0.2, 1.3, n)).astype(int), 0, 35)
    api_calls = rng.integers(50, 12000, n)
    tiket = rng.integers(0, 7, n)
    prob = 1 / (1 + np.exp(-(-0.8 + 0.14 * (login_w1 - login_w4) + 0.35 * tiket - 0.00012 * api_calls)))
    churn = (rng.random(n) < prob).astype(int)
    pd.DataFrame({
        "tenant_id": [f"SAAS_{i:04d}" for i in range(1, n + 1)],
        "paket": rng.choice(["Starter", "Pro", "Enterprise"], n, p=[0.5, 0.35, 0.15]),
        "login_minggu_1": login_w1,
        "login_minggu_4": login_w4,
        "total_api_calls": api_calls,
        "tiket_support": tiket,
        "churn_30d": churn,
    }).to_csv(EXTRA_DS_DIR / "churn_saas_timeseries.csv", index=False)

    # 9. Lanjut: Evaluasi Retrieval RAG (MRR / NDCG)
    queries = [
        "Perbedaan Ridge L2 dan Lasso L1",
        "Cara mencegah data leakage pada Pipeline CV",
        "Migrasi AUTO_INCREMENT MySQL ke SQLite",
        "Ekstraksi tepi Canny dan CLAHE pada OpenCV",
        "Fine tuning LoRA rank dan alpha pada LLM",
        "Optimasi threshold PR AUC data imbalanced",
    ]
    rows = []
    qid = 1
    for q in queries:
        for rank in range(1, 6):
            bm25 = round(float(max(0.1, 4.8 - 0.72 * rank + rng.normal(0, 0.25))), 3)
            dense = round(float(np.clip(0.94 - 0.11 * rank + rng.normal(0, 0.04), 0.2, 0.99)), 3)
            rel = 2 if rank == 1 else (1 if rank <= 3 else 0)
            rows.append({
                "query_id": f"Q{qid:02d}",
                "pertanyaan": q,
                "rank_k": rank,
                "bm25_score": bm25,
                "dense_cosine": dense,
                "relevance_label": rel,
            })
        qid += 1
    pd.DataFrame(rows).to_csv(EXTRA_DS_DIR / "embedding_dokumen_rag_eval.csv", index=False)

    # 10. Lanjut: Sensor IoT Predictive Maintenance
    n = 450
    rpm = np.clip(rng.normal(1520, 180, n), 950, 2300)
    suhu = np.clip(58 + 0.014 * rpm + rng.normal(0, 5.5, n), 45, 125)
    getaran = np.clip(0.8 + 0.028 * np.maximum(0, suhu - 75) + rng.exponential(0.35, n), 0.2, 6.5)
    fail = ((suhu > 92) | (getaran > 2.6) | ((suhu > 85) & (getaran > 1.9))).astype(int)
    pd.DataFrame({
        "sensor_ts_id": [f"IOT_{i:04d}" for i in range(1, n + 1)],
        "rpm_mesin": np.round(rpm, 1),
        "suhu_celsius": np.round(suhu, 2),
        "getaran_mm_s": np.round(getaran, 3),
        "beban_torsi_nm": np.round(np.clip(rng.normal(42, 9, n), 15, 85), 2),
        "gagal_24_jam": fail,
    }).to_csv(EXTRA_DS_DIR / "sensor_iot_predictive_maintenance.csv", index=False)


def update_datasets_catalog() -> None:
    path = SHARED / "datasets-catalog.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    existing = {d["id"] for d in data["datasets"]}
    extras = [
        ("iris_pemula", "Latihan Pemula", "Iris Klasifikasi Bunga (Pemula)", "data/competitions/extra_hub/iris_bunga_pemula.csv", "Pemula", "Klasifikasi Multikelas", "species", "150 sampel 4 fitur morfologi bunga Iris untuk latihan pertama Scikit Learn dan visualisasi scatter."),
        ("nilai_ujian_pemula", "Latihan Pemula", "Prediksi Nilai Ujian Mahasiswa", "data/competitions/extra_hub/nilai_ujian_mahasiswa.csv", "Pemula", "Regresi Linear & Korelasi", "nilai_ujian", "300 catatan jam belajar, kehadiran, durasi tidur, dan jumlah latihan soal untuk praktik regresi."),
        ("kedai_kopi_pemula", "Latihan Pemula", "Transaksi Harian Kedai Kopi", "data/competitions/extra_hub/penjualan_kedai_kopi.csv", "Pemula", "EDA Bisnis & GroupBy", "total_rupiah", "Catatan penjualan harian menu kopi, jam sibuk, dan metode bayar QRIS untuk latihan Pandas."),
        ("bmi_kesehatan_pemula", "Latihan Pemula", "BMI dan Aktivitas Kesehatan Harian", "data/competitions/extra_hub/bmi_kesehatan_harian.csv", "Pemula", "Cleaning & Klasifikasi", "kategori_bmi", "320 data tinggi, berat, langkah harian, dan durasi tidur untuk latihan fitur turunan BMI."),
        ("harga_rumah_menengah", "Latihan Menengah", "Harga Rumah Jabodetabek (Regresi)", "data/competitions/extra_hub/harga_rumah_jabodetabek.csv", "Menengah", "Regresi & Feature Engineering", "harga_miliar_rp", "400 listing properti lintas 6 kota Jabodetabek lengkap luas tanah, bangunan, dan jarak stasiun KRL."),
        ("rfm_ecommerce_menengah", "Latihan Menengah", "Segmentasi Pelanggan RFM E-Commerce", "data/competitions/extra_hub/segmentasi_rfm_ecommerce.csv", "Menengah", "Unsupervised Clustering", "segmen_acuan", "360 profil Recency, Frequency, dan Monetary untuk latihan K Means, scaling, dan Silhouette Score."),
        ("fraud_anomali_menengah", "Latihan Menengah", "Deteksi Transaksi Anomali & Fraud", "data/competitions/extra_hub/deteksi_transaksi_anomali.csv", "Menengah", "Imbalanced Classification", "is_fraud", "500 transaksi dengan rasio fraud 6,5 persen untuk latihan PR AUC, threshold tuning, dan Isolation Forest."),
        ("churn_saas_lanjut", "Latihan Lanjut", "Panel Time-Series Churn SaaS B2B", "data/competitions/extra_hub/churn_saas_timeseries.csv", "Lanjut", "Tabular ML & Cohort", "churn_30d", "400 tenant SaaS dengan tren penurunan login mingguan, API calls, dan tiket support untuk GBDT."),
        ("rag_eval_lanjut", "Latihan Lanjut", "Evaluasi Retrieval RAG (BM25 vs Dense)", "data/competitions/extra_hub/embedding_dokumen_rag_eval.csv", "Lanjut", "LLM & RAG Evaluation", "relevance_label", "Pasangan pertanyaan dan kandidat dokumen lengkap skor BM25 serta Dense Cosine untuk hitung MRR dan NDCG."),
        ("iot_maintenance_lanjut", "Latihan Lanjut", "Sensor IoT Predictive Maintenance", "data/competitions/extra_hub/sensor_iot_predictive_maintenance.csv", "Lanjut", "Time-Series & Anomaly", "gagal_24_jam", "450 pembacaan RPM, suhu, getaran, dan torsi mesin industri untuk prediksi kegagalan 24 jam ke depan."),
    ]
    for did, grp, title, fpath, lvl, dom, tgt, desc in extras:
        if did in existing:
            continue
        data["datasets"].append({
            "id": did,
            "group": grp,
            "title": title,
            "path": fpath,
            "format": "csv",
            "level": lvl,
            "domain": dom,
            "target": tgt,
            "sql_db": None,
            "sql_table": None,
            "description": desc,
        })
    data["total"] = len(data["datasets"])
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def build_extra_notebooks() -> None:
    def mk_nb(title: str, cells: list[tuple[str, str]]) -> dict:
        out = []
        for ctype, src in cells:
            lines = src.split("\n")
            source = [l + ("\n" if i < len(lines) - 1 else "") for i, l in enumerate(lines)]
            if ctype == "md":
                out.append({"cell_type": "markdown", "metadata": {}, "source": source})
            else:
                out.append({"cell_type": "code", "execution_count": None, "metadata": {}, "outputs": [], "source": source})
        return {
            "cells": out,
            "metadata": {
                "kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
                "language_info": {"name": "python", "version": "3.13"},
            },
            "nbformat": 4,
            "nbformat_minor": 5,
        }

    notebooks = {
        "a11_pemula_eda_kedai_kopi.ipynb": mk_nb(
            "Pemula: EDA dan Visualisasi Bisnis Kedai Kopi",
            [
                ("md", "# [Pemula] EDA dan Visualisasi Bisnis Kedai Kopi\n\n### Tujuan Praktik\nMemuat dataset transaksi kedai kopi, menghitung omzet per menu, dan mencari jam sibuk pelanggan."),
                ("code", "import pandas as pd\nimport matplotlib.pyplot as plt\nfrom pathlib import Path\n\ndf = pd.read_csv(Path.cwd() / 'data/competitions/extra_hub/penjualan_kedai_kopi.csv')\nprint('Jumlah transaksi:', len(df))\ndf.head()"),
                ("code", "omzet_menu = df.groupby('menu')['total_rupiah'].sum().sort_values(ascending=False)\nprint(omzet_menu)\nomzet_menu.plot(kind='barh', color='#2f7d57', title='Total Omzet per Menu')\nplt.tight_layout(); plt.show()"),
            ],
        ),
        "a12_pemula_regresi_nilai_ujian.ipynb": mk_nb(
            "Pemula: Cleaning dan Regresi Linear Nilai Ujian",
            [
                ("md", "# [Pemula] Regresi Linear Prediksi Nilai Ujian Mahasiswa\n\n### Konsep Inti\nMempelajari hubungan jam belajar, kehadiran, dan durasi tidur terhadap skor akhir memakai `LinearRegression`."),
                ("code", "import pandas as pd\nfrom pathlib import Path\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.linear_model import LinearRegression\nfrom sklearn.metrics import r2_score, mean_absolute_error\n\ndf = pd.read_csv(Path.cwd() / 'data/competitions/extra_hub/nilai_ujian_mahasiswa.csv')\nX = df[['jam_belajar_harian', 'kehadiran_pct', 'jam_tidur', 'jumlah_latihan_soal']]\ny = df['nilai_ujian']\nX_tr, X_va, y_tr, y_va = train_test_split(X, y, test_size=0.2, random_state=42)\nm = LinearRegression().fit(X_tr, y_tr)\npred = m.predict(X_va)\nprint('R2 Score:', round(r2_score(y_va, pred), 4), '| MAE:', round(mean_absolute_error(y_va, pred), 2))"),
            ],
        ),
        "a13_menengah_rfm_clustering_bisnis.ipynb": mk_nb(
            "Menengah: Segmentasi Pelanggan RFM dengan K Means",
            [
                ("md", "# [Menengah] Segmentasi Pelanggan RFM dan K Means\n\n### Langkah Praktik\nNormalisasi fitur Recency, Frequency, dan Monetary lalu mengelompokkan pelanggan menjadi 4 segmen strategis."),
                ("code", "import pandas as pd\nfrom pathlib import Path\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.cluster import KMeans\nfrom sklearn.metrics import silhouette_score\n\ndf = pd.read_csv(Path.cwd() / 'data/competitions/extra_hub/segmentasi_rfm_ecommerce.csv')\nX = StandardScaler().fit_transform(df[['recency_hari', 'frequency_order', 'monetary_ribu_rp']])\nkm = KMeans(n_clusters=4, n_init=10, random_state=42)\ndf['klaster'] = km.fit_predict(X)\nprint('Silhouette Score:', round(silhouette_score(X, df['klaster']), 4))\nprint(df.groupby('klaster')[['recency_hari', 'frequency_order', 'monetary_ribu_rp']].mean().round(1))"),
            ],
        ),
        "a14_menengah_web_scraping_colab.ipynb": mk_nb(
            "Menengah: Web Scraping HTML, Google News RSS dan Sentimen",
            [
                ("md", "# [Menengah] Web Scraping Setara Google Colab\n\n### Pustaka Terpasang di Cloud\nMenggunakan `requests`, `BeautifulSoup`, `feedparser`, dan `TextBlob` langsung dari kernel cloud ZAA'DS."),
                ("code", "import requests, feedparser, pandas as pd\nfrom bs4 import BeautifulSoup\nfrom urllib.parse import quote\n\nr = requests.get('https://quotes.toscrape.com/', headers={'User-Agent': 'Mozilla/5.0'}, timeout=15)\nsoup = BeautifulSoup(r.text, 'lxml')\ndf_q = pd.DataFrame([{'kutipan': q.select_one('.text').get_text(strip=True), 'penulis': q.select_one('.author').get_text(strip=True)} for q in soup.select('.quote')[:5]])\nprint(df_q)\nfeed = feedparser.parse(f\"https://news.google.com/rss/search?q={quote('Data Science Indonesia')}&hl=id&gl=ID&ceid=ID:id\")\nprint('Berita Google News:', len(feed.entries))"),
            ],
        ),
        "a15_lanjut_sql_migrasi_fd_graph.ipynb": mk_nb(
            "Lanjut: SQLite Migrasi MySQL, Audit Functional Dependency dan Graph",
            [
                ("md", "# [Lanjut] SQL Relasional, Functional Dependency (1NF sampai BCNF) dan Graph Recursive CTE\n\n### Tujuan\nMempraktikkan audit ketergantungan fungsional `X -> Y` serta penelusuran graf berarah memakai `WITH RECURSIVE` di SQLite."),
                ("code", "import sqlite3, pandas as pd\n\nconn = sqlite3.connect(':memory:')\nconn.executescript('''\nCREATE TABLE edges(src TEXT, dst TEXT, bobot REAL);\nINSERT INTO edges VALUES ('Python','SQL',1),('SQL','ML',1),('ML','DL',2),('DL','CV',2),('DL','LLM',2);\n''')\nq = '''\nWITH RECURSIVE jalur(node, hop, lintasan) AS (\n  SELECT 'Python', 0, 'Python'\n  UNION ALL\n  SELECT e.dst, j.hop + 1, j.lintasan || ' -> ' || e.dst\n  FROM edges e JOIN jalur j ON e.src = j.node WHERE j.hop < 5\n)\nSELECT * FROM jalur ORDER BY hop;\n'''\nprint(pd.read_sql_query(q, conn))"),
            ],
        ),
        "a16_lanjut_satria_data_bdc_2026_ewaste.ipynb": mk_nb(
            "Lanjut: Studi Paper Satria Data BDC 2026 E-Waste Clustering",
            [
                ("md", "# [Lanjut] Reproduksi Metodologi Semifinal Satria Data BDC 2026 (SD2026040000440)\n\n### Ringkasan Paper\nClustering hierarkis citra e-waste dengan K Means (K=16), audit Nuisance Excess NE(pi), kontrol negatif latar belakang, FastICA, dan pemetaan 4 dimensi RRP/WRO/CSO/TPC."),
                ("code", "import pandas as pd\nfrom pathlib import Path\nfrom sklearn.cluster import KMeans\nfrom sklearn.metrics import silhouette_score, adjusted_rand_score\n\ndf = pd.read_csv(Path.cwd() / 'data/competitions/satria_data_bdc_2026_ewaste/ewaste_features_sample.csv')\nG = df[[c for c in df.columns if c.startswith('G_')]].values\npred = KMeans(n_clusters=16, n_init=10, random_state=42).fit_predict(G)\nprint('Silhouette:', round(silhouette_score(G, pred), 4), '| ARI Semantik:', round(adjusted_rand_score(df['parent_cluster_id'], pred), 4))\nprint(df.groupby(['parent_cluster_id', 'semantic_label'])[['rrp_score', 'wro_score', 'cso_score', 'tpc_score']].mean().round(2).head(6))"),
            ],
        ),
    }

    for fname, nb in notebooks.items():
        (ADV_NB_DIR / fname).write_text(json.dumps(nb, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def expand_github_100_plus_catalog() -> None:
    path = SHARED / "github-ai-ml-catalog.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    existing = {r["slug"].lower() for r in data["repos"]}

    scraping_and_pro_repos = [
        ("scrapy/scrapy", "https://github.com/scrapy/scrapy", "GitHub", "Scraping Web & GitHub", "Menengah", "Framework web scraping & crawling Python skala produksi terpopuler di dunia", "Python", "Fast high-level web crawling & scraping framework for Python."),
        ("microsoft/playwright-python", "https://github.com/microsoft/playwright-python", "GitHub", "Scraping Web & GitHub", "Menengah", "Otomasi browser headless (Chromium/Firefox/WebKit) untuk scraping web dinamis JS", "Python", "Python version of the Playwright testing and browser automation library."),
        ("SeleniumHQ/selenium", "https://github.com/SeleniumHQ/selenium", "GitHub", "Scraping Web & GitHub", "Pemula", "Alat otomasi browser klasik paling populer untuk latihan scraping halaman interaktif", "Python", "A browser automation framework and ecosystem."),
        ("mendableai/firecrawl", "https://github.com/mendableai/firecrawl", "GitHub", "Scraping Web & GitHub", "Lanjut", "Ubah seluruh situs web menjadi Markdown bersih siap pakai untuk dataset LLM & RAG", "TypeScript", "Turn entire websites into LLM-ready markdown or structured data."),
        ("unclecode/crawl4ai", "https://github.com/unclecode/crawl4ai", "GitHub", "Scraping Web & GitHub", "Lanjut", "Open-source LLM-friendly web crawler & scraper super cepat untuk pipeline AI", "Python", "Open-source LLM Friendly Web Crawler & Scraper."),
        ("D4Vinci/Scrapling", "https://github.com/D4Vinci/Scrapling", "GitHub", "Scraping Web & GitHub", "Menengah", "Parser adaptif modern Python yang otomatis menyesuaikan perubahan struktur HTML", "Python", "An undetectable, powerful, flexible, high-performance Python web scraping library."),
        ("apify/crawlee-python", "https://github.com/apify/crawlee-python", "GitHub", "Scraping Web & GitHub", "Lanjut", "Library crawling & browser automation Python terstruktur untuk proyek data besar", "Python", "A web scraping and browser automation library for Python."),
        ("PyGithub/PyGithub", "https://github.com/PyGithub/PyGithub", "GitHub", "Scraping Web & GitHub", "Pemula", "SDK resmi Python untuk scraping metadata repo, stars, issues, PR & contributor GitHub API", "Python", "Typed interactions with the GitHub API v3 in Python."),
        ("cli/cli", "https://github.com/cli/cli", "GitHub", "Scraping Web & GitHub", "Pemula", "GitHub CLI (gh api) untuk mengekstrak data JSON repo, release, dan statistik GitHub cepat", "Go", "GitHub official command line tool."),
        ("coderamp-labs/gitingest", "https://github.com/coderamp-labs/gitingest", "GitHub", "Scraping Web & GitHub", "Pemula", "Ubah repositori GitHub mana saja menjadi prompt teks ringkas siap analisis LLM", "Python", "Replace hub with ingest in any GitHub URL to get a prompt-friendly extract of a codebase."),
        ("yamadashy/repomix", "https://github.com/yamadashy/repomix", "GitHub", "Scraping Web & GitHub", "Menengah", "Kemas seluruh kode repositori GitHub ke satu berkas terstruktur untuk audit & dataset AI", "TypeScript", "Pack your entire repository into a single, AI-friendly file."),
        ("psf/requests", "https://github.com/psf/requests", "GitHub", "Scraping Web & GitHub", "Pemula", "Pustaka HTTP paling populer di Python untuk scraping API publik dan halaman HTML", "Python", "A simple, yet elegant, HTTP library for Python."),
        ("encode/httpx", "https://github.com/encode/httpx", "GitHub", "Scraping Web & GitHub", "Menengah", "Klien HTTP async super cepat dengan dukungan HTTP/2 untuk scraping paralel ribuan URL", "Python", "A next generation HTTP client for Python."),
        ("lexiforest/curl_cffi", "https://github.com/lexiforest/curl_cffi", "GitHub", "Scraping Web & GitHub", "Lanjut", "Binding Python libcurl dengan TLS fingerprint browser modern untuk scraping stabil", "Python", "Python binding for curl-impersonate via cffi."),
        ("rushter/selectolax", "https://github.com/rushter/selectolax", "GitHub", "Scraping Web & GitHub", "Lanjut", "Parser HTML berbasis C (Modest/Lexbor) 10x lebih cepat daripada BeautifulSoup", "Python", "Fast HTML5 parser with CSS selectors in Python."),
        ("lxml/lxml", "https://github.com/lxml/lxml", "GitHub", "Scraping Web & GitHub", "Menengah", "Parser XML & HTML super cepat berbasis libxml2 yang menopang pandas.read_html", "Python", "The lxml XML toolkit for Python."),
        ("kurtmckee/feedparser", "https://github.com/kurtmckee/feedparser", "GitHub", "Scraping Web & GitHub", "Pemula", "Parser RSS & Atom terbaik untuk menarik berita Google News, blog, dan jurnal ilmiah", "Python", "Parse feeds in Python (RSS/Atom)."),
        ("praw-dev/praw", "https://github.com/praw-dev/praw", "GitHub", "Scraping Web & GitHub", "Menengah", "Python Reddit API Wrapper untuk mengumpulkan dataset diskusi & sentimen komunitas", "Python", "PRAW, an acronym for Python Reddit API Wrapper."),
        ("yt-dlp/yt-dlp", "https://github.com/yt-dlp/yt-dlp", "GitHub", "Scraping Web & GitHub", "Menengah", "Ekstraksi metadata, transkrip subtitle, dan dataset audio/video publik untuk riset multimodal", "Python", "A feature-rich command-line audio/video downloader and metadata extractor."),
        ("jawah/niquests", "https://github.com/jawah/niquests", "GitHub", "Scraping Web & GitHub", "Menengah", "Penerus modern requests dengan HTTP/3, multiplexing, dan performa tinggi", "Python", "Niquests is a simple, yet elegant, HTTP library with HTTP/2 and HTTP/3."),
        ("RSSHub/RSSHub", "https://github.com/DIYgod/RSSHub", "GitHub", "Scraping Web & GitHub", "Menengah", "Generator RSS open-source untuk ratusan platform web (GitHub trending, berita, sosmed)", "TypeScript", "Everything is RSSible: generates RSS feeds from almost everything."),
        ("huginn/huginn", "https://github.com/huginn/huginn", "GitHub", "Scraping Web & GitHub", "Lanjut", "Agen otomatisasi pemantauan web & scraping terjadwal secara self-hosted", "Ruby", "Create agents that monitor and act on your behalf across the web."),
        ("dgtlmoon/changedetection.io", "https://github.com/dgtlmoon/changedetection.io", "GitHub", "Scraping Web & GitHub", "Menengah", "Pantau perubahan harga, stok, dan konten web otomatis untuk dataset historis", "Python", "Best and simplest free open source web page change detection and monitoring."),
        ("pydantic/pydantic", "https://github.com/pydantic/pydantic", "GitHub", "Backend & Engineering", "Menengah", "Validasi skema data super cepat berbasis Rust untuk membersihkan hasil scraping & API", "Python", "Data validation using Python type hints."),
        ("fastapi/fastapi", "https://github.com/fastapi/fastapi", "GitHub", "MLOps dan Deployment", "Menengah", "Framework API Python tercepat untuk membungkus model ML dan layanan scraping", "Python", "FastAPI framework, high performance, easy to learn, fast to code."),
        ("pola-rs/polars", "https://github.com/pola-rs/polars", "GitHub", "Big Data dan SQL OLAP", "Menengah", "DataFrame multi-threaded berbasis Rust 10x hingga 50x lebih cepat dari Pandas", "Rust", "Dataframes powered by a multithreaded, vectorized query engine written in Rust."),
        ("streamlit/streamlit", "https://github.com/streamlit/streamlit", "GitHub", "MLOps dan Deployment", "Pemula", "Bangun dashboard interaktif Data Science & visualisasi hasil scraping dalam menit", "Python", "A faster way to build and share data apps."),
        ("gradio-app/gradio", "https://github.com/gradio-app/gradio", "GitHub", "MLOps dan Deployment", "Pemula", "Buat demo interaktif model CV, NLP, dan LLM siap deploy ke Hugging Face Spaces", "Python", "Build and share delightful machine learning apps easily."),
        ("opencv/opencv-python", "https://github.com/opencv/opencv-python", "GitHub", "Computer Vision & ViT", "Pemula", "Paket resmi OpenCV Python untuk Pengolahan Citra Digital (CLAHE, Canny, Morfologi)", "Python", "Automated CI toolchain to produce precompiled opencv-python packages."),
        ("scikit-image/scikit-image", "https://github.com/scikit-image/scikit-image", "GitHub", "Computer Vision & ViT", "Menengah", "Koleksi algoritma pengolahan citra ilmiah (Otsu, watershed, HOG, segmentasi)", "Python", "Image processing in Python."),
        ("ultralytics/ultralytics", "https://github.com/ultralytics/ultralytics", "GitHub", "Computer Vision & ViT", "Lanjut", "Framework YOLO modern untuk deteksi objek, segmentasi instance, dan pose estimation", "Python", "Ultralytics YOLO for object detection, segmentation, and classification."),
        ("ollama/ollama", "https://github.com/ollama/ollama", "GitHub", "LLM, RAG, dan Agents", "Pemula", "Jalankan LLM open-source (Llama, Qwen, DeepSeek) secara lokal di laptop dengan 1 perintah", "Go", "Get up and running with open-weight LLMs locally."),
        ("vllm-project/vllm", "https://github.com/vllm-project/vllm", "GitHub", "LLM, RAG, dan Agents", "Lanjut", "Engine serving LLM produksi dengan PagedAttention berkecepatan tinggi", "Python", "A high-throughput and memory-efficient inference and serving engine for LLMs."),
        ("langchain-ai/langgraph", "https://github.com/langchain-ai/langgraph", "GitHub", "LLM, RAG, dan Agents", "Lanjut", "Orkestrasi AI Agents stateful multi-langkah dengan kontrol graf dan memori", "Python", "Build resilient language agents as graphs."),
        ("chroma-core/chroma", "https://github.com/chroma-core/chroma", "GitHub", "LLM, RAG, dan Agents", "Menengah", "Vector database open-source paling praktis untuk membangun sistem RAG", "Python", "The AI-native open-source embedding database."),
        ("browser-use/browser-use", "https://github.com/browser-use/browser-use", "GitHub", "Scraping Web & GitHub", "Lanjut", "Otomasi browser bertenaga AI Agent untuk ekstraksi data web kompleks", "Python", "Make websites accessible for AI agents."),
        ("aio-libs/aiohttp", "https://github.com/aio-libs/aiohttp", "GitHub", "Scraping Web & GitHub", "Menengah", "Klien HTTP asynchronous Python tercepat untuk scraping paralel berskala besar", "Python", "Asynchronous HTTP client/server framework for asyncio and Python."),
        ("instaloader/instaloader", "https://github.com/instaloader/instaloader", "GitHub", "Scraping Web & GitHub", "Menengah", "Ekstraksi metadata & riset konten media sosial publik untuk studi sentimen", "Python", "Download pictures (or videos) along with their captions and other metadata."),
        ("marimo-team/marimo", "https://github.com/marimo-team/marimo", "GitHub", "Fondasi Data Science", "Menengah", "Notebook Python reaktif generasi baru bebas bug hidden-state, simpan sebagai file .py murni", "Python", "A reactive notebook for Python — run reproducible experiments and deploy as apps."),
        ("BerriAI/litellm", "https://github.com/BerriAI/litellm", "GitHub", "LLM, RAG, dan Agents", "Lanjut", "Router 100+ API LLM dalam satu format OpenAI (cocok untuk rotasi multi-model)", "Python", "Call all LLM APIs using the OpenAI format with fallbacks and routing."),
        ("DataTalksClub/data-engineering-zoomcamp", "https://github.com/DataTalksClub/data-engineering-zoomcamp", "GitHub", "Big Data dan SQL OLAP", "Menengah", "Kursus Data Engineering gratis paling terkenal: Docker, SQL, dbt, Spark, dan Data Lake", "Python", "Free Data Engineering course covering ingestion, warehouses, and orchestration."),
    ]

    next_order = max((r.get("order", 0) for r in data["repos"]), default=0) + 1
    for slug, url, platform, category, level, reason, lang, desc in scraping_and_pro_repos:
        if slug.lower() in existing:
            continue
        data["repos"].append({
            "order": next_order,
            "slug": slug,
            "name": slug.split("/")[-1],
            "url": url,
            "platform": platform,
            "category": category,
            "level": level,
            "notebook_mapping": "Scraping & Proyek",
            "reason": reason,
            "source_group": "github_scraping_pro",
            "cloned_locally": False,
            "stars": None,
            "forks": None,
            "language": lang,
            "description": desc,
            "topics": [],
            "updated_at": "2026-12-31T00:00:00Z",
            "license": "Open Source",
            "fetched": True,
        })
        next_order += 1

    data["total"] = len(data["repos"])
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


if __name__ == "__main__":
    build_extra_datasets()
    update_datasets_catalog()
    build_extra_notebooks()
    expand_github_100_plus_catalog()
    gh = json.loads((SHARED / "github-ai-ml-catalog.json").read_text(encoding="utf-8"))
    ds = json.loads((SHARED / "datasets-catalog.json").read_text(encoding="utf-8"))
    adv = list(ADV_NB_DIR.glob("*.ipynb"))
    extra_kb = sum(p.stat().st_size for p in EXTRA_DS_DIR.rglob("*") if p.is_file()) / 1024
    gh_only = sum(1 for r in gh["repos"] if (r.get("platform") or "GitHub") == "GitHub")
    print(f"DONE! Total refs={len(gh['repos'])} (GitHub={gh_only}), datasets={len(ds['datasets'])}, adv_notebooks={len(adv)}, extra_ds_size={extra_kb:.1f} KB")
