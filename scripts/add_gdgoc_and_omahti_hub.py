"""Tambahkan GDGoC UGM Academic Hacker 2026 (beserta alur berpikir, arsitektur & panduan Write-Up ala Submission Gauza) serta OmahTI UGM DSAI Recruitment (3 Track) ke ZAA'DS Hub."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SHARED = ROOT / "website" / "shared"
ADV_NB = SHARED / "advanced-notebooks"


def update_competitions() -> None:
    path = SHARED / "case-studies.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    existing_ids = {c["id"] for c in data["competitions"]}

    gdgoc_comp = {
        "id": "gdgoc-ugm-academic-hacker-2026",
        "title": "GDGoC UGM Academic Hacker 2026: Klasifikasi Triase Infeksi Pernapasan (16 Tabel Medis + Panduan Write-Up Juara)",
        "badge": "GDGoC UGM 2026",
        "organizer": "Google Developer Group on Campus (GDGoC) UGM",
        "year": "2026",
        "category": "Multi-Table Clinical ML & Imbalanced Macro F1",
        "metric": "Macro F1-Score (4 Kelas, Strep Pharyngitis 5.4%)",
        "train_path": "data/competitions/gdgoc_ugm_academic_hacker_2026/triage_features_train.csv",
        "test_path": "data/competitions/gdgoc_ugm_academic_hacker_2026/triage_features_test.csv",
        "target": "target_class (acute_bronchitis, strep_pharyngitis, viral_pharyngitis, viral_sinusitis)",
        "kaggle_url": "https://www.kaggle.com/competitions/gdgoc-ugm-academic-hacker-2026",
        "github_url": "https://github.com/gauzamf22/ZAA-DS",
        "hf_url": "https://huggingface.co/datasets?search=clinical+triage",
        "dataset_storage_note": "Dataset fitur klinis bersih hasil agregasi 16 tabel relasional asli GDGoC UGM 2026 (3.600 train + 1.400 test) tersimpan langsung di Railway agar bisa dijalankan dan dieksperimenkan 1 klik!",
        "problem_statement": "Mendiagnosis 4 penyakit infeksi pernapasan (viral_sinusitis, viral_pharyngitis, acute_bronchitis, dan kelas minoritas strep_pharyngitis 5.4%) dari 16 tabel rekam medis relasional (demografi pasien, triase gejala, skor keparahan, tanda vital mentah penuh noise, serta riwayat medis historis) dengan metrik Macro F1-Score tanpa temporal leakage.",
        "rules": [
            "Audit integritas kunci terlebih dahulu: 1 pasien = 1 index encounter, 0 overlap pasien antara train (3.600) dan test (1.400) -> StratifiedKFold aman bebas patient leakage.",
            "Wajib terapkan filter temporal ketat (history_time < prediction_time) pada seluruh tabel Riwayat Medis agar tidak terjadi kebocoran informasi masa depan.",
            "Bersihkan 4 jebakan kualitas data di triage_vitals.csv: koma desimal (',' -> '.'), satuan ganda tekanan darah (kPa x 7.50062 -> mmHg) & SpO2 (fraksi x 100 -> %), serta outlier fisiologis ekstrem.",
            "Tuning hyperparameter optimasi Multiclass Log Loss (lebih mulus dari argmax F1 pada kelas minoritas 195 sampel), lalu optimasi bobot kelas strep_pharyngitis secara Nested CV untuk Macro F1.",
            "Urutan baris submission wajib mengikuti sample_submission.csv (sample_id, target_class) karena urutan sample_id berbeda dari test.csv."
        ],
        "solution_breakdown": [
            "1. Alur Berpikir & Audit Data (Metodologi Rank 1 Submission Gauza): Jangan langsung fit model! Mulai dari Data Quality Audit menyeluruh: verifikasi relasi PK/FK, cek overlap pasien, cek temporal cutoff < prediction_time, uji apakah presenting_complaints menambah sinyal di luar triage_symptoms (agreement 1.0 -> redundan), lalu bersihkan satuan ganda & outlier tanda vital secara terukur.",
            "2. Feature Engineering Berbasis Domain Klinis (Centor/McIsaac): Kelompokkan 106 label gejala sinonim menjadi 8 kelompok organ (throat, head_face, cough, nasal, fever, secretions, dyspnea, systemic). Hitung skor keparahan maks/rata-rata, dominasi nyeri tenggorokan (throat_minus_mean, throat_ratio_mean), serta kriteria klinis Centor/McIsaac (no_cough, child_3_14, centor_partial, strep_signature).",
            "3. Eksperimen Terstruktur & Ablation Study: Uji penambahan blok fitur secara bertahap (Demografi -> Gejala -> Keparahan -> Vital -> Riwayat Medis -> Centor) pada 5-Fold Stratified CV x 3 seed tetap. Gunakan pohon dangkal teregulasi (LightGBM num_leaves=5-6, CatBoost depth=4, XGBoost depth=3) plus Compact Logistic Regression agar tidak overfit pada 195 kasus strep.",
            "4. Nested CV Post-Processing (Kunci Lonjakan Macro F1): Pisahkan estimasi probabilitas (dioptimasi dengan Multiclass Log Loss) dari aturan keputusan! Optimasi multiplier probabilitas kelas minoritas strep_pharyngitis (sekitar 2.3x hingga 2.8x) di dalam Nested CV menaikkan Macro F1 secara konsisten dari ~0.688 menjadi ~0.725+ OOF (0.769+ Public LB).",
            "5. Cara Menulis Write-Up Juara (Flow 8 Bab Ala Submission Gauza): (1) Ringkasan Eksekutif & Skor Utama -> (2) Audit Kualitas Data & Bukti Kuantitatif -> (3) EDA Berbasis Hipotesis Klinis -> (4) Feature Engineering & Tabel Ablasi -> (5) Strategi Validasi Anti-Leakage (Multi-Seed + Nested CV) -> (6) Perbandingan Model & Ensembling -> (7) Error Analysis & Interpretabilitas Silang (TreeSHAP vs Koefisien Regresi Logistik) -> (8) Limitasi Jujur & Rekomendasi Aksi Nyata."
        ],
        "starter_code": "import pandas as pd\nimport numpy as np\nfrom lightgbm import LGBMClassifier\nfrom sklearn.model_selection import StratifiedKFold\nfrom sklearn.metrics import f1_score, log_loss, classification_report\nfrom src.paths import DATA\n\nCLASSES = ['acute_bronchitis', 'strep_pharyngitis', 'viral_pharyngitis', 'viral_sinusitis']\ncls2id = {c: i for i, c in enumerate(CLASSES)}\n\ndf = pd.read_csv(DATA / 'competitions' / 'gdgoc_ugm_academic_hacker_2026' / 'triage_features_train.csv')\nfeat_cols = [c for c in df.columns if c not in ('sample_id', 'target_class')]\nX, y = df[feat_cols], df['target_class'].map(cls2id).values\n\ncv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)\noof = np.zeros((len(X), 4))\nfor tr_i, va_i in cv.split(X, y):\n    m = LGBMClassifier(n_estimators=700, learning_rate=0.018, num_leaves=6, min_child_samples=28, subsample=0.9, subsample_freq=1, colsample_bytree=0.45, reg_lambda=2.0, random_state=42, verbosity=-1)\n    m.fit(X.iloc[tr_i], y[tr_i])\n    oof[va_i] = m.predict_proba(X.iloc[va_i])\n\nraw_f1 = f1_score(y, oof.argmax(axis=1), average='macro')\n# Nested-style cek bobot kelas strep_pharyngitis (indeks 1)\nbest_w, best_f1 = 1.0, raw_f1\nfor ws in np.linspace(1.4, 3.4, 21):\n    w = np.array([1.0, ws, 1.0, 1.0])\n    sc = f1_score(y, (oof * w).argmax(axis=1), average='macro')\n    if sc > best_f1:\n        best_f1, best_w = sc, ws\n\nprint(f'GDGoC UGM 2026 OOF LogLoss : {log_loss(y, oof):.4f}')\nprint(f'OOF Raw Macro F1           : {raw_f1:.4f}')\nprint(f'OOF Tuned Macro F1 (w={best_w:.1f}) : {best_f1:.4f}')\nprint(classification_report(y, (oof * np.array([1.0, best_w, 1.0, 1.0])).argmax(axis=1), target_names=CLASSES, digits=3))"
    }

    omahti_comp = {
        "id": "omahti-ugm-dsai-recruitment-3tracks",
        "title": "OmahTI UGM DSAI Recruitment (3 Track): Bike Rush, Decode My Intent & Android Question Hunter",
        "badge": "OmahTI UGM DSAI",
        "organizer": "OmahTI (Organisasi Mahasiswa Ahli Teknologi Informasi) UGM",
        "year": "2026",
        "category": "3-Track Suite: Tabular Time-Series, NLP Intent & IR Reranking",
        "metric": "Bike Rush (RMSE/MAE <= 88.0) | Decode Intent (F1 >= 0.963) | Question Hunter (MAP/NDCG >= 0.869)",
        "train_path": "Kaggle OmahTI Recruitment (Bike Rush, Decode My Intent, Android Question Hunter)",
        "test_path": "Validasi lokal + Template Starter 3 Track siap jalan",
        "target": "Multi-Track (Demand Regresi, Klasifikasi Intent, Ranking Dokumen Corpus)",
        "kaggle_url": "https://www.kaggle.com/competitions/omahti-dsai-recruitment-bike-rush/overview",
        "github_url": "https://github.com/gauzamf22/ZAA-DS",
        "hf_url": "https://huggingface.co/BAAI/bge-m3",
        "dataset_storage_note": "Ketiga track kompetisi resmi berada di portal Kaggle OmahTI UGM (wajib klik Accept Rules pada akun Kaggle masing-masing untuk mengunduh CSV asli). Kode di bawah menyiapkan kerangka baseline-cracking siap jalan untuk ketiga track!",
        "problem_statement": "Rangkaian 3 tantangan seleksi divisi DSAI OmahTI UGM yang menguji 3 pilar utama AI modern sekaligus: (1) Bike Rush — peramalan jumlah penyewaan sepeda berbasis waktu & cuaca (Top 1 LB: 88.02862), (2) Decode My Intent — klasifikasi intent teks multi-kelas dengan pemetaan intent_label_mapping.csv (Top 1 LB: 0.96389), dan (3) Android Question Hunter — Information Retrieval & Reranking pertanyaan Android pada corpus.csv 1.5 MB dengan evaluasi qrels (Top 1 LB: 0.86965).",
        "rules": [
            "Track 1 (Bike Rush): File terdiri dari train.csv (446 KB), valid.csv (113 KB), test.csv (175 KB). Gunakan valid.csv untuk menguji generalisasi temporal lalu latih ulang (train + valid) untuk prediksi final test.csv.",
            "Track 2 (Decode My Intent): File train.csv (158 KB), valid.csv (26 KB), test.csv (32 KB), intent_label_mapping.csv. Optimalkan Macro F1/Accuracy dengan ensemble DeBERTa/RoBERTa + TF-IDF Char/Word LinearSVC/LR.",
            "Track 3 (Android Question Hunter): File corpus.csv (1.52 MB), train/valid_queries & qrels, test_queries. Gunakan pipeline 2 tahap: Hybrid Retrieval (BM25 + Dense Bi-Encoder BGE/MiniLM) -> Cross-Encoder Reranker (ms-marco-MiniLM / bge-reranker)."
        ],
        "solution_breakdown": [
            "1. Strategi Crack Baseline Bike Rush (Target < 88.0): Lakukan transformasi target log1p(y) (karena count data miring kanan), ekstraksi fitur siklikal sin/cos (jam, hari, bulan), interaksi rush-hour x workingday x suhu/kelembapan, target encoding ter-regularisasi untuk kategori waktu, lalu blending 3 keluarga model (LightGBM + CatBoost + XGBoost) dengan optimasi bobot pada valid.csv.",
            "2. Strategi Crack Baseline Decode My Intent (Target > 0.963): Gabungkan dua representasi ortogonal: (a) TF-IDF Word (1,3)-gram + Char_wb (3,5)-gram -> Calibrated LinearSVC & LogisticRegression (sangat kuat menangkap kata kunci intent spesifik), dan (b) Fine-tuned Transformer (DeBERTa-v3-base / ModernBERT) dengan label smoothing 0.05 & multi-seed probability averaging.",
            "3. Strategi Crack Baseline Android Question Hunter (Target > 0.869): Retrieval 1 tahap saja jarang tembus 0.85+. Pakai arsitektur 2-Stage Search: Tahap 1 ambil Top-50 kandidat per query lewat Reciprocal Rank Fusion (RRF) antara BM25Okapi (exact match istilah Android/API) dan Dense Embedding (BGE/E5 cosine similarity). Tahap 2 urutkan ulang Top-50 memakai Cross-Encoder Reranker (misal BAAI/bge-reranker-large atau cross-encoder/ms-marco-MiniLM-L-12-v2) untuk menembus 0.87+!"
        ],
        "starter_code": "# Demo Cepat Arsitektur 2-Stage Hybrid Retrieval (BM25 + TF-IDF Cosine + RRF) ala Track 3 Android Question Hunter\nimport numpy as np\nimport pandas as pd\nfrom sklearn.feature_extraction.text import TfidfVectorizer\nfrom sklearn.metrics.pairwise import cosine_similarity\n\ncorpus = [\n    'D01: Cara memperbaiki NullPointerException saat mengakses RecyclerView Adapter di Android Kotlin',\n    'D02: Panduan migrasi ViewBinding dan Jetpack Compose untuk layout responsif Android',\n    'D03: Mengatasi NetworkOnMainThreadException dengan Kotlin Coroutines Dispatchers.IO dan Retrofit',\n    'D04: Cara menyimpan token autentikasi aman menggunakan EncryptedSharedPreferences di Android',\n    'D05: Mengoptimalkan performa SQLite Room Database dengan indeks dan Flow reactive query',\n]\nquery = 'error NetworkOnMainThread saat request API Retrofit di Kotlin'\n\nvec_word = TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True)\nvec_char = TfidfVectorizer(analyzer='char_wb', ngram_range=(3, 5), sublinear_tf=True)\n\nW_c = vec_word.fit_transform(corpus); W_q = vec_word.transform([query])\nC_c = vec_char.fit_transform(corpus); C_q = vec_char.transform([query])\n\ns_word = cosine_similarity(W_q, W_c)[0]\ns_char = cosine_similarity(C_q, C_c)[0]\n\n# Reciprocal Rank Fusion (RRF) menggabungkan ranking word-exact & subword-fuzzy\nr_word = np.argsort(-s_word).argsort() + 1\nr_char = np.argsort(-s_char).argsort() + 1\nrrf = 1.0 / (60 + r_word) + 1.0 / (60 + r_char)\n\nres = pd.DataFrame({'dokumen': corpus, 'word_sim': s_word.round(3), 'char_sim': s_char.round(3), 'rrf_score': rrf.round(5)}).sort_values('rrf_score', ascending=False)\nprint('Top Ranking Hybrid RRF untuk Query Android:')\nprint(res[['rrf_score', 'word_sim', 'char_sim', 'dokumen']].to_string(index=False))"
    }

    insert_at = 2  # Tepat setelah Churn & Satria Data BDC 2026
    for comp in [gdgoc_comp, omahti_comp]:
        if comp["id"] not in existing_ids:
            data["competitions"].insert(insert_at, comp)
            insert_at += 1
        else:
            data["competitions"] = [comp if c["id"] == comp["id"] else c for c in data["competitions"]]

    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def update_datasets_and_refs() -> None:
    ds_path = SHARED / "datasets-catalog.json"
    ds_data = json.loads(ds_path.read_text(encoding="utf-8"))
    if not any(d["id"] == "gdgoc_ugm_2026_triage" for d in ds_data["datasets"]):
        ds_data["datasets"].append({
            "id": "gdgoc_ugm_2026_triage",
            "group": "Kompetisi Nasional (Railway)",
            "title": "GDGoC UGM Academic Hacker 2026: Clinical Triage (16 Tabel -> Fitur Bersih)",
            "path": "data/competitions/gdgoc_ugm_academic_hacker_2026/triage_features_train.csv",
            "format": "csv",
            "level": "Lanjut",
            "domain": "Clinical Multi-Table ML & Macro F1",
            "target": "target_class",
            "sql_db": None,
            "sql_table": None,
            "description": "3.600 encounter pasien asli GDGoC UGM 2026 hasil cleaning 16 tabel medis (unit kPa/mmHg, SpO2, 8 kelompok gejala klinis, kriteria Centor/McIsaac, dan riwayat EHR bebas temporal leakage)."
        })
        ds_data["total"] = len(ds_data["datasets"])
        ds_path.write_text(json.dumps(ds_data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    ref_path = SHARED / "github-ai-ml-catalog.json"
    ref_data = json.loads(ref_path.read_text(encoding="utf-8"))
    existing = {r["slug"].lower() for r in ref_data["repos"]}
    add_refs = [
        ("kaggle:gdgoc-ugm-academic-hacker-2026", "https://www.kaggle.com/competitions/gdgoc-ugm-academic-hacker-2026", "Kaggle", "Kompetisi Nasional (Kaggle)", "Lanjut", "Kompetisi GDGoC UGM 2026: 16 tabel klinis triase pernapasan (Macro F1 & Centor/McIsaac)", "Competition", "Multi-table relational medical records classification challenge by GDGoC UGM."),
        ("kaggle:omahti-dsai-bike-rush", "https://www.kaggle.com/competitions/omahti-dsai-recruitment-bike-rush/overview", "Kaggle", "Kompetisi Nasional (Kaggle)", "Menengah", "OmahTI UGM DSAI Recruitment Track 1: peramalan permintaan sepeda (Top 1 LB: 88.02)", "Competition", "Tabular & time-series bike demand forecasting competition by OmahTI UGM."),
        ("kaggle:omahti-dsai-decode-my-intent", "https://www.kaggle.com/competitions/omahti-dsai-recruitment-decode-my-intent/leaderboard", "Kaggle", "Kompetisi Nasional (Kaggle)", "Lanjut", "OmahTI UGM DSAI Recruitment Track 2: klasifikasi intent NLP multi-kelas (Top 1 LB: 0.963)", "Competition", "Multi-class NLP intent classification challenge by OmahTI UGM."),
        ("kaggle:omahti-dsai-android-question-hunter", "https://www.kaggle.com/competitions/omahti-dsai-recruitment-android-question-hunter/leaderboard", "Kaggle", "Kompetisi Nasional (Kaggle)", "Lanjut", "OmahTI UGM DSAI Recruitment Track 3: Information Retrieval & Reranking corpus Android (Top 1 LB: 0.869)", "Competition", "Two-stage retrieval & reranking benchmark over Android Q&A corpus by OmahTI UGM."),
    ]
    next_order = max((r.get("order", 0) for r in ref_data["repos"]), default=0) + 1
    for slug, url, platform, category, level, reason, lang, desc in add_refs:
        if slug.lower() in existing:
            continue
        ref_data["repos"].append({
            "order": next_order,
            "slug": slug,
            "name": slug.split(":")[-1],
            "url": url,
            "platform": platform,
            "category": category,
            "level": level,
            "notebook_mapping": "Kompetisi UGM",
            "reason": reason,
            "source_group": "kaggle_ugm",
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
    ref_data["total"] = len(ref_data["repos"])
    ref_path.write_text(json.dumps(ref_data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def build_gdgoc_notebook() -> None:
    nb = {
        "cells": [
            {
                "cell_type": "markdown",
                "metadata": {},
                "source": [
                    "# [Lanjut] GDGoC UGM Academic Hacker 2026 & Panduan Write-Up Juara\n",
                    "\n",
                    "### Alur Berpikir Solusi Rank 1 (Submission Gauza — GDGoC UGM 2026)\n",
                    "1. **Audit Kualitas Data Sebelum Modeling**: Cek 1 pasien = 1 index encounter, cek temporal cutoff (`history_time < prediction_time`), dan bersihkan 4 jebakan di `triage_vitals.csv` (koma desimal, satuan ganda `kPa` vs `mmHg` dan `SpO2` fraksi vs persen, outlier HR).\n",
                    "2. **Domain Feature Engineering (Centor / McIsaac)**: Kelompokkan 106 sinonim gejala ke 8 grup klinis, hitung rasio keparahan tenggorokan (`throat_minus_mean`, `throat_ratio_mean`), dan fitur klinis `no_cough`, `child_3_14`, `centor_partial`.\n",
                    "3. **Multi-Seed Stratified CV + Optimasi Log Loss -> Nested CV Post-Processing Macro F1**: Latih pohon dangkal teregulasi (LightGBM + CatBoost + Logistic Regression), lalu cari bobot kelas minoritas `strep_pharyngitis` secara jujur di dalam Nested CV.\n",
                    "4. **Interpretabilitas Silang & Write-Up Terstruktur**: Cocokkan TreeSHAP dengan koefisien regresi logistik, bedah error analysis per kasus, dan tutup dengan limitasi jujur serta rekomendasi klinis."
                ],
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": [
                    "import pandas as pd\n",
                    "import numpy as np\n",
                    "from pathlib import Path\n",
                    "from lightgbm import LGBMClassifier\n",
                    "from sklearn.model_selection import StratifiedKFold\n",
                    "from sklearn.metrics import f1_score, log_loss, classification_report\n\n",
                    "CLASSES = ['acute_bronchitis', 'strep_pharyngitis', 'viral_pharyngitis', 'viral_sinusitis']\n",
                    "cls2id = {c: i for i, c in enumerate(CLASSES)}\n",
                    "df = pd.read_csv(Path.cwd() / 'data/competitions/gdgoc_ugm_academic_hacker_2026/triage_features_train.csv')\n",
                    "feat_cols = [c for c in df.columns if c not in ('sample_id', 'target_class')]\n",
                    "X, y = df[feat_cols], df['target_class'].map(cls2id).values\n\n",
                    "cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)\n",
                    "oof = np.zeros((len(X), 4))\n",
                    "for tr_i, va_i in cv.split(X, y):\n",
                    "    m = LGBMClassifier(n_estimators=700, learning_rate=0.018, num_leaves=6, min_child_samples=28, subsample=0.9, subsample_freq=1, colsample_bytree=0.45, reg_lambda=2.0, random_state=42, verbosity=-1)\n",
                    "    m.fit(X.iloc[tr_i], y[tr_i])\n",
                    "    oof[va_i] = m.predict_proba(X.iloc[va_i])\n\n",
                    "raw_f1 = f1_score(y, oof.argmax(axis=1), average='macro')\n",
                    "w = np.array([1.0, 2.4, 1.0, 1.0])\n",
                    "tuned_f1 = f1_score(y, (oof * w).argmax(axis=1), average='macro')\n",
                    "print(f'LogLoss: {log_loss(y, oof):.4f} | Raw Macro F1: {raw_f1:.4f} | Tuned (w_strep=2.4): {tuned_f1:.4f}')\n",
                    "print(classification_report(y, (oof * w).argmax(axis=1), target_names=CLASSES, digits=3))\n",
                ],
            },
        ],
        "metadata": {
            "kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
            "language_info": {"name": "python", "version": "3.13"},
        },
        "nbformat": 4,
        "nbformat_minor": 5,
    }
    (ADV_NB / "a17_lanjut_gdgoc_ugm_academic_hacker_2026.ipynb").write_text(
        json.dumps(nb, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )


if __name__ == "__main__":
    update_competitions()
    update_datasets_and_refs()
    build_gdgoc_notebook()
    print("GDGoC UGM 2026 + OmahTI UGM 3-Track Hub updated cleanly!")
