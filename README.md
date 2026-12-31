<div align="center">

<img src="docs/assets/zaads-banner.png" alt="ZAA'DS From Beginner to Advanced" width="100%" />

<br />

# ZAA'DS (ZAA DS)

### **From Beginner to Advanced**
*Platform Open Source Pembelajaran dan Praktik Data Science, SQL, Big Data, Machine Learning Tabular, Pengolahan Citra Digital, Computer Vision, Deep Learning, LLM/RAG, dan MLOps*

<br />

[![Live Demo](https://img.shields.io/badge/Live_Demo-zaa--ds.vercel.app-2f7d57?style=for-the-badge&logo=vercel&logoColor=white)](https://zaa-ds.vercel.app)
[![Cloud Backend](https://img.shields.io/badge/Cloud_API-Railway_HA_2_Node-0B0D0E?style=for-the-badge&logo=railway&logoColor=white)](https://ds-backend-production-ea4091cb.up.railway.app/api/health)
[![GitHub Stars](https://img.shields.io/github/stars/gauzamf22/ZAA-DS?style=for-the-badge&color=2f7d57&logo=github&label=Stars&cacheSeconds=60)](https://github.com/gauzamf22/ZAA-DS/stargazers)
[![GitHub Watchers](https://img.shields.io/github/watchers/gauzamf22/ZAA-DS?style=for-the-badge&color=1f5c42&logo=github&label=Watchers&cacheSeconds=60)](https://github.com/gauzamf22/ZAA-DS/watchers)
[![GitHub Forks](https://img.shields.io/github/forks/gauzamf22/ZAA-DS?style=for-the-badge&color=246348&logo=github&label=Forks&cacheSeconds=60)](https://github.com/gauzamf22/ZAA-DS/forks)
[![GitHub Release](https://img.shields.io/github/v/release/gauzamf22/ZAA-DS?style=for-the-badge&color=1f5c42)](https://github.com/gauzamf22/ZAA-DS/releases)
[![GHCR Package](https://img.shields.io/badge/GHCR-zaa--ds--backend-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://github.com/gauzamf22/ZAA-DS/pkgs/container/zaa-ds-backend)
[![License: MIT](https://img.shields.io/badge/License-MIT-3b82f6?style=for-the-badge)](LICENSE)

<p>
  <a href="https://zaa-ds.vercel.app"><strong>Akses Website Produksi »</strong></a>
  &nbsp;•&nbsp;
  <a href="#daftar-menu-dan-modul-platform">Daftar Modul</a>
  &nbsp;•&nbsp;
  <a href="#daftar-45-notebook-kurikulum">45 Notebook</a>
  &nbsp;•&nbsp;
  <a href="#panduan-instalasi-dan-eksekusi">Instalasi &amp; Docker</a>
  &nbsp;•&nbsp;
  <a href="#arsitektur-sistem-lengkap">Arsitektur Sistem</a>
</p>

</div>

---

## Ringkasan Platform

**ZAA'DS** adalah ruang kerja (*workbench*) pembelajaran Data Science dan Artificial Intelligence bersifat *open source* yang mengintegrasikan kurikulum terstruktur, lingkungan eksekusi kode Python dan SQL secara langsung, arena kompetisi bergaya Kaggle, serta panduan teori matematika dalam satu platform dwibahasa (Bahasa Indonesia sebagai bahasa utama dengan pengalih langsung ke Bahasa Inggris pada bilah navigasi).

Cakupan teknis repositori saat ini:

* **57 Pertemuan Terstruktur (Kurikulum 1 Tahun Lebih)**: Dimulai dari dasar Python, NumPy, Pandas, SQL, dan statistika hingga Machine Learning Tabular tingkat lanjut, Pengolahan Citra Digital (PCD), Computer Vision, Deep Learning PyTorch, LLM/RAG, Big Data, dan MLOps.
* **45 Notebook Interaktif**: Terdiri atas 22 notebook inti wajib, 6 notebook opsional, dan 17 notebook lanjutan mencakup XGBoost, LightGBM, CatBoost, Optuna, SHAP, OOF Target Encoding, Tabular Deep Learning, DuckDB dan Polars, PyTorch GPU, Transformers, RAG, Fine Tuning LoRA, PCD tahap demi tahap, hingga solusi referensi kompetisi GDGoC UGM 2026.
* **37 Dataset Siap Pakai**: Meliputi dataset pelatihan inti, dataset Kaggle terkurasi, data citra PCD, dataset simulasi kompetisi, serta dataset skala besar **1,5 juta baris** (~175 MB setara CSV yang dikompresi menjadi 15,95 MB Parquet ZSTD) agar dapat dijalankan pada server cloud tanpa kehabisan memori.
* **Workspace Pribadi Bergaya Colab dan Kaggle (`/workspace`)**: Pengelolaan folder dan berkas `.ipynb`, `.py`, `.sql`, dan `.md`, pelengkapan kode otomatis dengan tombol `Tab` serta diagnostik kesalahan sintaks merah dan peringatan kuning, unggah gambar dengan kompresi Cloudflare WebP, impor dataset publik Google Drive, dukungan *web scraping* Python, riwayat undo, dan ekspor proyek dalam arsip ZIP.
* **SQL Studio Lengkap (`/sql`)**: Mendukung mode baca SQLite, DuckDB OLAP, serta **DDL/DML Sandbox** interaktif (`CREATE`, `INSERT`, `UPDATE`, `DELETE`), pratinjau tabel, diagram ERD, visualisasi grafik otomatis, tabel panduan migrasi sintaks MySQL/MariaDB ke SQLite, audit *Functional Dependency* (1NF hingga BCNF), dan kueri graf rekursif (`WITH RECURSIVE`), ditambah 30 tantangan *auto grader*.
* **Arena 13+ Kompetisi Nasional, Kaggle, dan Mesin Hosting Admin (`/kasus`)**: Memuat kompetisi GDGoC UGM Academic Hacker 2026, OmahTI UGM, Satria Data BDC 2026, Arkavidia, JOINTS, GEMASTIK, Home Credit, IEEE Fraud, Store Sales, Cassava CV, LMSYS LLM, dan ZAA'DS Big Scale 1.5M. Dilengkapi papan peringkat dengan tolok ukur Baseline dan **Submission Gauza (Rank 1)**, tab **Data Sense & Panduan Write Up 7 Bab**, serta **Mesin Hosting Kompetisi Admin** tempat admin mengunggah `train`, `test`, dan kunci jawaban tertutup `solution.csv` sementara pengguna mengunggah `submission.csv` untuk penilaian otomatis.
* **18 Studi Kasus Bisnis, 470 Soal Kuis Koreksi Instan, 14 Ensiklopedia Algoritma, dan 8 Rumus Statistika KaTeX**: Setiap persamaan matematika dipetakan langsung ke variabel dan baris kode Python.
* **151 Referensi Terkurasi (`/referensi`)**: Terdiri atas 105 repositori GitHub (termasuk pustaka *scraping*, ML, CV, NLP, dan MLOps), 34 kompetisi Kaggle, dan 12 rujukan Hugging Face.
* **Sistem Kebiasaan Belajar dan Notifikasi Langsung**: Dilengkapi pelacak *daily streak* dengan lencana pencapaian (1, 7, 14, 30, 50, dan 100 hari), maskot geometris sederhana untuk selebrasi pencapaian, lonceng notifikasi langsung untuk pembaruan dari Admin, serta bot pengingat jadwal belajar WhatsApp pukul 07:00 WIB.

---

## Tautan Layanan Produksi

| Layanan | Alamat | Fungsi |
|---|---|---|
| **Website Utama (Vercel)** | `https://zaa-ds.vercel.app` | Frontend Next.js 15 Hibrida (Docker Lokal GPU + 2 Node Cloud Railway + Browser WASM) |
| **Backend Cloud Node 1 (Railway)** | `https://ds-backend-production-ea4091cb.up.railway.app` | FastAPI Python 3.13, IPython Kernel, SQLite, DuckDB, Workspace API, Auth, Kompetisi |
| **Backend Cloud Node 2 (Railway)** | `https://ds-backend-2-production-ea4091cb.up.railway.app` | Node cadangan dan penyeimbang beban Round Robin terhubung ke PostgreSQL bersama |
| **Dokumentasi OpenAPI** | `https://ds-backend-production-ea4091cb.up.railway.app/docs` | Referensi interaktif seluruh endpoint REST dan WebSocket |
| **Paket Container GHCR** | `ghcr.io/gauzamf22/zaa-ds-backend:latest` | Image Docker resmi (`zaa-ds-backend` dan `zaa-ds-frontend`) |
| **Publikasi Kaggle** | `https://www.kaggle.com/code/muhammadgauzafaliha/belajar-data-science-dan-machine-learning-lengkap` | Notebook mandiri jalur lengkap CV, NLP, dan LLM |

---

## Daftar Menu dan Modul Platform

| Menu | Rute | Ringkasan Fungsionalitas |
|---|---|---|
| **Landing & Autentikasi** | `/`, `/auth` | Pengenalan platform dengan visualisasi 3D interaktif, pendaftaran dengan konfirmasi sandi ganda, sesi bergulir 7 hari, serta pengalih bahasa `ID` dan `EN` |
| **Panduan Alur Fitur** | `/onboarding` | Tur berhalaman langkah demi langkah mengenai urutan penggunaan seluruh modul |
| **Workspace & File Baru** | `/workspace` | Folder proyek, 8 template `.ipynb`, skrip `.py`/`.sql`/`.md`, `Tab` autocomplete, linter merah/kuning, impor gambar WebP, impor Google Drive, dan unduh ZIP |
| **Peta Progres 1 Tahun** | `/dashboard` | Dasbor pelacakan penyelesaian mingguan, statistik kuis, dan pintasan belajar |
| **Kurikulum 57 Minggu** | `/kurikulum` | Daftar lengkap Minggu 01 sampai Minggu 57 beserta daftar periksa, catatan refleksi, dan 285 kuis |
| **Notebook Lab (45)** | `/notebook` | Editor dan runner notebook bergaya Kaggle dengan keluaran grafik langsung, Variable Inspector, pratinjau Markdown, dan 140 kuis |
| **Dataset Hub (37)** | `/datasets` | Katalog 37 dataset lokal, Kaggle, citra PCD, dan Parquet Big Data lengkap dengan pratinjau tabel dan profil kolom |
| **SQL Studio & Big Data** | `/sql` | Editor SQLite, DuckDB OLAP, DDL/DML Sandbox, migrasi MySQL, audit FD 1NF sampai BCNF, SQL Graph, 20 kueri referensi, dan 30 tantangan *auto grader* |
| **Kompetisi & Kasus** | `/kasus` | Katalog kartu 13+ arena kompetisi (termasuk kartu `+` khusus Admin), penilaian otomatis `submission.csv` atas nama peserta, tab **Peringkat Pengguna Global**, 18 studi kasus, tab Data Sense KaTeX, dan bank soal wawancara |
| **Algoritma & Arsitektur** | `/algoritma` | 14 algoritma utama dan 8 rumus statistika dalam KaTeX lengkap dengan pemetaan simbol rumus ke Python |
| **Big Data & GPU Lab** | `/bigdata` | Eksperimen kompresi Parquet ZSTD, perbandingan Polars dengan Pandas, DuckDB OLAP, serta panduan pemanfaatan GPU |
| **MLOps & HF Spaces** | `/mlops` | Pengemasan model (`joblib`, ONNX), layanan FastAPI, Docker, pemantauan *data drift* PSI, dan panduan publikasi |
| **CV, DL & AI Modern** | `/ai-ml-mastery` | Jalur 9 fase meliputi PCD tahap demi tahap, CV klasik, PyTorch CNN, Transformer, LoRA, RAG, AI Agents, dan LLMOps |
| **Dokumen & Diagram** | `/docs` | 15 dokumen teori inti, 15 bahasan mendalam, 15 diagram arsitektur, dan PDF Handbook |
| **Cheatsheet & Glosarium** | `/cheatsheet`, `/glosarium` | Ringkasan sintaks terkelompok dan kamus istilah Data Science berbahasa Indonesia |
| **151 Referensi** | `/referensi` | 105 repositori GitHub, 34 kompetisi Kaggle, dan 12 rujukan Hugging Face |
| **AI Tutor, Profil & Admin** | `/ai-tutor`, `/settings`, `/admin` | Asisten AI dengan RAG lokal dan tombol mengambang lintas halaman; halaman `/settings` untuk unggah foto profil WebP, ubah nama/bio/institusi, dan ganti kata sandi; panel `/admin` untuk pemantauan pengguna, kartu `+` host kompetisi live, dan siaran notifikasi |

---

## Arsitektur Router AI Tutor 5 Lapis

Layanan asisten AI berjalan seragam pada Frontend Next.js (`website/frontend/src/app/api/ai/chat/route.ts`), Backend FastAPI (`website/backend/app/services/ovh_client.py`), dan Bot WhatsApp (`website/wa-bot/src/ai-agent.js`) dengan mekanisme *fallback* bertingkat:

1. **Lapis 0 (Penyedia API Opsional Berkecepatan Tinggi)**: Mendukung variabel lingkungan opsional (`GROQ_API_KEY`, `CEREBRAS_API_KEY`, `GEMINI_API_KEY`, `SAMBANOVA_API_KEY`, `OPENROUTER_API_KEY`, atau `MISTRAL_API_KEY`) untuk latensi rendah.
2. **Lapis 1 (OVHcloud AI Endpoints Tanpa Kunci)**: Merotasi model inferensi langsung (`Meta-Llama-3_3-70B-Instruct`, `Mistral-Small-3.2-24B-Instruct-2506`, `Qwen2.5-VL-72B-Instruct`) dengan pemutusan cepat apabila terjadi batas kuota HTTP 429.
3. **Lapis 2 (Pollinations.ai Tanpa Kunci)**: Merotasi 4 titik akhir secara berurutan sebagai jalur cadangan gratis.
4. **Lapis 3 (Perpindahan Lintas Node Server)**: Memanfaatkan alamat IP independen antara Vercel, Railway Node 1, dan Railway Node 2 agar batas permintaan tersebar merata.
5. **Lapis 4 (Sintesis Basis Pengetahuan Lokal BM25)**: Apabila seluruh penyedia LLM eksternal tidak tersedia, sistem tetap menyusun jawaban berbasis potongan materi kurikulum dan dokumentasi lokal.

---

## Panduan Instalasi dan Eksekusi

### 1. Penggunaan Langsung Melalui Browser
Akses **`https://zaa-ds.vercel.app`**. Aplikasi terhubung otomatis ke klaster 2 node Backend Railway dengan cadangan eksekusi Python dan SQL di sisi klien melalui Browser WASM (Pyodide dan sql.js).

### 2. Menjalankan Image Docker Resmi dari GHCR
```bash
docker pull ghcr.io/gauzamf22/zaa-ds-backend:latest
docker run -p 8000:10000 ghcr.io/gauzamf22/zaa-ds-backend:latest

docker pull ghcr.io/gauzamf22/zaa-ds-frontend:latest
docker run -p 3000:3000 ghcr.io/gauzamf22/zaa-ds-frontend:latest
```

### 3. Menjalankan Penuh Secara Lokal dengan Docker Compose (Dukungan GPU NVIDIA)
```bash
git clone https://github.com/gauzamf22/ZAA-DS.git
cd ZAA-DS/website
docker compose up -d --build
```
Setelah kontainer aktif, frontend tersedia pada `http://localhost:3000` dan backend API pada `http://localhost:8000`.

### 4. Instalasi Lingkungan Python Lokal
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

### 5. Konfigurasi Bot Pengingat WhatsApp Pribadi (Opsional)
```bash
cd ZAA-DS/website/wa-bot
cp .env.example .env
pnpm install
pnpm start
```
Pindai kode QR pada terminal menggunakan perangkat WhatsApp khusus bot. Untuk menjalankan 24 jam di Railway, jalankan `pnpm run export-auth`, hentikan proses lokal, lalu salin keluaran sesi ke variabel lingkungan `WA_AUTH_BUNDLE` pada proyek Railway.

---

## Lapisan Keamanan (7 Lapis)

1. **Isolasi Lingkungan dan Pengaman Kernel Python**: Variabel rahasia disaring dari proses anak IPython; perintah sistem berisiko dan akses jaringan metadata lokal (SSRF ke `127.0.0.1` dan `169.254.169.254`) diblokir pada mode publik dengan batas sumber daya CPU dan ukuran berkas.
2. **Pembatasan SQL dan Perlindungan LFI DuckDB**: Basis data SQLite referensi dibuka dalam mode baca murni (`?mode=ro`), sedangkan DuckDB menonaktifkan akses berkas arbitrer dan ekstensi komunitas. Mode DDL/DML Sandbox berjalan terisolasi di memori browser.
3. **Perlindungan XSS pada Markdown dan Mermaid**: Diagram Mermaid dijalankan pada `securityLevel: "strict"` untuk mencegah eksekusi skrip di dalam SVG.
4. **Validasi Jalur Berkas dan Batas Kuota**: Seluruh operasi berkas memverifikasi jalur kanonis melalui `.resolve()` dan `is_relative_to()` dengan batas ukuran berkas dan kapasitas ruang kerja.
5. **Validasi CORS Ketat dan Header Keamanan HTTP**: Daftar asal (*origin*) dibatasi hanya untuk domain aplikasi resmi disertai header `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, dan `Permissions-Policy`.
6. **Kontrol Akses Berbasis Peran (RBAC) dan Kerahasiaan Kunci Kompetisi**: Endpoint `/api/auth/admin/*` dan `/api/competitions/admin/*` memverifikasi token JWT dan peran `owner` secara langsung pada basis data. Berkas kunci jawaban `solution.csv` disimpan terpisah dan tidak pernah diekspos melalui endpoint unduhan publik.
7. **Pembatas Laju Permintaan, Anti OOM, dan Isolasi Data Pengguna**: Jumlah kernel aktif per node cloud dibatasi disertai pembersihan kernel tidak aktif otomatis, pembatas permintaan per IP, dan pemisahan riwayat percakapan per identitas pengguna.

Rincian kebijakan keamanan dapat dibaca pada [SECURITY.md](SECURITY.md).

---

## Daftar 45 Notebook Kurikulum

<details>
<summary><strong>Lihat daftar 22 Notebook Inti Wajib (Klik untuk membuka)</strong></summary>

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

</details>

* **6 Notebook Opsional (`notebooks/optional/`)**: Implementasi ML dari dasar, Bayesian A/B Testing, mekanisme Attention, sistem rekomendasi, Causal Inference DiD, dan peningkatan kualitas citra lanjutan.
* **17 Notebook Lanjutan (`notebooks/advanced/` dan `website/shared/advanced-notebooks/`)**: Mencakup Trio GBDT + Optuna + SHAP, penanganan data tidak seimbang dan kalibrasi probabilitas, Big Data DuckDB & Polars, PyTorch GPU & Transfer Learning, Transformers NLP, Hybrid RAG & Agent Loop, MLOps & PSI Drift, PCD tahap demi tahap, CV klasik vs CNN, Tabular Grandmaster (OOF Target Encoding & Tabular DL), hingga studi kasus kompetisi GDGoC UGM 2026 dan ZAA'DS Big Scale 1.5M.

---

## Struktur Monorepo

| Lapisan | Direktori | Tanggung Jawab |
|---|---|---|
| **Frontend** | `website/frontend/` | Next.js 15, React 19, TypeScript, Tailwind CSS, Three.js, CodeMirror 6 (Autocomplete & Linter), KaTeX, Mermaid, Pyodide WASM, sql.js, pengalih bahasa `ID`/`EN` |
| **Backend** | `website/backend/` | FastAPI Python 3.13, IPython Kernel Pool, WebSocket Streaming, SQLite, DuckDB, Workspace API, Auth RBAC, Mesin Hosting & Penilaian Kompetisi Kaggle |
| **Bot WhatsApp** | `website/wa-bot/` | Baileys v7 dan penjadwalan cron 07:00 WIB untuk jadwal belajar, kuis harian, dan tanya jawab AI |
| **Katalog Bersama** | `website/shared/` | 470 kuis JSON, 30 tantangan SQL, 18 studi kasus, 13+ arena kompetisi, 14 algoritma, 37 katalog dataset, 151 referensi |
| **Materi & Data** | `kurikulum/`, `docs/`, `notebooks/`, `data/`, `sql/`, `src/`, `scripts/` | 57 dokumen pertemuan, buku pegangan PDF, 45 notebook, dataset termasuk Parquet ZSTD, dan skrip otomasi |
| **CI/CD** | `.github/workflows/`, `render.yaml`, `railway.json` | Validasi otomatis konten, pytest, kompilasi Next.js, dan publikasi image GHCR |

---

## Perbandingan Teknis dengan Platform Pembelajaran Lain

| Dimensi | **ZAA'DS (Open Source)** | Kaggle Learn | Bootcamp Berbayar | Google Colab + Video | Platform Interaktif Berbayar |
|---|---|---|---|---|---|
| **Lisensi dan Biaya** | Gratis sepenuhnya (MIT License), dapat di *self host* | Gratis dengan cakupan dasar | Berbayar dengan batas masa akses | Gratis namun tidak terintegrasi | Berlangganan bulanan |
| **Kedalaman Kurikulum** | 57 Minggu lengkap: Python, SQL, Big Data, Tabular ML, PCD, CV, DL, LLM/RAG, MLOps | Kursus mikro singkat tanpa peta tahunan | Beragam, jarang mencakup Big Data Parquet dan MLOps | Tersebar di banyak sumber terpisah | Umumnya fokus pada tingkat dasar |
| **Lingkungan Eksekusi** | Hibrida 3 lapis: Docker Lokal GPU + 2 Node Railway + Browser WASM | Cloud dengan kuota mingguan | Sebagian besar berbasis video | Sesi dapat terputus dan berkas perlu diunggah ulang | Sandbox terbatas tanpa struktur folder bebas |
| **Kompetisi & Penilaian** | 13+ arena + Mesin Hosting Admin (unggah `solution.csv` rahasia & auto scoring CSV) | Arena Kaggle publik | Tugas dikoreksi manual | Tidak tersedia | Tidak tersedia |
| **SQL & Basis Data** | SQLite, DuckDB OLAP, DDL/DML Sandbox, Migrasi MySQL, FD 1NF sampai BCNF, SQL Graph | SQL dasar | Terbatas | Perlu konfigurasi manual | Umumnya kueri `SELECT` dasar |
| **Dukungan Bahasa** | Bahasa Indonesia baku sebagai default dengan pengalih langsung ke Bahasa Inggris | Bahasa Inggris | Umumnya campuran | Campuran | Bahasa Inggris |

---

## Arsitektur Sistem Lengkap

> **Panduan Interaktif**: Gunakan kontrol pembesaran (*zoom*) dan geser (*pan*) pada pojok kanan atas setiap diagram Mermaid di GitHub untuk menelusuri detail komponen.

### 1. Arsitektur End to End (Hibrida 3 Lapis + Klaster 2 Node + Hosting Kompetisi)

```mermaid
flowchart TD
    User["Pengguna & Admin (Mobile / Tablet / Desktop)"] --> Vercel["Frontend Next.js 15 di Vercel (zaa-ds.vercel.app)"]

    subgraph FrontendLayer["Lapisan Frontend & Client"]
        Vercel --> Landing["Landing Page 3D Interaktif + Navbar Morphing + ID/EN"]
        Vercel --> Workbench["Workbench (57 Minggu, 45 Notebook, Workspace, SQL, 13+ Kompetisi)"]
        Vercel --> Engage["Streak Harian, Lencana, Peringkat Global Pengguna, & Notifikasi Live"]
        Vercel --> AuthUI["Autentikasi (/auth), Pengaturan Profil & Foto (/settings), & Panel Admin (/admin)"]
        Vercel --> WASM["Cadangan Browser WASM (Pyodide Python + sql.js DDL/DML)"]
        Vercel --> LB["Client Round Robin Load Balancer + Circuit Breaker"]
    end

    LB -->|"Prioritas 1: Saat Docker Aktif"| LocalDocker["Docker Lokal (FastAPI :8000 + GPU NVIDIA RTX)"]
    LB -->|"Prioritas 2: Round Robin Node 1"| Node1["Railway Node 1: ds-backend (FastAPI + Kernel + DuckDB + Auto Grader)"]
    LB -->|"Prioritas 2: Round Robin Node 2"| Node2["Railway Node 2: ds-backend-2 (FastAPI + Kernel + DuckDB + Auto Grader)"]
    LB -->|"Prioritas 3: Offline / Padat"| WASM

    Node1 --> PG[("Shared PostgreSQL Railway (Users + Avatar/Profile, Streaks, Hosted Competitions, Solution Blobs, Leaderboard, Announcements)")]
    Node2 --> PG
    LocalDocker --> SQLiteLocal[("SQLite Lokal (app_progress.db & belajar.db)")]

    Vercel --> AIRouter["Router AI Gratis 5 Lapis (/api/ai/chat)"]
    Node1 --> AIRouter
    Node2 --> AIRouter
    WABot["Bot WhatsApp 24/7 (Baileys v7 + Cron 07:00 WIB)"] --> AIRouter
    WABot --> WAUser["WhatsApp Pengguna"]
```

### 2. Alur Hosting Kompetisi Live dan Siaran Notifikasi Admin

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Admin (Role Owner)
    participant API as FastAPI Backend (RBAC)
    participant DB as Shared PostgreSQL
    actor Member as Pengguna Biasa

    Admin->>API: POST /api/competitions/admin/host (train, test, secret solution.csv)
    API->>API: Validasi JWT + Role Owner + Kolom Kunci Jawaban
    API->>DB: Simpan metadata, train/test blob, solution blob rahasia, dan notifikasi otomatis
    API-->>Admin: 200 OK (Kompetisi Live)

    Member->>API: GET /api/competitions/catalog & GET /announcements
    API->>DB: Baca katalog publik (tanpa solution_blob) dan pengumuman terbaru
    API-->>Member: Tampilkan kompetisi baru di /kasus & badge lonceng notifikasi

    Member->>API: GET /api/competitions/{id}/download/train & /test
    API-->>Member: Unduh berkas dataset pelatihan dan pengujian

    Member->>API: POST /api/competitions/{id}/submit (submission.csv)
    API->>DB: Ambil secret solution_blob untuk evaluasi internal
    API->>API: Hitung metrik otomatis (ROC AUC / Macro F1 / RMSE / RMSLE / LogLoss)
    API->>DB: Simpan skor ke Leaderboard Global
    API-->>Member: Kembalikan skor terverifikasi dan peringkat terbaru
```

### 3. Arsitektur Router AI Tutor 5 Lapis

```mermaid
sequenceDiagram
    autonumber
    actor Pengguna
    participant UI as Chat UI (Web / Floating Tutor / WA Bot)
    participant RAG as Local BM25 RAG (452+ Chunk)
    participant L0 as Lapis 0: API Kunci Opsional
    participant L1 as Lapis 1: OVHcloud (3 Model Cepat)
    participant L2 as Lapis 2: Pollinations (4 Jalur)
    participant L3 as Lapis 3: Cross IP Cloud Hop
    participant L4 as Lapis 4: Local RAG Synthesizer

    Pengguna->>UI: Kirim pertanyaan (Guide / Tulis Kode / Debug)
    UI->>RAG: Ambil 3 rujukan kurikulum paling relevan
    RAG-->>UI: Konteks materi lokal
    UI->>L0: Periksa ketersediaan kunci Lapis 0
    alt Kunci Lapis 0 aktif
        L0-->>UI: Stream jawaban langsung
    else Lanjut ke Lapis 1
        UI->>L1: Panggil model OVHcloud
        alt OVHcloud berhasil
            L1-->>UI: Stream jawaban bersih
        else HTTP 429
            UI->>L2: Rotasi 4 jalur Pollinations
            alt Pollinations berhasil
                L2-->>UI: Jawaban teks bersih
            else Lanjut ke Lapis 3
                UI->>L3: Pindah IP Node Railway
                alt Cloud Hop berhasil
                    L3-->>UI: Stream jawaban
                else Seluruh jaringan eksternal padat
                    UI->>L4: Sintesis jawaban dari konteks RAG lokal
                    L4-->>UI: Rangkuman berbasis kurikulum lokal
                end
            end
        end
    end
    UI-->>Pengguna: Tampilkan hasil dan simpan ke riwayat sesi
```

### 4. Arsitektur Keamanan 7 Lapis

```mermaid
flowchart LR
    Req["HTTP / WebSocket Request"] --> Hdr["1. HTTP Security Headers (HSTS, nosniff, X-Frame, Permissions)"]
    Hdr --> CORS["2. CORS Whitelist Domain Resmi"]
    CORS --> RL["3. Rate Limiter per IP + Batas Konkurensi Uvicorn"]
    RL --> AuthCheck["4. PBKDF2 SHA-256 + HMAC JWT + RBAC Role Owner"]
    AuthCheck --> RouteSplit{"Jenis Layanan"}

    RouteSplit -->|"Python Kernel"| KGuard["5. Sandbox Kernel Cloud (Env Sanitized, SSRF Guard, RLIMIT CPU/FSIZE)"]
    RouteSplit -->|"SQL Studio"| SGuard["6. SQLite Read Only + DuckDB External Access Disabled + Browser Sandbox"]
    RouteSplit -->|"Workspace & Kompetisi"| FGuard["7. Path Canonical Check + Secret Solution Isolation + Mermaid Strict XSS"]
```

### Ringkasan Tumpukan Teknologi

| Lapisan | Teknologi |
|---|---|
| **Frontend** | Next.js 15, React 19, TypeScript, Tailwind CSS, Three.js, CodeMirror 6 (`@codemirror/autocomplete`, `@codemirror/lint`), Shiki, KaTeX, Mermaid (`strict`), Pyodide WASM, sql.js |
| **Backend** | FastAPI (Python 3.13), Uvicorn, IPython Kernel Pool, DuckDB, Polars, PyArrow, Scikit Learn, LightGBM, XGBoost, CatBoost, OpenCV, Scikit Image, BeautifulSoup4 |
| **Basis Data** | Shared **PostgreSQL** (`psycopg2`) pada klaster Railway dan **SQLite** lokal (`belajar.db`, `kaggle_lab.db`, `app_progress.db`), ditambah sinkronisasi `localStorage` |
| **AI & RAG** | BM25 Full Knowledge RAG, Router AI 5 Lapis, `ThinkStreamFilter`, Floating AI Tutor lintas halaman |
| **Infrastruktur** | Vercel (`zaa-ds.vercel.app`), Railway (2 Node HA + PostgreSQL + Bot WA Baileys v7), GitHub Actions CI/CD, GHCR Docker Packages |

---

## Statistik Repositori Live (Auto Update)

Penghitung **Stars**, **Watchers**, **Forks**, dan grafik **Star History** diperbarui langsung dari GitHub setiap kali halaman dibuka.

<div align="center">

[![Live Stars](https://img.shields.io/github/stars/gauzamf22/ZAA-DS?style=social&cacheSeconds=60)](https://github.com/gauzamf22/ZAA-DS/stargazers)
&nbsp;
[![Live Watchers](https://img.shields.io/github/watchers/gauzamf22/ZAA-DS?style=social&cacheSeconds=60)](https://github.com/gauzamf22/ZAA-DS/watchers)
&nbsp;
[![Live Forks](https://img.shields.io/github/forks/gauzamf22/ZAA-DS?style=social&cacheSeconds=60)](https://github.com/gauzamf22/ZAA-DS/forks)
&nbsp;
[![Last Commit](https://img.shields.io/github/last-commit/gauzamf22/ZAA-DS?style=flat-square&color=2f7d57&label=Update%20Terakhir&cacheSeconds=60)](https://github.com/gauzamf22/ZAA-DS/commits/main)

<br />

<a href="https://github.com/gauzamf22/ZAA-DS/stargazers">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://zaa-ds.vercel.app/api/github-stars-svg?theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://zaa-ds.vercel.app/api/github-stars-svg?theme=light" />
    <img alt="ZAA'DS Live Star History Real Time" src="https://zaa-ds.vercel.app/api/github-stars-svg?theme=dark" width="100%" />
  </picture>
</a>

</div>

---

## Kontribusi dan Lisensi

Kontribusi *open source* dapat diajukan melalui Pull Request dengan memastikan seluruh validasi otomatis (`node website/frontend/scripts/validate-content.mjs`) lulus tanpa kesalahan.

Dilisensikan di bawah **MIT License**. Lihat berkas [LICENSE](LICENSE) untuk rincian lengkap.

<div align="center">
  <br />
  <sub><strong>ZAA'DS</strong> • <em>From Beginner to Advanced</em></sub>
</div>
