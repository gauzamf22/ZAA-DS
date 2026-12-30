# Platform Belajar Data Science & AI (Monorepo Setara Kaggle)

Ruang belajar pribadi lengkap dari nol sampai tingkat lanjut (Data Science 1 tahun, SQLite & DuckDB Big Data 1,74 juta baris, Machine Learning, XGBoost/LightGBM/CatBoost, Deep Learning GPU RTX 4050, LLM/RAG/Agents, MLOps, dan Bot WhatsApp Pengingat 07:00 WIB). Seluruh materi 100 persen bersumber langsung dari repositori `belajar-data-science`.

* **Web Produksi Live (Vercel 24 Jam)**: `https://zaa-ds.vercel.app`
* **Web Lokal (Docker Desktop + GPU RTX 4050)**: `http://localhost:3000`
* **FastAPI Swagger UI Lokal**: `http://localhost:8000/docs`

---

## Panduan Alur Belajar Harian (Flow dari Nol sampai Lanjutan)

1. **Terima Pengingat Pagi (07:00 WIB di WhatsApp)** atau buka **Beranda (`/`)**: Cek minggu aktif dan target belajar hari ini dari kurikulum 57 minggu.
2. **Pahami Konsep di Kurikulum (`/kurikulum`)**: Buka pertemuan minggu berjalan (mulai `Minggu 01 Orientasi` urut ke `Minggu 57`). Baca tujuan, 5 topik inti 4 lapis (definisi, analogi, fungsi, contoh), lalu centang checklist dan tulis refleksi.
3. **Praktik Langsung di Notebook Lab (`/notebook`)**: Buka notebook yang diminta minggu tersebut (mulai `00_mulai_di_sini`). Edit dan jalankan kode Python sel demi sel, lihat tabel dan grafik langsung di bawah sel, pantau variabel aktif pada tab **Variables**, dan cek daftar data pada tab **Data**.
4. **Manfaatkan UI Chatting AI Tutor (Panel Kanan / `/ai-tutor`)**:
   * **Mode Guide**: Minta penjelasan analogi bertahap tanpa jargon rumit.
   * **Mode Tulis Kode**: Klik tombol **Sisipkan ke Sel** agar kode dari AI langsung masuk ke editor notebook atau SQL.
   * **Mode Debug Error**: Tempel pesan error merah untuk dibedah penyebab dan perbaikannya.
   * Semua sesi percakapan otomatis tersimpan di riwayat sebelah kiri dan dinamai otomatis dari pesan pertamamu.
5. **Latihan Query di SQL Studio (`/sql`) & Dataset Hub (`/datasets`)**: Kerjakan 20 query referensi `Q01` sampai `Q20`, taklukkan 30 tantangan **Auto Grader** (`SQLite` & `DuckDB Big Data`), dan eksplor profil 19 dataset Kaggle nyata.
6. **Uji Pemahaman Lewat Kuis 5 Soal**: Setiap pertemuan dan setiap notebook memiliki 5 soal pilihan ganda (total **460 soal**) lengkap dengan pembahasan instan (bisa juga latihan cepat lewat perintah `kuis` di Bot WA).
7. **Uji Diri di Kompetisi & Studi Kasus (`/kasus`)**: Kerjakan 12 studi kasus nyata, ikuti simulasi kompetisi **Lomba DS** beserta papan peringkat pribadimu, dan latih 40+ kartu soal interview kerja.
8. **Naik Kelas ke Jalur Lanjutan**: Setelah fondasi Data Science mantap, lanjut bertahap ke **Algoritma & Arsitektur** (`/algoritma`), **Big Data & GPU Lab** (`/bigdata`), **MLOps & HF Spaces** (`/mlops`), lalu **AI & ML Full Maxing** (`/ai-ml-mastery`, Fase 14 sampai 20).

---

## Fungsi Singkat Semua Menu di Sidebar Kiri

| Menu Sidebar | Fungsi Utama |
|---|---|
| **Beranda & Peta (`/`)** | Dasbor progres 1 tahun, ringkasan semua jalur belajar, dan tombol pintas mulai cepat. |
| **Kurikulum 57 Minggu (`/kurikulum`)** | Urutan materi inti dari Minggu 01 sampai Minggu 57, lengkap checklist, refleksi, dan 285 soal kuis. |
| **Notebook Lab (`/notebook`)** | Tempat praktik kode Python interaktif (22 wajib + 6 opsional + 7 lanjutan), mirip Kaggle Notebook, lengkap dengan AI 1 klik sisip kode dan 140 soal kuis. |
| **Dataset Hub (`/datasets`)** | Katalog 19 dataset nyata (Kaggle + lokal + Big Data) lengkap dengan preview tabel dan profil tipe kolom. |
| **SQL Studio & Big Data (`/sql`)** | Editor SQL interaktif (`SQLite` & `DuckDB Big Data`), 20 query referensi `Q01` sampai `Q20`, dan 30 tantangan berpenilaian otomatis. |
| **Kompetisi & Kasus (`/kasus`)** | Simulasi Lomba DS + papan peringkat pribadi, 12 studi kasus lengkap, dan latihan soal interview kerja. |
| **Algoritma & Arsitektur (`/algoritma`)** | Ensiklopedia visual cara kerja algoritma (Linear, XGBoost, LightGBM, CatBoost, SHAP, Optuna, CNN, Transformer, LLM, GRPO) yang kodenya bisa langsung dijalankan. |
| **Big Data & GPU Lab (`/bigdata`)** | Panduan & eksperimen Parquet, perbandingan kecepatan Polars vs Pandas, DuckDB OLAP jutaan baris, dan tuning GPU RTX 4050. |
| **MLOps & HF Spaces (`/mlops`)** | Cara mengemas model (`joblib`, ONNX), membungkus ke FastAPI & Docker, CI/CD, pemantauan drift PSI, dan deploy demo ML. |
| **AI & ML Full Maxing (`/ai-ml-mastery`)** | Kurikulum lanjutan pasca Data Science (Fase 14 sampai 20: PyTorch, NLP, Computer Vision, RAG, Fine Tuning LoRA, AI Agents) + 35 soal kuis. |
| **Dokumen & Diagram (`/docs`)** | 15 dokumen inti, 15 bahasan mendalam (*deep dive*), 15 diagram visual arsitektur, dan PDF Handbook. |
| **Cheatsheet Warna (`/cheatsheet`)** | Rangkuman cepat sintaks Python, Pandas, Matplotlib, Scikit Learn, dan SQL berwarna untuk contek cepat saat latihan. |
| **Glosarium Analogi (`/glosarium`)** | Kamus istilah Data Science & AI dengan analogi sehari hari khusus pemula. |
| **55 Repo GitHub (`/referensi`)** | Kumpulan 55 repositori open source terbaik (28 bawaan + 27 AI/ML tingkat lanjut) lengkap dengan jumlah bintang GitHub. |
| **AI Tutor OVHcloud (`/ai-tutor`)** | Ruang chatting khusus AI gratis dengan riwayat sesi tersimpan otomatis (terhubung ke seluruh materi belajar lewat RAG) dan bisa dipakai kapan saja. |
| **Tombol `Ctrl K` (Atas)** | Pencarian kilat ke seluruh 57 pertemuan, 35 notebook, 30 dokumen, dan query SQL dalam hitungan milidetik. |
| **Tombol Status Kanan Atas** | Panel **Trace Koneksi Real Time** untuk melihat apakah web sedang tersambung ke **Docker Lokal (RTX 4050)**, **Cloud Backend**, atau **Browser WASM (Vercel)** beserta latensi (`ms`). |

---

## Struktur Monorepo

* `frontend/`: Next.js 15 App Router + TypeScript + Tailwind CSS v4 + `pnpm` 10 + Shiki + CodeMirror 6 + Mermaid + KaTeX + klien hibrida 3 lapis + fallback Browser WASM (`Pyodide` dan `sql.js`) untuk Vercel.
* `backend/`: Python 3.13 + FastAPI + Prewarmed IPython Kernel + WebSocket streaming tanpa jeda + Variable Inspector + DuckDB/SQLite Auto Grader + Dataset Profiler + GPU RTX 4050 + BM25 RAG OVHcloud AI (906 chunk).
* `shared/`: 460 soal kuis pilihan ganda (57x5 pertemuan + 28x5 notebook + 7x5 AI/ML mastery), 30 tantangan SQL Auto Grader, 12 studi kasus, katalog 19 dataset, 55 repo GitHub, ensiklopedia algoritma, panduan MLOps, Big Data, dan 7 notebook lanjutan.
* `wa-bot/`: Bot WhatsApp pribadi (`@whiskeysockets/baileys` + `node-cron`) pengingat otomatis jam **07:00 WIB** & AI Agent interaktif di WA (siap lokal maupun deploy 24 jam di Railway lewat `railway.json`).
* `hf-space/` & `render.yaml`: Paket Docker backend cloud untuk Render.com Free Tier (gratis tanpa kartu kredit via Blueprint `render.yaml`) maupun Hugging Face Spaces (khusus akun Hugging Face PRO).

---

## Cara Menjalankan

### 1. Mode Cloud 24 Jam Tanpa Laptop (Vercel)
Cukup buka `https://zaa-ds.vercel.app` dari HP atau laptop mana saja. Web berjalan penuh dalam mode **Klaster Cloud Railway Round Robin & Browser WASM** (`Pyodide` Python + `sql.js` SQLite + Router AI 5 Lapis) meski laptop dimatikan.

### 2. Mode Penuh Lokal dengan Docker + GPU RTX 4050
1. (Opsional jika dataset Big Data belum diunduh) jalankan dari root repo `belajar-data-science`:
   ```bash
   python scripts/fetch_kaggle_datasets.py
   python scripts/fetch_bigdata_kaggle.py
   python scripts/fetch_ai_ml_github.py
   ```
2. Masuk ke folder `website` lalu nyalakan kontainer:
   ```bash
   cd website
   docker compose up -d --build
   ```
3. Buka `http://localhost:3000` (atau buka URL Vercel di laptop yang sama; tombol kanan atas otomatis berubah hijau `LOKAL · RTX 4050`).

### 3. Mode Backend Cloud Gratis (Railway / Render.com)
1. **Railway (Aktif 24 Jam Tanpa Kartu Kredit)**: Service `ds-backend` terdeploy di `https://ds-backend-production-ea4091cb.up.railway.app` dan sudah terhubung otomatis ke Vercel lewat `NEXT_PUBLIC_CLOUD_BACKEND_URL`.
2. **Render.com (Alternatif Blueprint)**: Buka `https://dashboard.render.com` -> **New -> Blueprint** -> pilih repo `gauzamf22/gauza-learnds` (Render otomatis membaca `render.yaml` & `website/backend/Dockerfile.render`).
3. Kamu juga bisa menempelkan URL backend cloud mana saja pada tombol status kanan atas website (**Trace Koneksi**).

### 4. Bot WhatsApp 07:00 WIB & Deploy 24 Jam di Railway
* **Lokal**: Masuk ke `website/wa-bot`, jalankan `pnpm start`, lalu scan QR dari WhatsApp nomor bot (*Perangkat Tertaut -> Tautkan Perangkat*).
* **Railway 24 Jam (Tetap Aktif Saat Laptop Mati)**: Jalankan `pnpm run export-auth` di `website/wa-bot`, impor repo GitHub di `https://railway.com/new` (otomatis memakai `railway.json`), isi variabel `WA_BOT_NUMBER`, `WA_TARGET_NUMBER`, `SITE_URL`, dan `WA_AUTH_BUNDLE`, lalu matikan `pnpm start` di laptop agar tidak bentrok.

---

## Lisensi

Dilisensikan di bawah **MIT License** (lihat berkas `LICENSE`).
