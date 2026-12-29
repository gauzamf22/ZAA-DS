# Platform Belajar Data Science & AI (Monorepo Setara Kaggle)

Ruang belajar pribadi lengkap dari nol sampai tingkat lanjut (Data Science 1 tahun, SQLite & DuckDB Big Data 1,74 juta baris, Machine Learning, XGBoost/LightGBM/CatBoost, Deep Learning GPU RTX 4050, LLM/RAG/Agents, dan MLOps + Hugging Face Spaces). Seluruh materi 100 persen bersumber langsung dari repositori `belajar-data-science`.

## Struktur Monorepo

* `frontend/`: Next.js 15 App Router + TypeScript + Tailwind CSS v4 + `pnpm` 10 + Shiki + CodeMirror 6 + Mermaid + KaTeX + fallback Browser WASM (`Pyodide` dan `sql.js`) untuk Vercel.
* `backend/`: Python 3.13 + FastAPI + Prewarmed IPython Kernel + WebSocket streaming tanpa jeda + Variable Inspector + DuckDB/SQLite Auto Grader + Dataset Profiler + GPU RTX 4050 CUDA 12.6 + BM25 RAG OVHcloud AI.
* `shared/`: 460 soal kuis pilihan ganda (57x5 pertemuan + 28x5 notebook + 7x5 AI/ML mastery), 30 tantangan SQL Auto Grader, 12 studi kasus, katalog 19 dataset, 55 repo GitHub, ensiklopedia algoritma, panduan MLOps, Big Data, dan 7 notebook advanced.
* `hf-space/`: Paket Dockerfile dan konfigurasi Hugging Face Spaces (SDK Docker gratis 2 vCPU, 16 GB RAM, port `7860`) yang otomatis menjadi backend cloud saat Docker lokal dimatikan.

## Menjalankan Secara Lokal dengan Docker + GPU RTX 4050

1. (Opsional jika dataset Big Data belum diunduh) jalankan dari root repo `belajar-data-science`:
   ```bash
   python scripts/fetch_kaggle_datasets.py
   python scripts/fetch_bigdata_kaggle.py
   python scripts/fetch_ai_ml_github.py
   ```
2. Masuk ke folder `website` lalu nyalakan seluruh layanan:
   ```bash
   cd website
   docker compose up -d --build
   ```
3. Buka di browser:
   * Website Belajar: `http://localhost:3000`
   * Dokumentasi Swagger FastAPI: `http://localhost:8000/docs`
   * Diagnostik GPU dan Sistem: `http://localhost:8000/api/system/diagnostics`

## Deploy Backend Cloud Gratis ke Hugging Face Spaces (Opsi 3)

Agar website di Vercel selalu tersambung ke backend FastAPI penuh (IPython kernel, DuckDB Big Data, 19 Dataset Hub, OVHcloud RAG) walaupun Docker Desktop di laptop sedang dimatikan:

1. Buat token Write gratis di `https://huggingface.co/settings/tokens`, lalu set di terminal PowerShell:
   ```powershell
   $env:HF_TOKEN = "hf_token_milikmu"
   python scripts/deploy_hf_space.py --wait
   ```
2. Salin alamat `https://<username>-belajar-data-science-backend.hf.space` yang muncul, lalu pasang sebagai `NEXT_PUBLIC_CLOUD_BACKEND_URL` di Environment Variables Vercel (atau tempel langsung di tombol status backend di kanan atas website).
3. Prioritas koneksi otomatis: **Docker Lokal (`localhost:8000`) -> Hugging Face Spaces Cloud (bangun otomatis 20 sampai 40 detik bila tidur) -> Browser WASM**.

## Deploy Frontend ke Vercel

1. Impor repositori GitHub `gauzamf22/belajar-data-science-lengkap-` di dashboard Vercel.
2. Atur **Root Directory** menjadi `website/frontend` (Vercel otomatis membaca `vercel.json` dan memakai `pnpm`).
3. (Opsional) Tambahkan `OVH_AI_API_KEY` pada Environment Variables jika ingin menaikkan batas OVHcloud AI dari 2 RPM/model (gratis anonim) ke 400 RPM.
4. Saat membuka URL Vercel di laptop Anda sambil Docker lokal menyala, web otomatis terhubung ke backend FastAPI GPU lokal Anda tanpa jeda; jika Docker mati, web otomatis beralih mulus ke Browser WASM.

## Lisensi

Dilisensikan di bawah **MIT License** (lihat file `LICENSE`).
