# Gauza LearnDS: Platform Belajar Data Science, SQL, Big Data, CV, Deep Learning, AI & MLOps (1 Tahun Lengkap)

[![Live Website](https://img.shields.io/badge/Live_Website-gauzads--learning.vercel.app-2f7d57?style=for-the-badge&logo=vercel&logoColor=white)](https://gauzads-learning.vercel.app)
[![Cloud Backend](https://img.shields.io/badge/Cloud_Backend-Railway_24%2F7-0B0D0E?style=for-the-badge&logo=railway&logoColor=white)](https://ds-backend-production-ea4091cb.up.railway.app/api/health)
[![GitHub Release](https://img.shields.io/github/v/release/gauzamf22/gauza-learnds?style=for-the-badge&color=2e6f54)](https://github.com/gauzamf22/gauza-learnds/releases)
[![GHCR Package](https://img.shields.io/badge/GHCR_Package-Docker_Images-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://github.com/gauzamf22/gauza-learnds/pkgs/container/gauza-learnds-backend)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

Platform belajar pribadi lengkap setara Kaggle untuk menguasai **Data Science, SQL, Big Data, Machine Learning, Pengolahan Citra Digital (PCD), Computer Vision Klasik & Modern, Deep Learning, LLM/RAG/AI Agents, dan MLOps** dari nol sampai mahir selama 1 tahun, sekaligus markas persiapan **Lomba DS**.

Seluruh materi berbahasa Indonesia, 100% selaras dengan notebook & dataset lokal, dilengkapi **Workspace Pribadi** untuk membuat folder dan notebook baru, **IPython Kernel & SQL Engine** interaktif, **470 kuis pilihan ganda** berpenilaian instan, **Router AI Tutor Gratis 5 Lapis**, serta **Bot Pengingat & Tutor WhatsApp 24/7**.

---

## Tautan Live Produksi

| Layanan | Alamat | Fungsi |
|---|---|---|
| **Website Belajar (Vercel)** | `https://gauzads-learning.vercel.app` | Antarmuka utama Next.js 15 (Mode Hibrida: Docker Lokal RTX 4050, Cloud Backend Railway, & Browser WASM) |
| **Backend Cloud 24 Jam (Railway)** | `https://ds-backend-production-ea4091cb.up.railway.app` | FastAPI Python 3.13, IPython Kernel, SQLite & DuckDB, 21 Dataset, Workspace Pribadi, & RAG AI |
| **Swagger API Docs** | `https://ds-backend-production-ea4091cb.up.railway.app/docs` | Dokumentasi interaktif seluruh endpoint REST & WebSocket backend |
| **Paket Docker (GHCR)** | `ghcr.io/gauzamf22/gauza-learnds-backend:latest` | Image Docker siap tarik (`docker pull`) untuk backend dan frontend |
| **Publikasi Kaggle** | `https://www.kaggle.com/code/muhammadgauzafaliha/belajar-data-science-dan-machine-learning-lengkap` | Notebook *self contained* versi 3 (CV, NLP, dan LLM tahap demi tahap) |

---

## Angka Kunci Isi Platform

* **57 Pertemuan Terstruktur** (`kurikulum/`, 15 bulan penuh dari orientasi sampai spesialisasi AI modern)
* **38 Notebook Interaktif** (22 wajib + 6 opsional + 10 lanjutan termasuk XGBoost/LightGBM/CatBoost/SHAP, Big Data DuckDB/Polars, PyTorch GPU, RAG, LoRA, PCD Step by Step, CV Klasik + CNN, dan Tabular Grandmaster + Tabular Deep Learning)
* **470 Soal Kuis Pilihan Ganda** (285 pertemuan + 140 notebook + 45 AI/ML/PCD/CV/DL) dengan koreksi **langsung hijau (benar) / merah (salah)** dan pembahasan otomatis
* **21 Dataset Nyata & Ringan** (dataset inti, 9 dataset Kaggle nyata, data simulasi Lomba, 106 gambar ringan PCD & digit tulisan tangan `102,6 KB`, serta 2 dataset Big Data Parquet ZSTD 1,74 juta baris untuk lokal)
* **30 Tantangan SQL Auto Grader** (20 SQLite + 10 Big Data DuckDB) & 20 query rujukan `Q01` sampai `Q20`
* **14 Ensiklopedia Algoritma & 8 Kamus Rumus Statistika** lengkap dengan persamaan matematika KaTeX dan pemetaan simbol rumus ke sintaks Python
* **12 Studi Kasus Industri, 40+ Soal Interview, & Simulasi Leaderboard Lomba** dengan evaluasi CSV instan (< 5 ms)
* **15 Dokumen Inti, 15 Bahasan Mendalam, 15 Diagram Arsitektur, PDF Handbook, & 55 Repo GitHub Pilihan**

---

## Arsitektur Sistem Hibrida 3 Lapis

```mermaid
flowchart LR
    U[Browser Pengguna] --> V[Frontend Next.js 15 di Vercel]
    V -->|Prioritas 1: Saat Docker Nyala| L[Docker Lokal FastAPI + GPU RTX 4050]
    V -->|Prioritas 2: Saat Laptop Mati| R[Cloud Backend FastAPI di Railway 24/7]
    V -->|Prioritas 3: Cadangan Offline| W[Browser WASM Pyodide + sql.js]
    V --> AI[Router AI Gratis 5 Lapis]
    R --> AI
    WA[Bot WhatsApp 07:00 WIB di Railway] --> AI
    WA -->|Kirim Jadwal & Link| HP[WhatsApp Pengguna]
```

---

## Daftar Lengkap 17 Menu Website

| Menu Sidebar | Rute | Fungsi Utama |
|---|---|---|
| **Beranda & Peta** | `/` | Dasbor progres belajar 1 tahun, ringkasan jalur, dan pintasan mulai cepat |
| **Kurikulum 57 Minggu** | `/kurikulum` | Urutan materi Minggu 01 sampai Minggu 57 lengkap checklist, refleksi, dan 285 kuis |
| **Notebook Lab** | `/notebook` | Editor & runner 37 notebook bergaya Kaggle dengan grafik inline, Variable Inspector, AI sisip kode, dan 140 kuis |
| **Workspace & File Baru** | `/workspace` | Buat folder proyek baru, buat notebook `.ipynb` baru dari 5 template siap pakai (ML, EDA, PCD, DL PyTorch, Kosong), tulis & jalankan `.py`/`.sql`/`.md` |
| **Dataset Hub** | `/datasets` | Katalog 21 dataset (lokal, Kaggle, Lomba, gambar PCD, & Big Data) lengkap preview tabel dan profil kolom |
| **SQL Studio & Big Data** | `/sql` | Editor SQL interaktif (SQLite & DuckDB OLAP), 20 query referensi `Q01` sampai `Q20`, dan 30 tantangan auto grader |
| **Kompetisi & Kasus** | `/kasus` | Simulasi Lomba DS, papan peringkat pribadi instan (< 5 ms) + upload CSV, 12 studi kasus, & latihan interview |
| **Algoritma & Arsitektur** | `/algoritma` | 13 algoritma utama + 8 rumus statistika inti dalam persamaan KaTeX, peta simbol ke Python, dan kode siap jalan |
| **Big Data & GPU Lab** | `/bigdata` | Eksperimen Parquet ZSTD, perbandingan Polars vs Pandas, DuckDB OLAP jutaan baris, dan panduan tuning GPU RTX 4050 |
| **MLOps & HF Spaces** | `/mlops` | Pengemasan model (`joblib`, ONNX), FastAPI, Docker, CI/CD, pemantauan drift PSI, dan panduan deploy ML |
| **AI, CV & DL Mastery** | `/ai-ml-mastery` | Jalur lanjutan 9 fase: **PCD Step by Step (Akuisisi Citra sampai Segmentasi)**, **CV Klasik + ML (HOG/LBP/SVM)**, Deep Learning PyTorch, NLP, Computer Vision Modern, RAG, Fine Tuning LoRA, & AI Agents + 45 kuis |
| **Dokumen & Diagram** | `/docs` | 15 dokumen inti, 15 deep dive, 15 diagram visual arsitektur, dan PDF Handbook |
| **Cheatsheet Warna** | `/cheatsheet` | Contekan cepat sintaks Python, Pandas, Matplotlib, Scikit Learn, dan SQL berwarna |
| **Glosarium Analogi** | `/glosarium` | Kamus istilah Data Science & AI memakai analogi sehari hari khusus pemula |
| **55 Repo GitHub** | `/referensi` | Kurasi 55 repositori open source terbaik (28 bawaan + 27 AI/ML tingkat lanjut) beserta bintang GitHub |
| **AI Tutor OVHcloud** | `/ai-tutor` | UI chat murni dengan riwayat sesi tersimpan otomatis, penamaan judul otomatis, bebas proses berpikir, dan RAG 444+ chunk |
| **Pencarian Kilat** | `Ctrl K` | Pencarian instan ke seluruh pertemuan, notebook, dokumen, rumus, dan query SQL |

---

## Router AI Tutor Gratis 5 Lapis Anti Macet

Tersedia seragam di Website (`website/frontend/src/app/api/ai/chat/route.ts`), Backend FastAPI (`website/backend/app/services/ovh_client.py`), dan Bot WhatsApp (`website/wa-bot/src/ai-agent.js`):

1. **Lapis 0 (6 Penyedia Free Tier API Super Cepat, Opsional)**: Cukup pasang salah satu kunci gratis di Environment Variable (`GROQ_API_KEY`, `CEREBRAS_API_KEY`, `GEMINI_API_KEY`, `SAMBANOVA_API_KEY`, `OPENROUTER_API_KEY`, atau `MISTRAL_API_KEY`) untuk respons ~0,2 sampai 0,5 detik hingga puluhan ribu pesan per hari.
2. **Lapis 1 (OVHcloud 17 Model Live Tanpa Kunci)**: Memprioritaskan 3 model non reasoning tercepat (`Meta-Llama-3_3-70B-Instruct`, `Mistral-Small-3.2-24B-Instruct-2506`, `Qwen2.5-VL-72B-Instruct`) dengan *short circuit* instan saat batas 429 tercapai.
3. **Lapis 2 (Pollinations.ai 4 Jalur Tanpa Kunci)**: Rotasi mulus dari `openai` streaming, `openai-fast`, `openai` langsung, hingga endpoint `text.pollinations.ai/`.
4. **Lapis 3 (Lompat Lintas IP Server)**: Website Vercel, Backend Cloud Railway, dan Bot WA saling meminjam kuota IP gratis yang terpisah.
5. **Lapis 4 (Sintesis Knowledge Base Lokal)**: Tetap memberikan ringkasan akurat dari materi lokal bila seluruh jaringan LLM eksternal sedang padat bersamaan.

---

## Cara Menjalankan

### A. Pakai Langsung di Cloud (Tanpa Install Apa Pun)
Buka `https://gauzads-learning.vercel.app` dari laptop atau HP. Website otomatis tersambung ke Cloud Backend Railway (`https://ds-backend-production-ea4091cb.up.railway.app`) dengan cadangan Browser WASM.

### B. Jalankan Penuh Lokal dengan Docker Compose (GPU RTX 4050)
```bash
git clone https://github.com/gauzamf22/gauza-learnds.git
cd gauza-learnds

# Opsional: unduh dataset Big Data Parquet 1,74 juta baris (lokal)
python scripts/fetch_bigdata_kaggle.py

# Jalankan backend FastAPI (:8000) dan frontend Next.js (:3000)
cd website
docker compose up -d --build
```
Buka `http://localhost:3000` (atau tetap buka `https://gauzads-learning.vercel.app` di laptop yang sama; indikator pojok kanan atas otomatis mendeteksi Docker lokal).

### C. Tarik Langsung Paket Docker dari GitHub Packages (GHCR)
```bash
docker pull ghcr.io/gauzamf22/gauza-learnds-backend:latest
docker run -p 8000:10000 ghcr.io/gauzamf22/gauza-learnds-backend:latest
```

### D. Quickstart Python Lokal (Jupyter & Skrip Asli)
```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python scripts/check_env.py
python scripts/fetch_data.py
python scripts/make_extra_data.py
python scripts/make_pcd_image_datasets.py
python scripts/setup_sql.py
python scripts/build_visuals.py
python scripts/run_all.py
python scripts/build_pdf.py
```

---

## Urutan Belajar 37 Notebook

### 22 Notebook Wajib Inti (`notebooks/`)
1. `notebooks/00_mulai_di_sini.ipynb`
2. `notebooks/01_python_untuk_data.ipynb`
3. `notebooks/02_numpy.ipynb`
4. `notebooks/03_pandas_dasar.ipynb`
5. `notebooks/04_data_cleaning.ipynb`
6. `notebooks/05_visualisasi_dan_eda.ipynb`
7. `notebooks/06_statistika_dan_ab_testing.ipynb`
8. `notebooks/07_sql_dasar_sampai_window.ipynb`
9. `notebooks/08_ml_fondasi_dan_pipeline.ipynb`
10. `notebooks/09_regresi_end_to_end.ipynb`
11. `notebooks/10_klasifikasi_dan_metrik_bisnis.ipynb`
12. `notebooks/11_feature_engineering_gbdt_explainability.ipynb`
13. `notebooks/16_simulasi_ara_its.ipynb`
14. `notebooks/17_template_notebook_ara.ipynb`
15. `notebooks/12_unsupervised_clustering_pca_anomaly.ipynb`
16. `notebooks/13_time_series_forecasting.ipynb`
17. `notebooks/14_nlp_dasar_tfidf.ipynb`
18. `notebooks/15_deep_learning_dasar_mlp.ipynb`
19. `notebooks/18_ai_modern_rag_demo.ipynb`
20. `notebooks/19_computer_vision_pipeline_lengkap.ipynb`
21. `notebooks/20_nlp_pipeline_lengkap.ipynb`
22. `notebooks/21_llm_tokenizer_attention_rag_evaluasi.ipynb`

### 6 Notebook Opsional (`notebooks/optional/`) & 9 Notebook Lanjutan (`notebooks/advanced/`)
* **Opsional**: Eksplorasi SQL lanjut, eksperimen klasifikasi tambahan, hingga `06_cv_image_enhancement_lanjut.ipynb`.
* **Lanjutan (`notebooks/advanced/`)**:
  * `a01_xgboost_lightgbm_catboost_optuna_shap.ipynb`
  * `a02_imbalanced_credit_stroke_calibration.ipynb`
  * `a03_bigdata_duckdb_polars_parquet_million_rows.ipynb`
  * `a04_pytorch_gpu_cnn_transfer_learning.ipynb`
  * `a05_transformers_nlp_finetuning_sentiment.ipynb`
  * `a06_rag_vector_search_evaluation_agent.ipynb`
  * `a07_mlops_packaging_fastapi_drift_hf_deploy.ipynb`
  * `a08_pengolahan_citra_digital_step_by_step.ipynb` *(Akuisisi Citra, Ruang Warna, CLAHE, Konvolusi, Canny, Morfologi, Segmentasi Otsu)*
  * `a09_cv_klasik_ml_dan_deep_learning_cnn.ipynb` *(Ekstraksi Fitur HOG/LBP/Hu Moments + ML Klasik vs CNN PyTorch)*
  * `a10_tabular_grandmaster_oof_target_encoding_dan_tabular_dl.ipynb` *(OOF Target Encoding, GroupKFold, Rank Averaging, Neural Tabular MLP, & Optimasi Threshold)*

---

## Struktur Monorepo

| Lapis | Folder | Tanggung Jawab |
|---|---|---|
| **Website Frontend** | `website/frontend/` | Aplikasi Next.js 15 (`pnpm`), Shiki, CodeMirror 6, KaTeX, Mermaid, Pyodide, sql.js, AI Chat UI, Workspace Hub |
| **Website Backend** | `website/backend/` | FastAPI Python 3.13, IPython Kernel Pool, WebSocket Streaming, SQLite & DuckDB, Workspace API, RAG 906 chunk |
| **Bot WhatsApp 24/7** | `website/wa-bot/` | Baileys v7 + Cron 07:00 WIB (jadwal harian, kuis interaktif, progres, & AI Tutor langsung dari WhatsApp) |
| **Katalog & Kuis** | `website/shared/` | 470 soal kuis JSON, 30 latihan SQL, 12 kasus, 13 algoritma + rumus statistika, 21 dataset, 55 repo GitHub |
| **Kurikulum & Teori** | `kurikulum/`, `docs/` | 57 pertemuan mingguan, 15 dokumen inti, 15 deep dive, handbook, PDF, 15 diagram |
| **Praktik & Data** | `notebooks/`, `data/`, `sql/`, `src/`, `scripts/` | 37 notebook, dataset lokal/Kaggle/Lomba/PCD/Big Data, `belajar.db`, utilitas & skrip otomasi |
| **CI/CD & Deploy** | `.github/workflows/`, `render.yaml`, `railway.json` | Validasi otomatis konten, pytest, build Next.js & Docker, publikasi otomatis GHCR Package |

---

## Alur Data Science & Aturan Belajar

```mermaid
flowchart TD
    A[Pertanyaan bisnis] --> B[Pahami data]
    B --> C[Bersihkan data]
    C --> D[EDA dan visualisasi]
    D --> E[Feature engineering]
    E --> F[Baseline model]
    F --> G[Evaluasi dan error analysis]
    G --> H{Naik CV?}
    H -- belum --> I[Ubah satu hal dan uji hipotesis]
    I --> E
    H -- ya --> J[Model final dan threshold]
    J --> K[Storytelling dan keputusan]
    K --> L[Deploy dan monitoring]
```

### 7 Aturan Emas Belajar
1. Tulis ulang kode dari ingatan. Jangan sekadar copy paste.
2. Setiap grafik harus memiliki satu insight dan satu keputusan.
3. Setiap eksperimen mengubah satu hal. Catat hipotesis, skor CV, dan keputusan.
4. Jangan menyentuh test set untuk memilih model.
5. Jangan memakai fitur yang tidak tersedia saat prediksi (cegah data leakage).
6. Setiap error dicatat di learning log: masalah, penyebab, solusi.
7. Seminggu sekali buka notebook kosong di `/workspace` lalu ulangi alur EDA sampai baseline tanpa melihat catatan.

---

## Roadmap 1 Tahun

* **Bulan 1**: Orientasi, Python, NumPy, Pandas, cleaning, visualisasi, statistik, dan SQL.
* **Bulan 2**: Fondasi ML, regresi, klasifikasi, feature engineering, GBDT, explainability, dan simulasi Lomba.
* **Bulan 3**: Unsupervised, time series, NLP, deep learning dasar, dan AI modern.
* **Bulan 4 sampai 6**: Pengolahan Citra Digital (PCD), CV Klasik + ML, proyek nyata, MLOps, deployment, capstone, dan portofolio.
* **Bulan 7 sampai 12**: Spesialisasi Deep Learning, LLM/RAG/Agents, Big Data & GPU tuning, mock interview, dan persiapan lomba.

---

## Checklist Status

* [x] Struktur monorepo, lisensi MIT, CI/CD GitHub Actions, & GHCR Docker Packages
* [x] 57 pertemuan kurikulum, 15 dokumen inti, 15 deep dive, 15 diagram, Handbook & PDF
* [x] 37 notebook (22 wajib + 6 opsional + 9 lanjutan termasuk PCD & CV/DL) & 470 kuis instan
* [x] 21 dataset (lokal, Kaggle, Lomba, 106 gambar ringan PCD/Digit, Big Data Parquet lokal)
* [x] Website produksi live di `https://gauzads-learning.vercel.app` & Workspace Pribadi `/workspace`
* [x] Backend Cloud FastAPI live 24 jam di Railway + dukungan Docker Lokal RTX 4050 & Blueprint Render
* [x] Bot WhatsApp pengingat 07:00 WIB & AI Tutor live 24 jam di Railway
* [x] Router AI Gratis 5 Lapis Anti Macet & publikasi Notebook Kaggle versi 3
* [x] Push repositori publik GitHub ke `gauzamf22/gauza-learnds` & rilis `v1.0.0`

---

## Lisensi

Dilisensikan di bawah **MIT License**. Lihat berkas [LICENSE](LICENSE) untuk rincian lengkap.
