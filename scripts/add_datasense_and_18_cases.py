"""Perluas Studi Kasus dari 12 menjadi 18 kasus lengkap (Data Sense Audit, Clinical Triage, Fraud UID, Time-Series Hybrid, Unsupervised E-Waste, dan RAG NDCG)."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SHARED = ROOT / "website" / "shared"


def main() -> None:
    path = SHARED / "case-studies.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    existing = {c["id"] for c in data["cases"]}

    new_cases = [
        {
            "id": "case-13-vitals-unit-audit",
            "number": 13,
            "level": "Menengah",
            "phase": "Data Sense & Audit Kualitas",
            "dataset": "data/competitions/gdgoc_ugm_academic_hacker_2026/triage_features_train.csv",
            "title": "Audit Satuan Ganda dan Outlier Klinis (Data Sense Ala Rank 1)",
            "business_context": "Data sensor medis dari berbagai rumah sakit sering mencampur satuan tekanan darah (mmHg dan kPa), SpO2 (persen dan fraksi), serta tanda koma desimal. Data Scientist berpengalaman selalu mengaudit rentang fisik sebelum melatih model.",
            "objective": "Periksa distribusi fitur tanda vital bersih dan bandingkan rata rata skor Centor parsial antara kelas strep_pharyngitis dan viral_pharyngitis.",
            "starter_code": "import pandas as pd\nfrom src.paths import DATA\n\ndf = pd.read_csv(DATA / 'competitions' / 'gdgoc_ugm_academic_hacker_2026' / 'triage_features_train.csv')\nprint('Distribusi kelas target:')\nprint(df['target_class'].value_counts())\n\n# Bandingkan sinyal klinis Centor dan no_cough antar kelas\nsummary = df.groupby('target_class')[['no_cough', 'child_3_14', 'centor_partial', 'sevmax_throat']].mean().round(3)\nprint('\\nRata rata sinyal klinis per kelas:')\nprint(summary)\nassert summary.loc['strep_pharyngitis', 'no_cough'] > summary.loc['acute_bronchitis', 'no_cough']\nprint('LULUS VERIFIKASI KASUS 13')",
            "rubric": [
                "Membuktikan secara kuantitatif mengapa strep_pharyngitis memiliki proporsi no_cough lebih tinggi daripada acute_bronchitis.",
                "Memahami alasan audit rentang fisiologis selalu mendahului hyperparameter tuning."
            ]
        },
        {
            "id": "case-14-macro-f1-threshold",
            "number": 14,
            "level": "Lanjut",
            "phase": "Post Processing & Nested CV",
            "dataset": "data/competitions/gdgoc_ugm_academic_hacker_2026/triage_features_train.csv",
            "title": "Optimasi Multiplier Kelas Minoritas untuk Macro F1 Tanpa Leakage",
            "business_context": "Pada kasus 4 kelas dengan kelas minoritas hanya 5,4 persen (strep_pharyngitis), argmax standar dari probabilitas terkalibrasi hampir selalu memberi recall sangat rendah pada kelas minoritas.",
            "objective": "Latih LightGBM 5 fold lalu bandingkan Raw Macro F1 versus Macro F1 setelah mengalikan probabilitas kelas strep_pharyngitis dengan bobot 2,4.",
            "starter_code": "import pandas as pd, numpy as np\nfrom lightgbm import LGBMClassifier\nfrom sklearn.model_selection import StratifiedKFold\nfrom sklearn.metrics import f1_score\nfrom src.paths import DATA\n\nCLASSES = ['acute_bronchitis', 'strep_pharyngitis', 'viral_pharyngitis', 'viral_sinusitis']\ndf = pd.read_csv(DATA / 'competitions' / 'gdgoc_ugm_academic_hacker_2026' / 'triage_features_train.csv')\nX = df.drop(columns=['sample_id', 'target_class'])\ny = df['target_class'].map({c: i for i, c in enumerate(CLASSES)}).values\n\ncv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)\noof = np.zeros((len(X), 4))\nfor tr, va in cv.split(X, y):\n    m = LGBMClassifier(n_estimators=220, learning_rate=0.04, num_leaves=6, random_state=42, verbosity=-1)\n    m.fit(X.iloc[tr], y[tr])\n    oof[va] = m.predict_proba(X.iloc[va])\n\nraw_f1 = f1_score(y, oof.argmax(axis=1), average='macro')\nw_f1 = f1_score(y, (oof * np.array([1.0, 2.4, 1.0, 1.0])).argmax(axis=1), average='macro')\nprint(f'Raw Macro F1: {raw_f1:.4f} -> Weighted Macro F1: {w_f1:.4f}')\nassert w_f1 > raw_f1\nprint('LULUS VERIFIKASI KASUS 14')",
            "rubric": [
                "Memisahkan tahap estimasi probabilitas (Log Loss) dari tahap aturan keputusan (threshold atau class weight).",
                "Memahami mengapa bobot kelas wajib dicari di dalam Nested CV agar tidak overfit."
            ]
        },
        {
            "id": "case-15-nuisance-audit-clustering",
            "number": 15,
            "level": "Lanjut",
            "phase": "Unsupervised & Kontrol Negatif",
            "dataset": "data/competitions/satria_data_bdc_2026_ewaste/ewaste_features_sample.csv",
            "title": "Kontrol Negatif Bias Latar Belakang pada Clustering Citra E Waste",
            "business_context": "Clustering citra tanpa label sering kali mengelompokkan foto berdasarkan warna meja atau pencahayaan kamera, bukan identitas objek. Anda harus membuktikan klaster bebas bias akuisisi.",
            "objective": "Hitung Adjusted Rand Index (ARI) antara klaster fitur semantik G dan klaster fitur akuisisi latar belakang, lalu pastikan nilai ARI kontrol negatif berada di bawah 0,15.",
            "starter_code": "import pandas as pd\nfrom sklearn.cluster import KMeans\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.metrics import adjusted_rand_score\nfrom src.paths import DATA\n\ndf = pd.read_csv(DATA / 'competitions' / 'satria_data_bdc_2026_ewaste' / 'ewaste_features_sample.csv')\nX_sem = df[[c for c in df.columns if c.startswith('G_')]].values\nX_bg = StandardScaler().fit_transform(df[['fg_ratio', 'brightness_mean', 'edge_strength']].values)\n\np_sem = KMeans(n_clusters=16, n_init=10, random_state=42).fit_predict(X_sem)\np_bg = KMeans(n_clusters=16, n_init=10, random_state=42).fit_predict(X_bg)\nari_neg = adjusted_rand_score(p_sem, p_bg)\nprint('ARI Kontrol Negatif (Semantik vs Latar):', round(ari_neg, 4))\nassert ari_neg < 0.15\nprint('LULUS VERIFIKASI KASUS 15')",
            "rubric": [
                "Menjelaskan mengapa ARI rendah terhadap fitur akuisisi justru merupakan bukti keberhasilan isolasi objek.",
                "Mampu menerapkan pola kontrol negatif pada proyek Computer Vision unsupervised lainnya."
            ]
        },
        {
            "id": "case-16-fraud-pr-auc",
            "number": 16,
            "level": "Menengah",
            "phase": "Fraud Detection & PR AUC",
            "dataset": "data/competitions/extra_hub/deteksi_transaksi_anomali.csv",
            "title": "Mengapa Akurasi Menipu pada Data Fraud dan Kapan Memakai PR AUC",
            "business_context": "Pada transaksi keuangan dengan 6,5 persen kasus penipuan, model malas yang menebak seluruh transaksi aman tetap mendapat akurasi 93,5 persen namun gagal total menangkap kerugian.",
            "objective": "Bangun fitur jam tengah malam dan log nominal, latih model klasifikasi seimbang, lalu capai PR AUC di atas 0,70.",
            "starter_code": "import pandas as pd, numpy as np\nfrom sklearn.model_selection import StratifiedKFold, cross_val_predict\nfrom sklearn.ensemble import RandomForestClassifier\nfrom sklearn.metrics import average_precision_score\nfrom src.paths import DATA\n\ndf = pd.read_csv(DATA / 'competitions' / 'extra_hub' / 'deteksi_transaksi_anomali.csv')\ndf['is_midnight'] = df['jam_transaksi'].isin([0, 1, 2, 3, 4, 23]).astype(int)\ndf['log_nom'] = np.log1p(df['nominal_ribu_rp'])\nX = df[['log_nom', 'jam_transaksi', 'is_midnight', 'jarak_dari_kota_asal_km', 'percobaan_pin_gagal']]\ny = df['is_fraud'].values\n\noof = cross_val_predict(RandomForestClassifier(n_estimators=150, class_weight='balanced', random_state=42), X, y, cv=StratifiedKFold(5, shuffle=True, random_state=42), method='predict_proba')[:, 1]\npr_auc = average_precision_score(y, oof)\nprint('OOF PR AUC:', round(pr_auc, 4))\nassert pr_auc > 0.70\nprint('LULUS VERIFIKASI KASUS 16')",
            "rubric": [
                "Memahami perbedaan ROC AUC dan PR AUC pada kelas positif yang sangat jarang.",
                "Merekayasa fitur domain transaksi mencurigakan sebelum memilih algoritma."
            ]
        },
        {
            "id": "case-17-hybrid-timeseries-trend",
            "number": 17,
            "level": "Lanjut",
            "phase": "Time Series & Ekstrapolasi",
            "dataset": "data/competitions/joints_inspire_ugm_2026_tickets/train.csv",
            "title": "Dekomposisi Hybrid Ridge dan LightGBM untuk Peramalan Tanpa Leakage",
            "business_context": "Model pohon keputusan tidak mampu mengekstrapolasi tren naik di luar rentang data latih. Menggabungkan model linear untuk tren dan GBDT untuk residual non linear menjadi senjata utama lomba forecasting.",
            "objective": "Lakukan split kronologis 80 persen awal versus 20 persen akhir, latih hybrid Ridge + LightGBM pada ruang log1p, lalu hitung RMSLE validasi.",
            "starter_code": "import pandas as pd, numpy as np\nfrom sklearn.linear_model import Ridge\nfrom lightgbm import LGBMRegressor\nfrom src.paths import DATA\n\ndf = pd.read_csv(DATA / 'competitions' / 'joints_inspire_ugm_2026_tickets' / 'train.csv')\ndf['tanggal'] = pd.to_datetime(df['tanggal'])\ndf = df.sort_values('tanggal').reset_index(drop=True)\ndf['t_idx'] = (df['tanggal'] - df['tanggal'].min()).dt.days\nfeats = ['t_idx', 'hari_ke', 'is_weekend', 'is_holiday', 'jumlah_layar', 'diskon_promo_pct', 'rating_film', 'indeks_hype_sosmed']\ncut = int(len(df) * 0.8)\ntr, va = df.iloc[:cut], df.iloc[cut:]\ny_tr, y_va = np.log1p(tr['tickets_sold']), np.log1p(va['tickets_sold'])\n\nridge = Ridge(alpha=5.0).fit(tr[feats], y_tr)\nlgb = LGBMRegressor(n_estimators=150, learning_rate=0.05, random_state=42, verbosity=-1).fit(tr[feats], y_tr - ridge.predict(tr[feats]))\nrmsle = float(np.sqrt(np.mean((ridge.predict(va[feats]) + lgb.predict(va[feats]) - y_va) ** 2)))\nprint('Hybrid RMSLE (Time Split):', round(rmsle, 4))\nassert rmsle < 0.40\nprint('LULUS VERIFIKASI KASUS 17')",
            "rubric": [
                "Menggunakan time split kronologis bukan random shuffle.",
                "Memahami alasan transformasi log1p pada metrik RMSLE."
            ]
        },
        {
            "id": "case-18-rag-ranking-ndcg",
            "number": 18,
            "level": "Lanjut",
            "phase": "AI Modern, Search & RAG",
            "dataset": "data/competitions/extra_hub/embedding_dokumen_rag_eval.csv",
            "title": "Audit Kualitas Retrieval RAG dengan Metrik NDCG dan Hybrid RRF",
            "business_context": "Chatbot RAG sering gagal menjawab benar bukan karena LLM lemah, melainkan karena tahap retrieval salah mengambil potongan dokumen teratas.",
            "objective": "Hitung rata rata NDCG pada top 5 hasil untuk BM25 dan Dense Cosine, lalu verifikasi skor retrieval di atas 0,85.",
            "starter_code": "import pandas as pd, numpy as np\nfrom src.paths import DATA\n\ndf = pd.read_csv(DATA / 'competitions' / 'extra_hub' / 'embedding_dokumen_rag_eval.csv')\ndef ndcg(rels):\n    dcg = sum((2**r - 1) / np.log2(i + 2) for i, r in enumerate(rels))\n    idcg = sum((2**r - 1) / np.log2(i + 2) for i, r in enumerate(sorted(rels, reverse=True)))\n    return dcg / idcg if idcg > 0 else 0.0\n\nscores = [ndcg(g.sort_values('dense_cosine', ascending=False)['relevance_label'].tolist()) for _, g in df.groupby('query_id')]\nmean_ndcg = float(np.mean(scores))\nprint('Mean NDCG@5 Dense Retrieval:', round(mean_ndcg, 4))\nassert mean_ndcg > 0.85\nprint('LULUS VERIFIKASI KASUS 18')",
            "rubric": [
                "Mampu mengevaluasi retriever secara kuantitatif memakai NDCG dan MRR sebelum menyalahkan LLM.",
                "Memahami cara menggabungkan BM25 dan Dense Embedding lewat Reciprocal Rank Fusion."
            ]
        },
    ]

    for c in new_cases:
        if c["id"] not in existing:
            data["cases"].append(c)

    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"DONE! Total cases={len(data['cases'])}, Total competitions={len(data['competitions'])}")


if __name__ == "__main__":
    main()
