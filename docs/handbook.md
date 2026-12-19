# Belajar Data Science, Machine Learning, dan AI: Handbook 1 Tahun
Handbook ini adalah gabungan dokumen inti repo belajar-data-science. Dibangun ulang oleh `scripts/build_pdf.py`.

# Galeri Diagram Penjelas

![Flow Data Science: dari pertanyaan bisnis ke keputusan.](assets/01-flow-data-science.png){width=90%}

![Siklus CRISP DM dengan enam fase.](assets/02-crisp-dm.png){width=90%}

![Pembagian train, validation, dan test.](assets/03-train-validation-test.png){width=90%}

![Tradeoff bias dan variance.](assets/04-bias-variance.png){width=90%}

![Confusion matrix empat sel.](assets/05-confusion-matrix.png){width=90%}

![Kurva ROC dan Precision Recall.](assets/06-roc-pr.png){width=90%}

![K Means dan centroid.](assets/07-kmeans.png){width=90%}

![PCA dan arah varians terbesar.](assets/08-pca.png){width=90%}

![Neural network berlapis.](assets/09-neural-network.png){width=90%}

![Alur RAG dari dokumen ke jawaban.](assets/10-rag-flow.png){width=90%}

![Timeline ARA ITS 8.0.](assets/11-ara-timeline.png){width=90%}

![Arsitektur notebook belajar.](assets/12-notebook-architecture.png){width=90%}


# Dokumentasi Belajar Data Science, Machine Learning, dan AI

Folder ini adalah lapis teori dari repo. Semua dokumen ditulis dalam Bahasa Indonesia dan dirancang untuk dibaca berurutan.

## Dokumen Inti

| File | Isi |
|---|---|
| `00-peta-belajar-1-tahun.md` | Peta 52 minggu, fase, checkpoint, estimasi jam, dan proyek bulanan |
| `01-setup-lokal-windows.md` | Instalasi Python, venv, Jupyter, Git, Kaggle token, verifikasi |
| `02-struktur-proyek-dan-notebook.md` | Struktur folder, anatomi notebook, konvensi nama, data flow, Git workflow |
| `03-flow-data-science-crisp-dm.md` | CRISP DM, alur 8 fase, alur proyek ML, alur ARA, dan diagram |
| `04-strategi-ara-its-8.md` | Aturan, scoring, timeline 16 hari, strategi 8 hari lomba, rubrik, slide, Q&A |
| `05-glosarium-analogi.md` | 60 lebih istilah dengan definisi, fungsi, dan analogi |
| `06-cheatsheet.md` | Referensi cepat Python, NumPy, Pandas, SQL, Scikit Learn, metrik, plot |
| `07-roadmap-lanjutan-ai-modern.md` | 10 bab AI modern, urutan belajar, prasyarat, dan referensi |
| `08-publish-github-kaggle.md` | Git lokal dan remote, Kaggle API, publikasi, troubleshooting |
| `09-troubleshooting.md` | 30 error umum dan solusinya |
| `10-learning-log-template.md` | Template log harian, mingguan, error, dan eksperimen |
| `11-referensi-repo.md` | Daftar repo referensi, alasan, urutan baca, dan mapping notebook |
| `13-project-ideas.md` | 20 ide proyek berjenjang dari pemula sampai portofolio industri |
| `14-interview-prep.md` | Pertanyaan interview DS, ML, SQL, statistika, jawaban, dan mock |
| `handbook.md` | Gabungan semua dokumen inti untuk bahan PDF |
| `12-materi-tambahan/` | 15 deep dive: Python lanjut sampai LLM, RAG, dan agent |
| `assets/` | 12 diagram penjelas PNG dan SVG |
| `pdf/` | Handbook PDF 1 tahun dan panduan build ulang |

## Cara Membaca

1. Baca `00-peta-belajar-1-tahun.md` untuk gambaran besar.
2. Ikuti `01-setup-lokal-windows.md` untuk menyiapkan komputer.
3. Baca `02-struktur-proyek-dan-notebook.md` dan `03-flow-data-science-crisp-dm.md` sebelum membuka notebook.
4. Untuk lomba, baca `04-strategi-ara-its-8.md` sampai hafal aturan main.
5. Saat menjalankan notebook, pakai `06-cheatsheet.md` sebagai rujukan cepat.
6. Saat pra lomba atau wawancara, baca `14-interview-prep.md`.
7. Saat siap ke industri, kerjakan `13-project-ideas.md` dan deep dive MLOps, deployment, big data, serta AI modern.

## Standar Setiap Dokumen

Setiap materi memakai empat lapis: definisi, analogi, fungsi dan kegunaan, lalu contoh kode dan kesalahan umum. Setiap kode harus bisa dijalankan dan setiap grafik harus punya insight serta keputusan.



# Peta Belajar 1 Tahun: Data Science, Machine Learning, dan AI

Peta ini mengubah target "paham Data Science sampai siap industri" menjadi 52 minggu kerja yang konkret. Total estimasi 400 sampai 450 jam, ritme 8 sampai 10 jam per minggu, atau 1,5 sampai 2 jam per hari.

## Prinsip Kurikulum

1. Setiap minggu menghasilkan satu notebook atau latihan, satu catatan belajar, dan satu commit.
2. Setiap bulan menghasilkan satu artefak portofolio.
3. Setiap konsep harus punya definisi, analogi, rumus, kode, dan kesalahan umum.
4. Setiap grafik harus punya satu insight dan satu keputusan.
5. Teori selalu diikuti praktik kecil yang bisa dijalankan dalam waktu kurang dari 10 menit.

## Fase Belajar

| Fase | Minggu | Fokus | Checkpoint |
|---|---|---|---|
| F1 Fondasi | 1 sampai 4 | Orientasi, Python, Pandas, NumPy, cleaning, EDA, statistik | Notebook 00 sampai 06 berjalan, 15 jawaban Pandas |
| F2 ARA dan ML tabular | 5 sampai 7 | ML fondasi, pipeline, regresi, klasifikasi, GBDT, simulasi ARA | 3 submission simulasi, notebook 16 dan 17 Run All |
| F3 Python dan SQL | 8 sampai 10 | Python lanjut, SQL dasar sampai window, laporan bisnis | 25 query SQL dan laporan bisnis |
| F4 Data wrangling lanjut | 11 sampai 15 | NumPy, Pandas, cleaning, visualisasi, EDA end to end | 10 grafik dengan insight |
| F5 Statistika dan matematika | 16 sampai 18 | Inferensi, A/B testing, probabilitas, matematika ML | Memo keputusan A/B dan catatan matematika |
| F6 Machine learning inti | 19 sampai 32 | Pipeline, regresi, klasifikasi, imbalance, FE, GBDT, tuning, blend, explainability | Model card regresi, model card churn, laporan CV |
| F7 Unsupervised dan waktu | 33 sampai 36 | Clustering, PCA, anomaly, time series, backtest | Segmentasi pelanggan dan tabel backtest |
| F8 NLP dan deep learning | 37 sampai 40 | NLP TF IDF, MLP, digits, perbandingan model | Laporan NLP dan perbandingan MLP |
| F9 AI modern | 41 sampai 43 | Transformer, LLM, RAG, agent, guardrail | Demo retrieval dan evaluasi RAG |
| F10 MLOps dan deploy | 44 sampai 45 | Clean code, testing, API, Docker, monitoring | Repo `src` rapi dan demo deploy |
| F11 Capstone | 46 sampai 48 | EDA, modeling, deploy, portofolio | Capstone selesai dan video demo |
| F12 Spesialisasi dan karir | 49 sampai 53 | Spesialisasi, mock interview, review, rencana ARA 9.0 | Rencana spesialisasi dan portofolio final |

## Peta Bulanan

| Bulan | Minggu | Tema bulan | Deliverable wajib | Estimasi jam |
|---|---|---|---|---|
| 1 | 1 sampai 4 | Orientasi, Python, Pandas, EDA, statistik, ML fondasi | Environment report, 15 jawaban Pandas, 10 insight EDA, memo statistik, baseline CV | 36 |
| 2 | 5 sampai 8 | ARA, final ARA, Python lanjut | Simulasi ARA, 3 submission final, slide presentasi, 20 latihan Python | 36 |
| 3 | 9 sampai 12 | SQL dasar sampai laporan bisnis, NumPy, Pandas | Database `belajar.db`, 25 query, laporan bisnis, catatan NumPy dan Pandas | 36 |
| 4 | 13 sampai 16 | Cleaning, visualisasi, EDA end to end, statistika deskriptif | CSV bersih, 10 grafik dengan insight, laporan EDA, ringkasan statistik | 36 |
| 5 | 17 sampai 20 | Inferensi, A/B testing, matematika ML, pipeline | Memo keputusan A/B, catatan matematika, tabel CV | 36 |
| 6 | 21 sampai 24 | Regresi, residual, proyek regresi, klasifikasi | Model card regresi, laporan residual, tabel metrik klasifikasi | 36 |
| 7 | 25 sampai 28 | Tree, GBDT, imbalance, churn, feature engineering | Threshold table, churn model card, FE log | 36 |
| 8 | 29 sampai 32 | Encoding, selection, tuning, explainability, blend | Laporan encoding, model tuned, importance dan PDP, submission blend | 36 |
| 9 | 33 sampai 36 | Clustering, PCA, anomaly, time series | Segmentasi, visualisasi PCA, forecast baseline, backtest table | 36 |
| 10 | 37 sampai 40 | NLP, proyek NLP, deep learning, MLP | Spam baseline, laporan NLP, MLP baseline, perbandingan model | 36 |
| 11 | 41 sampai 44 | Transformer, LLM, RAG, agent, MLOps | Attention demo, retrieval demo, evaluasi RAG, repo `src` rapi | 36 |
| 12 | 45 sampai 48 | API, Docker, monitoring, capstone | Demo deploy, capstone EDA dan model, README dan video | 36 |
| 13 | 49 sampai 52 | Spesialisasi, proyek, mock interview, review | Rencana spesialisasi, model proyek, catatan interview, review portfolio | 32 |
| 14 (buffer) | 53 | Rencana ARA berikutnya dan buffer | Rencana ARA 9.0 dan update portfolio | 8 |

## Tabel 52 Minggu

| Minggu | Tema | Baca | Notebook | Deliverable |
|---:|---|---|---|---|
| 1 | Orientasi dan setup | README, docs 01, 02, 03, 05, 10 | 00 | Environment report dan learning log |
| 2 | Python dasar dan Pandas awal | docs 06 bagian Python, docs 02 | 01, 03 | 15 jawaban Pandas |
| 3 | NumPy, cleaning, visualisasi | docs 03, 05 | 02, 04, 05 | 10 insight EDA |
| 4 | Statistik dan ML fondasi | docs 05, 06 | 06, 08 | Baseline CV dan memo statistik |
| 5 | Simulasi ARA | docs 04 | 09, 10, 11, 16, 17 | Submission simulasi |
| 6 | Lomba ARA 8 hari | docs 04 | 16 | Tiga submission final |
| 7 | Final ARA | docs 04 | 17 | Slide dan latihan Q&A |
| 8 | Python lanjut | docs 12/01 | 01 | 20 latihan Python |
| 9 | SQL dasar | docs 12/03 | 07 | 25 query SQL |
| 10 | SQL lanjut | docs 12/03 | 07 | Laporan bisnis SQL |
| 11 | NumPy lanjut | docs 12/02 | 02 | 25 latihan NumPy |
| 12 | Pandas lanjut | docs 12/02 | 03 | 15 pertanyaan bisnis |
| 13 | Cleaning lanjut | docs 12/02 | 04 | CSV bersih dan cleaning log |
| 14 | Visualisasi | docs 03 | 05 | 10 grafik dengan insight |
| 15 | EDA end to end | docs 03 | 05 | Laporan EDA 10 insight |
| 16 | Statistika deskriptif | docs 12/05 | 06 | Ringkasan statistik |
| 17 | Inferensi dan A/B | docs 12/05 | 06, optional 02 | Memo keputusan A/B |
| 18 | Matematika ML | docs 12/04 | 06 | Catatan matematika |
| 19 | ML fondasi | docs 03 | 08 | Baseline pipeline |
| 20 | Pipeline dan CV | docs 02 | 08 | Tabel CV |
| 21 | Regresi | docs 12/06 | 09 | Model regresi |
| 22 | Residual | docs 12/06 | 09 | Laporan residual |
| 23 | Proyek regresi | docs 13 | 09 | Model card regresi |
| 24 | Klasifikasi | docs 12/06 | 10 | Tabel metrik klasifikasi |
| 25 | Tree dan GBDT | docs 12/07 | 10 | Perbandingan model |
| 26 | Imbalance dan threshold | docs 12/07 | 10 | Threshold table |
| 27 | Proyek churn | docs 13 | 10 | Churn model card |
| 28 | Feature engineering | docs 12/02 | 11 | FE log |
| 29 | Encoding dan selection | docs 12/07 | 11 | Laporan encoding |
| 30 | Tuning LightGBM | docs 12/07 | 11 | Model tuned |
| 31 | Explainability | docs 12/07 | 11 | Importance dan PDP |
| 32 | Ensemble dan blend | docs 12/07 | 11 | Submission blend |
| 33 | Clustering | docs 12/06 | 12 | Segmentasi |
| 34 | PCA dan anomaly | docs 12/06 | 12 | Visualisasi PCA |
| 35 | Time series | docs 12/08 | 13 | Forecast baseline |
| 36 | Proyek forecasting | docs 12/08 | 13 | Backtest table |
| 37 | NLP dasar | docs 12/09 | 14 | Spam baseline |
| 38 | Proyek NLP | docs 12/09 | 14 | Laporan NLP |
| 39 | Deep learning dasar | docs 12/06 | 15 | MLP baseline |
| 40 | Proyek MLP | docs 12/09 | 15, optional 03 | Perbandingan MLP |
| 41 | Transformer | docs 12/09 | 18, optional 03 | Attention demo |
| 42 | LLM dan RAG | docs 12/15 | 18 | Retrieval demo |
| 43 | Agent dan guardrail | docs 12/15 | 18 | Evaluasi RAG |
| 44 | MLOps | docs 12/13, 12/07 | tidak ada | Repo `src` rapi |
| 45 | API, Docker, monitoring | docs 12/13, 12/14 | tidak ada | Demo deploy opsional |
| 46 | Capstone EDA | docs 13, 14 | tidak ada | Laporan EDA capstone |
| 47 | Capstone modeling | docs 14 | tidak ada | Model capstone |
| 48 | Capstone deploy dan portfolio | docs 08 | tidak ada | README, demo, video |
| 49 | Spesialisasi | docs 07, 12/00 | tidak ada | Rencana spesialisasi |
| 50 | Proyek spesialisasi | docs 07 | optional 05 | Model spesialisasi |
| 51 | Mock interview | docs 14 | tidak ada | Catatan interview |
| 52 | Review 1 tahun | docs 00, 10 | semua | Review dan update portfolio |
| 53 | Rencana ARA berikutnya | docs 04, 07 | 16, 17 | Rencana ARA 9.0 |

## Ritme Mingguan

* Senin: baca konsep dan tulis 5 pertanyaan.
* Selasa sampai Kamis: ketik kode sendiri, jangan copy paste, selesaikan latihan.
* Jumat: error analysis dan tulis learning log.
* Sabtu: mini project atau portfolio increment.
* Minggu: review, spaced repetition, commit, dan rencana minggu depan.

## Grafik Alur Data Science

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

## Checkpoint Bulanan

Setiap akhir bulan, jawab pertanyaan berikut sebelum lanjut.

1. Apakah saya bisa menjelaskan alur data dari CSV mentah menjadi keputusan bisnis tanpa melihat catatan?
2. Apakah semua notebook bulan ini bisa `Restart & Run All` tanpa error?
3. Apakah saya punya satu artefak portofolio yang bisa ditunjukkan ke orang lain?
4. Kesalahan apa yang paling sering saya ulangi, dan apa solusinya?
5. Apakah satu eksperimen terakhir saya mengubah satu variabel saja dan mencatat hasil CV?

## Target Kompetensi Industri

Di akhir 1 tahun, kamu harus bisa:

* Menulis kode Python dan SQL yang bersih, modular, dan bisa diuji.
* Mengubah pertanyaan bisnis menjadi metrik dan model yang terukur.
* Melakukan EDA, cleaning, feature engineering, CV, dan error analysis secara disiplin.
* Menghindari data leakage dan memilih metrik yang sesuai konteks biaya.
* Menjelaskan model memakai importance, PDP, dan bahasa bisnis.
* Menyimpan model, membuat API sederhana, container, dan monitoring dasar.
* Menyusun portofolio, README, dan presentasi yang meyakinkan.



# Setup Lokal Windows: Python, Jupyter, Git, dan Kaggle

Tujuan dokumen ini adalah memastikan semua alat siap dipakai sebelum membuka notebook pertama. Versi yang dipakai di repo ini: Python 3.13.5, `notebook 7.5.5`, `nbclient 0.10.4`, `numpy 2.5.3`, `pandas 3.0.5`, `matplotlib 3.11.2`, `seaborn 0.13.2`, `scipy 1.18.1`, `scikit-learn 1.9.1`, `lightgbm 4.7.0`.

## 1. Cek Python

Buka PowerShell lalu jalankan:

```powershell
python --version
python -c "import sys; print(sys.executable)"
```

Jika versi bukan 3.13.x, pasang dari python.org dan centang `Add python.exe to PATH`.

## 2. Buat Virtual Environment

```powershell
cd "D:\DATA SCIENCE\belajar-data-science"
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

Jika PowerShell menolak aktivasi script, jalankan:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

## 3. Verifikasi Library

```powershell
python scripts/check_env.py
```

Script ini mencetak `OK` untuk Python, library, folder data, dan hak tulis. Jika ada `FAIL`, baca `docs/09-troubleshooting.md`.

## 4. Jalankan Jupyter

```powershell
jupyter notebook
```

Buka `notebooks/00_mulai_di_sini.ipynb`, lalu klik `Kernel` lalu `Restart & Run All`. Pastikan tidak ada cell yang error.

Alternatif tanpa membuka browser:

```powershell
python scripts/run_all.py
```

## 5. Git Lokal

```powershell
git init -b main
git status
```

Repo ini sudah memiliki `.gitignore`. Jangan pernah menambahkan token, `.env`, atau isi folder `references/` ke Git. Remote GitHub dibuat privat selama lomba ARA. Panduan push ada di `docs/08-publish-github-kaggle.md`.

## 6. Kaggle Token

Token Kaggle disimpan di luar repo, yaitu di `C:\Users\ASUS\.kaggle\access_token`. File ini tidak boleh disalin ke repo. Verifikasi tanpa mencetak token:

```powershell
python scripts/check_kaggle.py
```

Jika autentikasi gagal, buat token baru di halaman Settings Kaggle, simpan ke path di atas, lalu ulangi. Jangan pernah menempelkan token ke kode, notebook, atau commit.

## 7. Data dan Database

```powershell
python scripts/fetch_data.py
python scripts/make_extra_data.py
python scripts/setup_sql.py
```

Perintah ini mengunduh lima dataset publik, membuat data simulasi ARA, dan membangun `data/processed/belajar.db`.

## 8. PDF dan Diagram

```powershell
python scripts/build_visuals.py
python scripts/build_pdf.py
```

Jika Pandoc atau LaTeX belum ada, pasang Pandoc dan MiKTeX. Script akan mencoba XeLaTeX, lalu pdflatex, lalu fallback reportlab.

## Checklist Setup

* [ ] Python 3.13.x aktif
* [ ] Virtual environment aktif
* [ ] `python scripts/check_env.py` semua OK
* [ ] `python -m unittest discover -s tests -v` lulus
* [ ] `jupyter notebook` terbuka
* [ ] `git --version` jalan
* [ ] `python scripts/check_kaggle.py` berhasil
* [ ] Notebook 00 selesai `Restart & Run All`



# Struktur Proyek dan Anatomi Notebook

Repo ini memisahkan lima lapis agar tidak ada duplikasi: kurikulum, teori, praktik, kode, dan hasil. Setiap lapis punya satu tanggung jawab.

## Struktur Folder

```text
belajar-data-science/
├── README.md
├── requirements.txt
├── requirements-optional.txt
├── data/
│   ├── raw/                  dataset mentah hasil fetch, tidak diedit
│   ├── ara_practice/         data simulasi lomba ARA
│   └── processed/            data bersih, belajar.db
├── notebooks/                19 notebook wajib dan 5 notebook optional
├── src/                      helper yang dipakai ulang
├── sql/                      schema dan query rujukan
├── scripts/                  otomasi fetch, run, build, publish
├── tests/                    unit test helper inti
├── docs/                     teori, deep dive, assets, PDF
├── kurikulum/                53 folder minggu dengan checklist
├── reports/                  ringkasan eksekusi dan submission
├── models/                   artefak model (di-ignore)
├── references/               repo referensi hasil clone (di-ignore)
└── kaggle/                   notebook dan metadata publish
```

## Aturan Path

Semua notebook memanggil `src.paths.find_project_root()`. Fungsi ini mencari folder yang memiliki `requirements.txt` dan `data/` ke atas dari current working directory. Tidak ada path `D:/` yang di-hardcode. Notebook tetap jalan walau dibuka dari `notebooks/`, root repo, atau Kaggle.

## Anatomi Notebook

Setiap notebook wajib memiliki bagian berikut.

1. Judul, tujuan, prasyarat, estimasi waktu.
2. Kamus istilah dan analogi.
3. Diagram Mermaid konsep.
4. Cell kode bernomor dengan `**Tujuan:**` dan tabel `No | Kode | Arti | Kenapa penting`.
5. Latihan bertingkat: konsep, kode, studi kasus, dan refleksi.
6. Ringkasan dan checklist.
7. Minimal tiga visualisasi: diagram konsep, grafik data, dan grafik hasil atau evaluasi.

## Konvensi Nama

* Notebook wajib: `NN_nama_singkat.ipynb` dengan dua digit.
* Notebook opsional: `notebooks/optional/NN_nama_singkat.ipynb`.
* Data mentah: `data/raw/nama_dataset.csv`.
* Data ARA: `data/ara_practice/train.csv`, `test.csv`, `sample_submission.csv`.
* Database: `data/processed/belajar.db`.
* Output: `reports/submission_ara.csv`, `reports/run_summary.json`, `reports/figures/`.

## Peran `src/`

* `paths.py`: resolusi root dan konstanta folder.
* `data.py`: loader dataset dan generator data sintetis deterministik.
* `features.py`: `split_X_y`, `build_preprocessor`, fitur Titanic, tanggal, lag, target encoding out of fold.
* `evaluation.py`: metrik klasifikasi, threshold table, metrik regresi, CV, OOF, blend, biaya.
* `plots.py`: gaya global dan fungsi plot siap pakai.
* `ara.py`: validasi, simpan, dan skor submission.
* `text.py`: cleaning teks.
* `notebook.py`: versi library, header, tampilan tabel.

## Data Flow

```mermaid
flowchart LR
    A[data/raw] --> B[src/data loader]
    B --> C[notebook EDA]
    C --> D[data/processed CSV]
    D --> E[src/features pipeline]
    E --> F[model CV]
    F --> G[reports dan submission]
    G --> H[Kaggle dan portfolio]
```

## Git Workflow

1. `git status` sebelum mulai.
2. Kerjakan satu notebook sampai selesai.
3. Commit dengan pesan `selesai: minggu-02 pandas dasar`.
4. Jangan commit `.venv`, token, `.ipynb_checkpoints`, atau `references/`.
5. Push hanya ke remote privat selama ARA.

## Experiment Log

Setiap eksperimen dicatat di `docs/10-learning-log-template.md` dengan format:

| Tanggal | Hipotesis | Perubahan | Skor CV | Keputusan |
|---|---|---|---|---|
| 2026-12-20 | Menambah `FamilySize` menaikkan AUC | Tambah fitur keluarga | 0.862 naik ke 0.869 | Lanjut |

Satu eksperimen mengubah satu hal. Jangan menyentuh test set untuk memilih model.



# Flow Data Science, CRISP DM, dan Alur ARA

Dokumen ini menjelaskan kerangka kerja yang dipakai di semua notebook. Kerangka ini mencegah pekerjaan berubah menjadi "langsung buka Kaggle lalu tuning". Setiap keputusan harus punya alasan.

## Apa Itu CRISP DM

CRISP DM adalah singkatan dari Cross Industry Standard Process for Data Mining. Ini adalah siklus kerja standar untuk proyek data science yang terdiri dari enam fase: Business Understanding, Data Understanding, Data Preparation, Modeling, Evaluation, dan Deployment. Fase terakhir tidak selalu berarti server produksi; bisa berupa laporan, dashboard, atau keputusan bisnis.

## Analogi

CRISP DM seperti membangun rumah. Fase bisnis adalah memahami kebutuhan penghuni. Fase data adalah survei tanah dan bahan. Fase persiapan adalah membersihkan lahan dan menyiapkan pondasi. Fase modeling adalah membangun struktur. Fase evaluasi adalah memeriksa apakah rumah layak huni. Fase deployment adalah menyerahkan kunci dan memastikan rumah tetap dirawat.

## Enam Fase CRISP DM

```mermaid
flowchart LR
    A[Business Understanding] --> B[Data Understanding]
    B --> C[Data Preparation]
    C --> D[Modeling]
    D --> E[Evaluation]
    E --> F[Deployment]
    E -- perlu perbaikan --> C
    F -- monitoring --> A
```

1. Business Understanding: rumuskan masalah, target, metrik sukses, batasan biaya, dan siapa pengambil keputusan.
2. Data Understanding: inventaris data, kamus kolom, cek missing, duplikat, distribusi, dan kualitas.
3. Data Preparation: cleaning, split, encoding, scaling, feature engineering, dan pipeline.
4. Modeling: pilih baseline, model kandidat, dan eksperimen satu variabel.
5. Evaluation: uji dengan CV, metrik bisnis, error analysis, dan kalibrasi.
6. Deployment: simpan model, buat API atau dashboard, monitoring, dan dokumentasi.

## Flow 8 Fase Data Science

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

## Definisi, Analogi, Fungsi, dan Contoh

| Lapis | Penjelasan |
|---|---|
| Definisi | Flow data science adalah urutan kerja dari pertanyaan bisnis sampai keputusan yang bisa diukur |
| Analogi | Seperti navigasi kapal: tujuan dulu, cek peta dan cuaca, siapkan bahan bakar, lalu berlayar dan koreksi arah |
| Fungsi | Menjaga agar setiap langkah punya alasan, tidak melompat ke model, dan mudah diaudit |
| Contoh | Sebelum membuat model churn, tulis dulu metrik sukses: menurunkan biaya retensi 15 persen dengan threshold yang biaya kesalahannya paling rendah |

## Alur Proyek Machine Learning

```mermaid
flowchart LR
    A[Problem framing] --> B[Data split]
    B --> C[Preprocessing pipeline]
    C --> D[Baseline model]
    D --> E[CV dan metrik]
    E --> F[Error analysis]
    F --> G[Feature engineering]
    G --> H[Model selection]
    H --> I[Threshold dan kalibrasi]
    I --> J[Final test]
    J --> K[Deploy dan monitoring]
```

## Alur ARA ITS 8.0

```mermaid
flowchart TD
    A[Pahami aturan] --> B[Load train dan test]
    B --> C[EDA 10 insight]
    C --> D[CV setup 5 fold stratified]
    D --> E[Baseline Logistic Regression]
    E --> F[Feature engineering]
    F --> G[LightGBM]
    G --> H[Blend dan threshold]
    H --> I[Validasi submission]
    I --> J[Pilih 3 submission final]
    J --> K[Slide 10 sampai 12 dan Q&A]
```

## Kesalahan Umum

1. Langsung tuning tanpa baseline dan tanpa metrik bisnis.
2. Melihat test set berulang kali sampai test set menjadi validation set.
3. Menghapus baris missing tanpa memahami mekanismenya.
4. Memakai fitur yang tidak tersedia saat prediksi.
5. Menyimpulkan korelasi sebagai sebab tanpa desain eksperimen.

## Latihan

1. Tulis satu pertanyaan bisnis dari data Telco churn.
2. Ubah pertanyaan itu menjadi metrik ML dan metrik biaya.
3. Gambar ulang flow 8 fase tanpa melihat diagram.
4. Sebutkan satu risiko leakage di setiap fase.



# Strategi ARA ITS 8.0

Dokumen ini adalah panduan operasional lomba ARA ITS 8.0. Aturan dan komposisi penilaian mengikuti guidebook ARA ITS 8.0 pada saat penyusunan repo. Verifikasi ulang halaman kompetisi sebelum submit karena penyelenggara dapat memperbarui aturan.

## Aturan dan Komposisi Penilaian

| Komponen | Bobot | Rincian |
|---|---:|---|
| Kaggle | 60 persen | publik 15 persen, privat 45 persen |
| Notebook | 40 persen | EDA 15 persen, processing 15 persen, model 10 persen |
| Final | 65 persen dari total akhir | komunikasi dan presentasi |

Implikasi praktis:

1. Notebook adalah 40 persen dan dinilai rubrik. Jangan hanya mengejar skor.
2. Public leaderboard hanya melihat 30 persen data. Jangan overfit ke publik.
3. Submit lima kali per hari, pilih tiga submission final.
4. Dilarang memakai AutoML atau LLM untuk menghasilkan prediksi.
5. Notebook lomba tidak dipublikasikan sampai lomba selesai.

## Timeline 16 Hari Persiapan

| Hari | Baca dan kerjakan | Target |
|---|---|---|
| 1 | README, docs 01, 02, 03, notebook 00 | environment siap dan paham alur |
| 2 | notebook 01 dan 03 | 15 pertanyaan Pandas |
| 3 | notebook 02 dan 04 | array, cleaning, dan data bersih |
| 4 | notebook 05 | 10 grafik dengan insight |
| 5 | notebook 06 | statistik, uji hipotesis, A/B |
| 6 | notebook 08 | baseline pipeline dan CV |
| 7 | notebook 09 | regresi dan residual analysis |
| 8 | notebook 10 | klasifikasi, metrik, threshold |
| 9 | notebook 11 bagian FE dan encoding | fitur baru dan log CV |
| 10 | notebook 11 bagian LightGBM dan explainability | model GBDT dan importance |
| 11 | notebook 16 bagian EDA sampai CV | simulasi setengah jalan |
| 12 | notebook 16 bagian FE, model, blend, submission | submission simulasi |
| 13 | notebook 17 | template rubrik ARA |
| 14 | ulang notebook 16 dari awal tanpa melihat | uji ingatan dan perbaiki error |
| 15 | docs 04 | strategi lomba dan checklist |
| 16 | buat slide dan latihan presentasi 5 kali | deck dan Q&A |

## Jadwal Harian saat Lomba

| Waktu | Kegiatan | Output |
|---|---|---|
| 07.00 sampai 08.00 | baca ulang aturan, cek submission harian | catatan revisi |
| 08.00 sampai 10.00 | EDA pertanyaan baru | 2 insight dan 1 grafik |
| 10.00 sampai 12.00 | eksperimen FE dan model | satu hipotesis dan skor CV |
| 13.00 sampai 15.00 | blend dan threshold | tabel CV dan threshold |
| 15.00 sampai 16.30 | validasi submission dan submit | satu submission tercatat |
| 16.30 sampai 17.30 | error analysis | daftar kesalahan dan rencana besok |
| 19.00 sampai 20.30 | rapikan notebook sesuai rubrik | bagian EDA, processing, model |

## Strategi 8 Hari Lomba

1. Hari 1: baseline hari pertama. Load data, buat submission valid, simpan skor CV.
2. Hari 2: EDA terarah. Fokus pada missing, distribusi target, korelasi, kardinalitas.
3. Hari 3: feature engineering tahap satu. Rasio, interaksi, tanggal, agregasi.
4. Hari 4: model GBDT pertama. LightGBM dengan early stopping dan CV.
5. Hari 5: tuning ringan dan feature selection.
6. Hari 6: blend dua atau tiga model (Logistic Regression, Random Forest, LightGBM).
7. Hari 7: threshold dan kalibrasi, submit final pertama dan kedua.
8. Hari 8: freeze dan submit final ketiga, rapikan notebook.

## Cross Validation yang Dipakai

```python
from sklearn.model_selection import StratifiedKFold
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
```

Gunakan seed 42 di semua tempat. Simpan skor OOF untuk membandingkan eksperimen.

## Feature Engineering yang Aman

1. Hitung fitur agregasi hanya dari data latih di dalam fold.
2. Target encoding wajib out of fold, tersedia di `src.features.target_encode_with_cv`.
3. Jangan pakai fitur yang hanya ada saat target diketahui.
4. Kolom ID tidak masuk fitur.
5. Tanggal diubah menjadi fitur kalender dan selisih hari.

## Rubrik Notebook ARA

| Bagian | Bobot | Isi minimal |
|---|---:|---|
| EDA | 15 persen | kamus data, missing, distribusi, korelasi, 5 insight dengan keputusan |
| Processing | 15 persen | cleaning, imputasi di pipeline, encoding, scaling, fitur baru, alasan |
| Model | 10 persen | baseline, CV, minimal dua model, metrik, threshold, error analysis, submission |

Setiap grafik wajib punya insight dan keputusan. Setiap code cell wajib punya tujuan dan penjelasan.

## Slide 10 sampai 12 Halaman

1. Judul dan tim.
2. Pertanyaan bisnis dan metrik sukses.
3. Dataset dan kamus kolom.
4. Missing, duplikat, dan kualitas data.
5. Lima insight EDA terbaik.
6. Feature engineering dan alasan.
7. Arsitektur pipeline.
8. Perbandingan model dan tabel CV.
9. Threshold dan analisis biaya.
10. Error analysis dan keterbatasan.
11. Kesimpulan dan rekomendasi.
12. Rencana pengembangan.

## Bank Pertanyaan Q&A

1. Kenapa memilih metrik ini?
2. Bagaimana mencegah data leakage?
3. Kenapa memakai StratifiedKFold?
4. Apa perbedaan hasil CV dan leaderboard?
5. Fitur mana yang paling penting dan kenapa?
6. Bagaimana menangani missing value?
7. Kenapa threshold bukan 0,5?
8. Apa risiko model ini jika dipakai di industri?
9. Bagaimana model ini dipantau setelah deploy?
10. Apa yang akan dilakukan dengan tambahan data?

## Checklist Diskualifikasi dan Kepatuhan

* [ ] Tidak memakai AutoML.
* [ ] Tidak memakai LLM untuk menghasilkan prediksi.
* [ ] Tidak memakai data eksternal di luar yang diizinkan.
* [ ] Tidak melakukan submission dari akun selain akun tim.
* [ ] Tidak mempublikasikan notebook atau solusi selama lomba.
* [ ] Tidak hardcode label test.
* [ ] Tidak mengubah aturan submission.
* [ ] Submit maksimal lima kali per hari, final tiga.



# Glosarium dan Analogi: 60 Lebih Istilah Data Science

Setiap entri memakai pola definisi, fungsi, dan analogi. Pakai dokumen ini sebagai kamus saat membaca notebook.

| Istilah | Definisi | Fungsi | Analogi |
|---|---|---|---|
| Data science | Gabungan statistik, pemrograman, dan pengetahuan bisnis untuk mengubah data menjadi keputusan | Menjawab pertanyaan dengan bukti | Dapur restoran: bahan, resep, dan pelanggan |
| Machine learning | Cabang AI yang membuat program belajar dari data | Memprediksi atau mengelompokkan tanpa aturan manual | Belajar naik sepeda dari pengalaman jatuh |
| Deep learning | ML dengan jaringan saraf berlapis banyak | Menangani data kompleks seperti gambar dan teks | Tim kerja berlapis yang saling mengoreksi |
| Dataset | Kumpulan data terstruktur | Bahan utama analisis | Buku catatan harian toko |
| Fitur | Kolom masukan model | Memberi informasi untuk prediksi | Petunjuk pada formulir |
| Target | Kolom yang ingin diprediksi | Menentukan arah belajar model | Nilai ujian yang ingin ditebak |
| Label | Nilai target pada klasifikasi | Melatih model klasifikasi | Cap benar atau salah |
| Supervised learning | Belajar dari data berlabel | Prediksi dan klasifikasi | Belajar dengan kunci jawaban |
| Unsupervised learning | Belajar tanpa label | Clustering dan reduksi dimensi | Memilah barang tanpa label kategori |
| Reinforcement learning | Belajar dari hadiah dan hukuman | Robotik dan game | Melatih anjing dengan camilan |
| Train set | Data untuk melatih model | Menyesuaikan parameter | Materi kursus |
| Validation set | Data untuk memilih model | Menyesuaikan keputusan desain | Latihan soal sebelum ujian |
| Test set | Data untuk uji akhir | Mengukur generalisasi | Ujian akhir |
| Cross validation | Membagi data latih menjadi beberapa fold | Mengukur stabilitas performa | Uji coba beberapa lapangan berbeda |
| Overfitting | Model hafal latih, gagal di data baru | Sinyal model terlalu kompleks | Menghafal kisi ujian tapi tak paham konsep |
| Underfitting | Model terlalu sederhana | Sinyal fitur kurang atau model lemah | Peta terlalu kasar untuk navigasi |
| Bias | Kesalahan sistematis dari asumsi model | Menjelaskan error dasar | Timbangan yang belum ditera |
| Variance | Sensitivitas model terhadap perubahan data | Menjelaskan error karena data baru | Penunjuk arah yang gemetar |
| Data leakage | Informasi target atau masa depan bocor ke fitur | Invalidasi evaluasi | Menyontek kunci jawaban |
| Pipeline | Rangkaian preprocessing dan model sebagai satu objek | Mencegah leakage dan konsisten saat deploy | Resep lengkap dari bahan sampai hidangan |
| ColumnTransformer | Menerapkan transformasi berbeda per kolom | Efisiensi preprocessing | Petugas berbeda untuk bahan berbeda |
| Imputasi | Mengisi missing value | Menjaga baris tetap terpakai | Menambal lubang jalan |
| One hot encoding | Ubah kategori menjadi kolom 0 dan 1 | Menghindari urutan palsu pada kategori | Daftar hadir tegas per nama |
| Label encoding | Ubah kategori menjadi angka urut | Hemat kolom untuk model pohon | Memberi nomor pos |
| Target encoding | Ganti kategori dengan statistik target | Menangkap informasi kategori kuat | Memberi skor pengalaman pada tiap kelompok |
| StandardScaler | Ubah numerik ke mean 0 std 1 | Model berbasis jarak dan gradien | Menyamakan satuan ukur |
| MinMaxScaler | Skala numerik ke 0 sampai 1 | Model syarat rentang | Mengatur volume ke tingkat yang sama |
| Missing value | Nilai kosong | Harus dipahami sebelum diisi | Halaman hilang di buku catatan |
| Duplikat | Baris identik berulang | Bisa bias data | Catatan transaksi tercatat dua kali |
| Outlier | Nilai di luar pola umum | Bisa error atau kejadian penting | Tagihan listrik tiba tiba sepuluh kali |
| IQR | Rentang Q3 kurang Q1 | Deteksi outlier | Pagar batas wajar kebun |
| Z score | Jarak dari mean dalam satuan std | Deteksi outlier distribusi normal | Seberapa jauh lari dari rata-rata kelas |
| EDA | Eksplorasi data | Menemukan pola, anomali, dan hipotesis | Peta area sebelum berangkat |
| Korelasi Pearson | Hubungan linear dua variabel numerik | Memilih fitur | Tali pengikat yang lurus |
| Korelasi Spearman | Hubungan monoton berbasis ranking | Data kuat atau ordinal | Urutan selalu searah |
| p value | Peluang hasil sejalan dengan hipotesis nol | Uji hipotesis | Peluang hasil acak sejauh ini |
| Hipotesis nol | Tidak ada efek atau perbedaan | Titik awal uji | Asumsi tersangka tidak bersalah |
| Confidence interval | Rentang estimasi parameter | Ketidakpastian | Jaring pengaman pembacaan survei |
| Bootstrap | Mengambil sampel ulang dari data | Interval kepercayaan tanpa asumsi | Mengocok ulang kartu |
| A/B test | Eksperimen dua varian | Mengukur efek perubahan | Dua resep, dua kelompok penikmat |
| Type I error | Menolak hipotesis nol padahal benar | Risiko false positive | Menyatakan tak bersalah padahal salah |
| Type II error | Gagal menolak hipotesis nol yang salah | Risiko false negative | Membebaskan tersangka yang benar bersalah |
| Power | Peluang mendeteksi efek nyata | Perencanaan eksperimen | Teleskop cukup kuat melihat bintang |
| MDE | Perbedaan minimum yang bisa dideteksi | Menentukan ukuran sampel | Jarak terkecil yang masih terlihat mata |
| Bayes | Memperbarui ketidakpastian dengan bukti | Inferensi dan A/B Bayesian | Keyakinan yang bergerak setelah bukti |
| CLT | Distribusi mean sampel mendekati normal | Dasar interval dan uji | Rata-rata banyak koin lebih rapi |
| Regresi linear | Model hubungan lurus | Prediksi numerik | Menggambar garis tren |
| Metrik regresi | MAE, RMSE, R2 | Mengukur kesalahan prediksi numerik | Jarak antara prediksi dan hasil |
| MAE | Rata rata kesalahan mutlak | Mudah dijelaskan | Rata-rata selisih kilometer |
| RMSE | Akar rata rata kesalahan kuadrat | Menghukum error besar | Sama dengan MAE tetapi sensitif outlier |
| R2 | Proporsi varians target yang dijelaskan model | Ringkasan kualitas regresi | Persentase peta yang tepat |
| Klasifikasi | Memprediksi label diskret | Spam atau bukan, churn atau tidak | Pilih pintu masuk atau keluar |
| Logistic regression | Model klasifikasi berbasis regresi logistik | Baseline dan interpretasi | Garis pemisah dengan skor peluang |
| Confusion matrix | Tabel TP, TN, FP, FN | Melihat jenis kesalahan | Laporan rapor benar dan salah |
| Precision | TP dibagi TP tambah FP | Menekan false positive | Dari yang dicurigai, berapa yang terbukti |
| Recall | TP dibagi TP tambah FN | Menekan false negative | Dari yang benar, berapa yang tertangkap |
| F1 score | Rata rata harmonik precision dan recall | Keseimbangan metrik | Rapor gabungan dua nilai |
| ROC AUC | Luas area kurva TPR dan FPR | Membandingkan model | Kemampuan membedakan benar dan salah |
| PR AUC | Luas area precision recall | Data tidak seimbang | Fokus pada kelas langka |
| Log loss | Ukuran hukuman probabilitas | Kalibrasi probabilitas | Denda untuk nilai yakin yang salah |
| Brier score | Rata rata kuadrat selisih probabilitas | Kalibrasi probabilitas | Nilai kesalahan ramalan cuaca |
| Kalibrasi | Kecocokan probabilitas dengan frekuensi nyata | Kepercayaan keputusan | Ramalan 70 persen benar 70 persen |
| Threshold | Batas probabilitas menjadi label | Mengatur tradeoff precision recall | Suhu AC untuk menyalakan pendingin |
| Class weight | Bobot kelas minoritas | Mengatasi imbalance | Memberi nilai lebih pada suara minoritas |
| SMOTE | Oversample sintetis minoritas | Imbalance | Menggandakan contoh langka |
| GBDT | Gradient boosted decision trees | Model tabular kuat | Banyak pohon saling memperbaiki kesalahan |
| LightGBM | Implementasi GBDT cepat | Lomba tabular | Formula satu pohon amat cepat |
| Random Forest | Banyak pohon acak dengan voting | Baseline pohon yang stabil | Rapat pendapat banyak ahli |
| Ensemble | Gabungan model | Meningkatkan stabilitas | Konsil berisi beberapa ahli |
| Bagging | Bootstrap agregasi model | Mengurangi variance | Voting banyak sampel |
| Boosting | Model berurutan memperbaiki error | Mengurangi bias | Pelatih yang memperbaiki siswa |
| Stacking | Meta model di atas prediksi model | Ensemble lanjutan | Manajer membaca laporan anak buah |
| Blend | Rata rata terboboti prediksi | Ensemble sederhana | Campuran bumbu dengan takaran |
| Early stopping | Berhenti saat validasi memburuk | Mencegah overfitting | Berhenti berolahraga saat stamina menurun |
| Tuning | Mencari hyperparameter terbaik | Meningkatkan performa | Menyetel radio agar suara jernih |
| Permutation importance | Penurunan skor saat fitur diacak | Menjelaskan fitur | Mengacak satu kabel untuk lihat efek |
| PDP | Hubungan rata rata prediksi dengan fitur | Menjelaskan pola | Melihat pengaruh satu tombol |
| SHAP | Kontribusi fitur per prediksi | Explainability | Slip gaji rincian tiap komponen |
| Bias variance tradeoff | Keseimbangan antara kesederhanaan dan kompleksitas | Memilih model | Jaring ikan: terlalu kasar atau terlalu rumit |
| Clustering | Mengelompokkan data mirip | Segmentasi | Memilah kaus per warna |
| K Means | Clustering partisi berbasis jarak | Segmentasi cepat | Memindahkan tenda ke titik tengah kelompok |
| Elbow method | Mencari jumlah cluster siku | Memilih K | Lengan grafik yang menekuk |
| Silhouette | Skor kualitas clustering | Memilih K | Seberapa rapat anggota dan jauh antarkelompok |
| PCA | Reduksi dimensi berbasis varians | Visualisasi dan kompresi | Melihat bayangan objek dari sudut terbaik |
| Anomaly detection | Menemukan kejadian menyimpang | Fraud dan error | Alarm yang berbunyi untuk hal tak biasa |
| Time series | Data berurutan waktu | Forecasting | Rekaman detak jantung |
| Lag | Nilai periode sebelumnya | Fitur time series | Kemarin sebagai petunjuk hari ini |
| Rolling mean | Rata rata bergerak | Menghaluskan noise | Rata-rata nilai sepekan terakhir |
| Backtest | Evaluasi berjalan ke depan | Validasi forecasting | Uji coba resep tiap minggu |
| TF IDF | Bobot kata penting dalam dokumen | Fitur teks | Kata khas yang membedakan buku |
| n gram | Potongan beberapa kata | Menangkap frasa | Kata majemuk dalam kamus |
| Neural network | Jaringan node berlapis | Pola kompleks | Rantai penerjemah antar bahasa |
| MLP | Multi layer perceptron | Klasifikasi tabular sederhana | Lapisan pekerja yang saling memberi laporan |
| Backpropagation | Algoritma gradien jaringan | Melatih neural network | Umpan balik ke tiap tahap kerja |
| Optimizer | Algoritma pembaruan bobot | Melatih jaringan | Pengatur langkah pendakian |
| Epoch | Satu putaran data latih | Kontrol pelatihan | Satu pembacaan ulang buku |
| Batch | Sebagian data per langkah | Efisiensi dan stabilitas | Beberapa halaman per sesi baca |
| Embedding | Vektor padat makna | NLP dan rekomendasi | Koordinat makna di peta |
| Transformer | Arsitektur berbasis attention | Model bahasa modern | Rapat yang semua peserta bisa saling dengar |
| Attention | Bobot relevansi antar token | Fokus konteks | Sorotan panggung ke bagian penting |
| LLM | Large language model | Generasi dan analisis bahasa | Pustakawan yang fasih |
| RAG | Retrieval augmented generation | Jawaban berbasis dokumen | Menjawab dengan buku terbuka di meja |
| Vector database | Penyimpan vektor embedding | Pencarian semantik | Indeks perpustakaan |
| Agent | Sistem AI yang merencanakan dan memakai alat | Otomasi tugas | Asisten yang bisa menelepon orang lain |
| Guardrail | Batasan dan pemeriksaan AI | Keamanan dan kepatuhan | Pagar pembatas jalan |
| MLOps | Praktik operasi ML | Deploy dan monitoring | Manajemen pabrik |
| Docker | Container untuk aplikasi | Reproduksi lingkungan | Kotak pengiriman barang |
| API | Antarmuka layanan | Menghubungkan model ke aplikasi | Loket layanan |
| Monitoring | Pemantauan model produksi | Mendeteksi drift | Pemantau detak mesin |

## Cara Memakai Glosarium

1. Saat menemukan istilah baru di notebook, cari di tabel lalu tulis ulang dengan bahasamu sendiri.
2. Jika analogi belum jelas, tambahkan analogi versimu di `docs/10-learning-log-template.md`.
3. Saat wawancara, jualah definisi singkat ditambah analogi dan contoh kasus nyata.



# Cheatsheet Python, NumPy, Pandas, SQL, Scikit Learn, Metrik, dan Plot

Cheatsheet ini adalah rujukan cepat. Semua contoh kode bisa dijalankan di notebook.

## Python untuk Data

```python
# Variabel dan tipe
x = 10          # int
y = 3.14        # float
name = "ARА"     # str
flag = True     # bool
items = [1, 2]  # list
point = (1, 2)  # tuple
scores = {"a": 1}  # dict
unique = {1, 2, 3}  # set

# Comprehension
squares = [n ** 2 for n in range(5)]
even = [n for n in range(10) if n % 2 == 0]
lookup = {k: k * 2 for k in "abc"}

# Fungsi bawaan
len(items), sum(items), min(items), sorted([3, 1, 2])
enumerate(items), zip([1, 2], ["a", "b"])
```

## NumPy

```python
import numpy as np
arr = np.array([1, 2, 3])
mat = np.arange(6).reshape(2, 3)
mat.shape, mat.dtype, mat.ndim
mat[0, 1], mat[:, 1], mat[1, :]
mask = arr > 1
arr[mask]
arr * 2, arr + 1
np.mean(arr), np.sum(mat, axis=0)
rng = np.random.default_rng(42)
rng.normal(size=5)
```

## Pandas

```python
import pandas as pd
df = pd.read_csv("path.csv")
df.head(), df.shape, df.info(), df.describe()
df.columns.tolist(), df.dtypes
df["col"], df[["a", "b"]]
df.loc[0, "a"], df.iloc[0, 1]
df[df["a"] > 1]
df.query("a > 1 and b == 'x'")
df.sort_values("a", ascending=False)
df.assign(baru=df["a"] * 2)
df.value_counts("kategori")
df.groupby("kategori").agg(rata=("nilai", "mean"), jumlah=("nilai", "count"))
pd.merge(left, right, on="id", how="left")
pd.concat([df1, df2], ignore_index=True)
df.pivot_table(index="bulan", columns="produk", values="qty", aggfunc="sum")
pd.to_datetime(df["tanggal"])
df["tanggal"].dt.month
df["nilai"].fillna(df["nilai"].median())
df.dropna(subset=["penting"])
df.drop_duplicates()
df.rename(columns={"a": "alpha"})
```

## SQL

```sql
SELECT kolom FROM tabel WHERE kondisi ORDER BY kolom DESC LIMIT 10;
SELECT kategori, AVG(nilai) AS rata FROM tabel GROUP BY kategori HAVING AVG(nilai) > 10;
SELECT a.*, b.kolom FROM a JOIN b ON a.id = b.id;
SELECT * FROM a LEFT JOIN b ON a.id = b.id WHERE b.id IS NULL;
WITH cte AS (SELECT ... ) SELECT * FROM cte;
SELECT id, ROW_NUMBER() OVER (PARTITION BY grup ORDER BY nilai DESC) AS rn FROM tabel;
SELECT tanggal, SUM(nilai) OVER (ORDER BY tanggal) AS running FROM tabel;
SELECT COALESCE(kolom, 0) FROM tabel;
```

## Scikit Learn

```python
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.ensemble import RandomForestClassifier, HistGradientBoostingClassifier

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
scores = cross_val_score(model, X, y, cv=cv, scoring="roc_auc")

pre = ColumnTransformer([
    ("num", Pipeline([("imputer", SimpleImputer(strategy="median")),
                      ("scaler", StandardScaler())]), num_cols),
    ("cat", Pipeline([("imputer", SimpleImputer(strategy="most_frequent")),
                      ("onehot", OneHotEncoder(handle_unknown="ignore"))]), cat_cols),
])
pipeline = Pipeline([("pre", pre), ("model", LogisticRegression(max_iter=1000))])
pipeline.fit(X_train, y_train)
pipeline.predict_proba(X_test)[:, 1]
```

## Metrik

```python
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, average_precision_score, log_loss,
    mean_absolute_error, mean_squared_error, r2_score
)
```

| Metrik | Rumus singkat | Kapan |
|---|---|---|
| MAE | rata rata abs error | regresi mudah dijelaskan |
| RMSE | akar rata rata kuadrat error | regresi hukuman error besar |
| R2 | 1 kurang SSE per SST | kualitas varians regresi |
| Accuracy | (TP plus TN) per total | kelas seimbang |
| Precision | TP per (TP plus FP) | biaya false positive tinggi |
| Recall | TP per (TP plus FN) | biaya false negative tinggi |
| F1 | 2PR per (P plus R) | seimbang |
| ROC AUC | area kurva TPR FPR | ranking umum |
| PR AUC | area precision recall | imbalance |
| Log loss | negatif rata rata log probabilitas benar | kalibrasi |

## Plot

```python
import matplotlib.pyplot as plt
import seaborn as sns

sns.set_theme(style="whitegrid")
fig, ax = plt.subplots()
sns.histplot(data=df, x="numerik", kde=True, ax=ax)
ax.set_title("Judul yang menjelaskan insight")
fig.tight_layout()
plt.show()
```



# Roadmap Lanjutan AI Modern: 10 Bab Beserta Urutan dan Prasyarat

Dokumen ini memandu kamu melanjutkan dari ML tabular ke AI modern untuk kesiapan industri. Setiap bab memuat tujuan, prasyarat, materi inti, praktik minimum, dan referensi utama.

## Urutan 10 Bab

| Bab | Topik | Prasyarat | Praktik minimum |
|---:|---|---|---|
| 1 | Matematika ML dan optimasi | notebook 02, 06 | turunkan gradien regresi, tulis gradient descent dengan NumPy |
| 2 | Algoritma ML dari nol | notebook 08 sampai 11 | implementasi linear, logistic, KNN, K Means dengan NumPy |
| 3 | Ensemble, tuning, kalibrasi | notebook 10, 11 | bandingkan RF, GBDT, blend, isotonic calibration |
| 4 | Time series lanjutan | notebook 13 | backtest walk forward, fitur lag dan kalender |
| 5 | NLP dan Transformer | notebook 14, 18 | tokenisasi, attention, klasifikasi teks |
| 6 | Computer vision | notebook 15 | CNN atau transfer learning pada dataset kecil |
| 7 | Recommender system | notebook 03, 12 | content based dan item item cosine |
| 8 | Causal inference | notebook 06 | Difference in Differences dan parallel trend |
| 9 | MLOps dan deployment | notebook 08 sampai 11 | API FastAPI, Docker, MLflow, monitoring drift |
| 10 | LLM, RAG, dan agent | notebook 18 | retrieval, prompt template, evaluasi dan guardrail |

## Bab 1: Matematika ML

Definisi: matematika ML mempelajari bagaimana model meminimalkan kesalahan dengan kalkulus, aljabar linear, dan probabilitas. Analogi: seperti resep dengan takaran; turunan adalah seberapa besar perubahan rasa saat takaran diubah. Fungsi: memahami kenapa model belajar. Referensi: Mathematics for Machine Learning (Deisenroth), 3Blue1Brown Essence of Linear Algebra.

## Bab 2: Algoritma dari Nol

Definisi: menulis ulang model sederhana dengan NumPy. Analogi: membongkar motor untuk paham cara kerja. Fungsi: menghilangkan rasa kotak hitam. Referensi: StatQuest, latihan di `notebooks/optional/01_ml_dari_nol.ipynb`.

## Bab 3: Ensemble dan Kalibrasi

Definisi: menggabungkan beberapa model dan menyetel probabilitas. Analogi: konsil dokter. Fungsi: meningkatkan skor dan kepercayaan keputusan. Referensi: LightGBM docs, Kaggle tabular handbook, dokumentasi `CalibratedClassifierCV`.

## Bab 4: Time Series

Definisi: memodelkan ketergantungan waktu. Analogi: pola pompa bensin tiap Senin. Fungsi: forecast yang menghormati timeline. Referensi: Forecasting: Principles and Practice (Hyndman), `sklearn.model_selection.TimeSeriesSplit`.

## Bab 5: NLP dan Transformer

Definisi: memproses teks dengan representasi kata dan attention. Analogi: rapat yang tiap peserta bisa berbisik ke peserta relevan. Fungsi: klasifikasi, ringkasan, terjemahan. Referensi: Hugging Face course, Illustrated Transformer, `docs/12-materi-tambahan/09-nlp-transformers.md`.

## Bab 6: Computer Vision

Definisi: memproses gambar dengan CNN atau vision transformer. Analogi: memeriksa bukti foto dari kaca pembesar. Fungsi: deteksi, klasifikasi, segmentasi. Referensi: fastai fastbook, PyTorch deep learning course.

## Bab 7: Recommender System

Definisi: memprediksi minat pengguna. Analogi: kasir yang ingat selera pelanggan langganan. Fungsi: produk dan konten yang personal. Referensi: Recommender Systems Handbook, kursus Google.

## Bab 8: Causal Inference

Definisi: mengukur efek sebab akibat, bukan sekadar korelasi. Analogi: membandingkan dua kelas dengan kecenderungan siswa setara. Fungsi: menilai kebijakan. Referensi: Causal Inference for the Brave and True (Facure), Causal Inference: The Mixtape.

## Bab 9: MLOps dan Deployment

Definisi: praktik membawa model ke produksi secara aman. Analogi: pabrik dengan QUALITY CONTROL. Fungsi: model bisa dipakai, dipantau, dan diperbarui. Referensi: DataTalksClub mlops-zoomcamp, Made With ML.

## Bab 10: LLM, RAG, dan Agent

Definisi: memakai model bahasa besar dikombinasikan retrieval dan alat. Analogi: pustakawan yang bisa mencari buku lalu menelepon ahli. Fungsi: otomasi pengetahuan dan layanan. Referensi: Hugging Face course, LLMs from scratch (Raschka), `docs/12-materi-tambahan/15-llm-rag-agents.md`.

## Peta 6 Bulan Lanjutan

| Bulan | Fokus | Deliverable |
|---|---|---|
| 1 | matematika dan algoritma dari nol | dua notebook implementasi NumPy |
| 2 | ensemble, kalibrasi, time series | dua project model dengan laporan |
| 3 | NLP dan Transformer | klasifikasi teks dan demo attention |
| 4 | computer vision dan recommender | dua project portofolio |
| 5 | causal inference dan MLOps | API Docker dan laporan causal |
| 6 | LLM, RAG, agent | demo RAG dengan evaluasi |



# Publikasi GitHub dan Kaggle

Dokumen ini menjelaskan cara menyimpan repo ke GitHub dan mempublikasikan notebook ke Kaggle melalui API tanpa pernah menulis token ke dalam repo.

## Bagian 1: Git Lokal

```bash
cd "D:/DATA SCIENCE/belajar-data-science"
git init -b main
git add .
git commit -m "awal: kurikulum belajar data science 1 tahun"
```

Semua file sensitif sudah masuk `.gitignore`, termasuk `.venv/`, `.env`, `references/*`, `models/*.joblib`, dan `kaggle/output/*`.

## Bagian 2: Push GitHub

Repo ARA harus privat selama lomba. Repo yang dipakai di proyek ini adalah `gauzamf22/belajar-data-science-lengkap-` dan sudah di-push ke branch `main`. Jika aturan ARA mewajibkan privat, ubah visibility lewat GitHub Settings. Perintah umum:

```bash
git remote add origin https://github.com/gauzamf22/belajar-data-science-lengkap-.git
git branch -M main
git push -u origin main
```

Untuk autentikasi, gunakan credential manager atau SSH key. Jangan pernah menempelkan personal access token ke file atau riwayat git.

Jika repo sudah di-push dan token pernah bocor, segera revoke di GitHub Settings lalu buat token baru.

## Bagian 3: Kaggle API

Akun Kaggle: `muhammadgauzafaliha`. Token berada di `C:\Users\ASUS\.kaggle\access_token` dan tidak boleh disalin ke repo.

```bash
python scripts/check_kaggle.py
```

Script ini hanya mencetak username dan status, tidak pernah mencetak token.

## Bagian 4: Struktur Publikasi Kaggle

```text
kaggle/kernel/
├── kernel-metadata.json
└── notebook.ipynb
```

Metadata default:

```json
{
  "id": "muhammadgauzafaliha/belajar-data-science-dan-machine-learning-lengkap",
  "title": "Belajar Data Science dan Machine Learning Lengkap",
  "code_file": "notebook.ipynb",
  "language": "python",
  "kernel_type": "notebook",
  "is_private": true,
  "enable_gpu": false,
  "enable_tpu": false,
  "enable_internet": false,
  "dataset_sources": [],
  "kernel_sources": [],
  "competition_sources": []
}
```

Notebook Kaggle bersifat self contained: tidak mengimpor `src`, tidak membaca file lokal, dan memakai dataset bawaan Scikit Learn serta data sintetis.

## Bagian 5: Push dan Poll

```bash
python scripts/run_kaggle_notebook.py
python scripts/push_kaggle.py
```

`push_kaggle.py` akan:

1. Autentikasi dengan API.
2. Menulis metadata.
3. Memanggil `kernels_push`.
4. Poll `kernels_status` sampai `COMPLETE` atau error, batas 30 menit.
5. Mengunduh output ke `kaggle/output/`.
6. Mencetak URL.

Kaggle membatasi judul maksimal 50 karakter. Judul rencana yang lebih panjang ditolak dengan pesan `The title cannot exceed 50 characters`, sehingga judul final dipendekkan menjadi `Belajar Data Science dan Machine Learning Lengkap` (49 karakter). Slug yang diturunkan Kaggle dari judul itu adalah `belajar-data-science-dan-machine-learning-lengkap`, dan script membaca `ref` dari response push untuk polling serta unduh output. Fallback slug tetap tersedia.

## Bagian 6: Private atau Public

Default `is_private: true` sesuai aturan ARA. Ubah menjadi `false` hanya jika lomba selesai atau kamu sengaja ingin portofolio publik. Ini keputusan pemilik akun.

## Troubleshooting

| Gejala | Penyebab | Solusi |
|---|---|---|
| `401 Unauthorized` | token tidak terbaca atau kedaluwarsa | cek `C:\Users\ASUS\.kaggle\access_token`, buat token baru |
| `409 Conflict` slug | slug sudah dipakai | script fallback ke slug alternatif |
| `kernels_push` gagal validasi | metadata tidak lengkap | periksa field wajib di metadata |
| Status `ERROR` | error eksekusi notebook | lihat log di halaman Kaggle, jalankan `run_kaggle_notebook.py` lokal |
| Timeout poll | antrean panjang | tunggu dan jalankan ulang poll |



# Troubleshooting: 30 Error Umum dan Solusinya

| No | Error atau gejala | Penyebab umum | Solusi |
|---:|---|---|---|
| 1 | `ModuleNotFoundError: sklearn` | package terpasang di env lain | aktifkan `.venv` lalu `pip install -r requirements.txt` |
| 2 | `python` tidak dikenali | PATH belum diatur | pasang Python dengan centang Add to PATH |
| 3 | `Activate.ps1 cannot be loaded` | execution policy | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| 4 | `FileNotFoundError` data | belum jalankan script data | jalankan `fetch_data.py`, `make_extra_data.py`, `setup_sql.py` |
| 5 | `find_project_root` gagal | cwd di luar repo | buka notebook dari root repo atau pakai cell bootstrap path |
| 6 | `KeyError` kolom | nama kolom salah atau spasi | cetak `df.columns.tolist()` dan strip nama |
| 7 | `SettingWithCopyWarning` | assignment pada salinan | pakai `.copy()` atau `.loc` |
| 8 | `ValueError: could not convert string to float` | kolom numerik berisi spasi | `pd.to_numeric(col, errors="coerce")` |
| 9 | `NaN` setelah perhitungan | missing atau pembagian nol | cek dengan `df.isna().sum()` |
| 10 | `ConvergenceWarning` LogisticRegression | iterasi kurang | `max_iter=1000` dan scaling |
| 11 | LightGBM error kategori | kolom campur tipe | encode kategori lewat pipeline |
| 12 | `Input contains NaN` | model tidak menerima NaN | imputasi di Pipeline |
| 13 | Skor CV terlalu tinggi | leakage | cek fitur masa depan dan target encoding |
| 14 | Skor CV terlalu rendah | underfitting atau fitur salah | cek baseline dan distribusi target |
| 15 | `RandomizedSearchCV` lambat | ruang parameter besar | batasi `n_iter` dan `n_jobs=-1` |
| 16 | `n_jobs=-1` crash di Windows | multiprocessing | set `n_jobs=None` atau 1 |
| 17 | Plot tidak muncul | backend interaktif | jalankan di Jupyter atau simpan dengan `savefig` |
| 18 | Matplotlib error font | font tidak tersedia | jangan set font khusus |
| 19 | Notebook Kaggle error internet | internet dimatikan | jangan unduh data di notebook Kaggle |
| 20 | Kaggle `401` | token kedaluwarsa | perbarui file token di luar repo |
| 21 | Kaggle `409` | slug bentrok | pakai slug fallback |
| 22 | Kaggle status `ERROR` | error cell | baca log, jalankan lokal dulu |
| 23 | `nbclient` timeout | notebook terlalu berat | kurangi iterasi atau naikkan timeout hati-hati |
| 24 | PDF tidak terbentuk | XeLaTeX tidak ada | pasang MiKTeX atau andalkan fallback reportlab |
| 25 | Pandoc missing | belum terpasang | pasang Pandoc dari situs resmi |
| 26 | Git menolak push | remote butuh auth | login credential manager atau SSH |
| 27 | Git mendeteksi file besar | artefak model atau output | cek `.gitignore` dan hapus dari index |
| 28 | `sqlite3 foreign key mismatch` | urutan insert salah | jalankan `setup_sql.py` sesuai urutan |
| 29 | `UnicodeEncodeError` Windows | print karakter non ASCII | set `PYTHONUTF8=1` atau hindari emoji |
| 30 | Repo lokal membengkak | output notebook berat | bersihkan output dengan `nbstripout` atau hapus `outputs` |

## Cara Melaporkan Error dengan Baik

1. Tulis pesan error lengkap, jangan hanya ringkasannya.
2. Catat apa yang dijalankan persis.
3. Tulis hipotesis penyebab.
4. Uji satu perubahan kecil.
5. Catat solusi di `docs/10-learning-log-template.md`.



# Template Learning Log dan Experiment Log

Gunakan file ini sebagai catatan harian. Salin bagian ke file mingguan atau langsung isi di sini.

## 5 Pertanyaan Orientasi Hari Pertama

1. Pertanyaan:
2. Pertanyaan:
3. Pertanyaan:
4. Pertanyaan:
5. Pertanyaan:

## Learning Log Harian

| Tanggal | Topik | Yang dipahami | Yang belum jelas | Pertanyaan baru |
|---|---|---|---|---|
| 2026-12-19 |  |  |  |  |

## Error Log

| Tanggal | Masalah | Penyebab | Solusi | Pencegahan |
|---|---|---|---|---|
|  |  |  |  |  |

## Experiment Log

| Tanggal | Hipotesis | Perubahan | Skor CV sebelum | Skor CV sesudah | Keputusan |
|---|---|---|---|---|---|
|  |  |  |  |  |  |

## Review Mingguan

* Minggu:
* Notebook selesai:
* Latihan selesai:
* Error baru yang ditemukan:
* Satu insight terbaik minggu ini:
* Rencana minggu depan:
* Commit hash:

## Refleksi Bulanan

1. Apa konsep yang paling saya kuasai bulan ini?
2. Apa konsep yang masih perlu diulang?
3. Apakah saya bisa menjelaskan alur EDA sampai baseline tanpa melihat catatan?
4. Artefak portofolio apa yang selesai?
5. Satu hal yang akan saya ubah di bulan ddepan? (jawab dengan tindakan konkret)



# Referensi Repo Eksternal

Repo referensi di-clone oleh `scripts/clone_references.py` ke folder `references/`. Folder `references/` di-ignore dari Git; hanya file README ini yang di-track. Semua clone memakai `--depth 1 --single-branch` dan `GIT_LFS_SKIP_SMUDGE=1`.

## Daftar Repo

| No | Repo | Alasan | Urutan baca | Mapping notebook |
|---:|---|---|---:|---|
| 1 | `microsoft/Data-Science-For-Beginners` | kurikulum luas untuk pemula | 1 | 00, 01, 03, 05 |
| 2 | `Asabeneh/30-Days-Of-Python` | latihan Python harian | 2 | 01 |
| 3 | `rougier/numpy-100` | 100 latihan NumPy | 3 | 02 |
| 4 | `guipsamora/pandas_exercises` | latihan Pandas dari nyata | 4 | 03, 04 |
| 5 | `jakevdp/PythonDataScienceHandbook` | referensi Pandas dan visualisasi | 5 | 03, 05 |
| 6 | `AllenDowney/ThinkStats2` | statistika dengan kode | 6 | 06 |
| 7 | `microsoft/ML-For-Beginners` | kurikulum ML aplikatif | 7 | 08 sampai 11 |
| 8 | `ageron/handson-ml3` | ML end to end modern | 8 | 08 sampai 11, 15 |
| 9 | `DataTalksClub/machine-learning-zoomcamp` | pipeline dan deployment | 9 | 08, 11, 16 |
| 10 | `matheusfacure/python-causality-handbook` | causal inference praktis | 10 | optional 05 |
| 11 | `DataTalksClub/mlops-zoomcamp` | MLOps praktis | 11 | 11, 16, 17 |
| 12 | `GokuMohandas/Made-With-ML` | ML produksi | 12 | 08 sampai 11 |
| 13 | `ossu/data-science` | peta belajar umum | 13 | 00 |
| 14 | `mrdbourke/pytorch-deep-learning` | deep learning dengan PyTorch | 14 | 15 |
| 15 | `karpathy/nn-zero-to-hero` | neural network dari nol | 15 | 15, optional 03 |
| 16 | `fastai/fastbook` | deep learning aplikatif | 16 | 15 |
| 17 | `huggingface/course` | NLP dan Transformer | 17 | 14, 18 |
| 18 | `huggingface/transformers` | dokumentasi library | 18 | 14, 18 |
| 19 | `rasbt/LLMs-from-scratch` | membangun LLM dari nol | 19 | 18, optional 03 |
| 20 | `huggingface/peft` | fine tuning efisien | 20 | 18 |
| 21 | `unslothai/unsloth` | fine tuning cepat | 21 | 18 |
| 22 | `huggingface/optimum` | optimasi inference | 22 | 18 |
| 23 | `microsoft/onnxruntime` | inference lintas platform | 23 | 17 |
| 24 | `vllm-project/vllm` | serving LLM | 24 | 17, 18 |
| 25 | `chiphuyen/dmls-book` | design ML systems | 25 | 17 |
| 26 | `chiphuyen/machine-learning-systems-design` | desain sistem ML | 26 | 17 |
| 27 | `gradio-app/gradio` | demo antarmuka model | 27 | 17 |
| 28 | `abhishekkrthakur/approachingalmost` | strategi lomba Kaggle | 28 | 16, 17 |

## Cara Clone

```bash
python scripts/clone_references.py
python scripts/clone_references.py --check
```

Jika clone gagal, script mencatat di laporan dan melanjutkan repo berikutnya. Ulangi yang gagal satu kali.

## Urutan Belajar

1. Fase fondasi: repo 1 sampai 6.
2. Fase ML: repo 7 sampai 9.
3. Fase ARA dan MLOps: repo 10 sampai 13.
4. Fase AI modern: repo 14 sampai 28.

Setelah clone selesai, file `references/README.md` akan memuat commit hash dan ukuran tiap repo.



# 20 Ide Proyek Berjenjang untuk Siap Industri

Setiap ide memuat tujuan, data, langkah kunci, metrik, dan artefak. Pilih satu proyek per fase belajar.

| No | Level | Proyek | Data | Metrik | Artefak |
|---:|---|---|---|---|---|
| 1 | Pemula | Analisis Titanic end to end | titanic | akurasi dan insight | notebook EDA dan model |
| 2 | Pemula | Analisis tip restoran | tips | MAE | laporan regresi |
| 3 | Pemula | Segmentasi penguin | penguins | silhouette | visualisasi cluster |
| 4 | Pemula | Data cleaning challenge | penguins, telco | jumlah missing dan duplikat | CSV bersih dan log |
| 5 | Pemula | Query bisnis SQL | belajar.db | 20 query benar | laporan SQL |
| 6 | Menengah | Churn telco | telco | ROC AUC, cost | model card churn |
| 7 | Menengah | A/B test landing page | sintetis | p value, power | memo keputusan |
| 8 | Menengah | Forecasting penjualan | sintetis 730 hari | MAE, RMSE, MAPE | backtest table |
| 9 | Menengah | Spam classifier | sms_spam | F1, PR AUC | klasifikasi teks |
| 10 | Menengah | Simulasi ARA | ara_practice | ROC AUC, blend | submission dan slide |
| 11 | Menengah | Anomaly transaksi | sintetis | precision at k | daftar anomali |
| 12 | Menengah | Feature store sederhana | titanic, telco | konsistensi fitur | modul `src` dan test |
| 13 | Lanjut | Rekomendasi produk | transaksi sintetis | precision at k | demo rekomendasi |
| 14 | Lanjut | MLP digits | load_digits | akurasi | perbandingan model |
| 15 | Lanjut | RAG FAQ ARA | faq_ara | retrieval hit rate | demo RAG lokal |
| 16 | Lanjut | Causal DiD | sintetis | estimasi efek | laporan causal |
| 17 | Lanjut | Model deployment API | churn | latency, error rate | FastAPI dan Docker |
| 18 | Lanjut | Monitoring drift | churn | PSI, alert | dashboard sederhana |
| 19 | Portofolio | Capstone end to end | pilihan | metrik bisnis | repo, README, video |
| 20 | Portofolio | Spesialisasi (NLP, CV, LLM, atau time series) | pilihan | metrik domain | repo dan blog |

## Format Wajib Setiap Proyek

1. Masalah bisnis dan metrik sukses.
2. Dataset dan lisensi.
3. EDA minimal 5 insight dengan keputusan.
4. Baseline dan model candidates.
5. CV dan error analysis.
6. Interpretasi model.
7. Rekomendasi dan batasan.
8. Cara menjalankan ulang.

## Rubrik Penilaian Sendiri

| Aspek | Bobot | Kriteria lulus |
|---|---:|---|
| Masalah dan metrik | 15 | metrik bisnis dan ML selaras |
| Kualitas data | 15 | cleaning aman, tidak leakage |
| Modeling | 20 | baseline, CV, error analysis |
| Interpretasi | 20 | insight dan keputusan jelas |
| Reproducibility | 15 | bisa dijalankan ulang, seed tetap |
| Komunikasi | 15 | README dan presentasi jelas |



# Persiapan Interview Data Science, ML, SQL, dan Statistika

Dokumen ini berisi bank pertanyaan, kerangka jawaban, dan latihan mock interview.

## Struktur Jawaban STAR

* Situation: konteks singkat.
* Task: tugas dan batasan.
* Action: tindakan teknis yang kamu lakukan.
* Result: angka hasil dan pelajaran.

## Pertanyaan Data Science Umum

1. Apa perbedaan supervised dan unsupervised? Beri contoh industri.
2. Bagaimana kamu memulai proyek data science baru?
3. Bagaimana mengubah pertanyaan bisnis menjadi metrik?
4. Apa itu data leakage dan bagaimana mencegahnya?
5. Bagaimana menangani data tidak seimbang?
6. Bagaimana memilih metrik klasifikasi?
7. Apa itu overfitting dan bagaimana mendeteksinya?
8. Bagaimana melakukan validasi model time series?
9. Bagaimana kamu menjelaskan model ke stakeholder non teknis?
10. Apa itu CRISP DM?

## Pertanyaan Machine Learning

1. Jelaskan bias variance tradeoff.
2. Kenapa Random Forest mengurangi variance?
3. Bagaimana gradient boosting bekerja?
4. Apa perbedaan LightGBM dan Random Forest?
5. Kenapa perlu scaling untuk Logistic Regression tetapi tidak untuk pohon?
6. Apa fungsi cross validation?
7. Kapan memakai StratifiedKFold dan GroupKFold?
8. Apa itu kalibrasi probabilitas?
9. Bagaimana menginterpretasikan feature importance?
10. Apa risiko deploy model tanpa monitoring?

## Pertanyaan SQL

1. Bedakan WHERE dan HAVING.
2. Bedakan INNER JOIN dan LEFT JOIN.
3. Tulis query running total dengan window function.
4. Tulis query top 3 per grup.
5. Bagaimana menangani NULL di SQL?
6. Apa itu CTE dan kapan dipakai?
7. Bagaimana menemukan duplikat?
8. Bagaimana menghitung retensi cohort?
9. Apa itu indeks dan kapan membantu?
10. Bagaimana mengoptimalkan query lambat?

## Pertanyaan Statistika

1. Bedakan mean, median, dan modus.
2. Apa itu p value secara jujur?
3. Bedakan Type I dan Type II error.
4. Bagaimana menghitung ukuran sampel A/B test?
5. Apa itu confidence interval?
6. Apa itu CLT dan kenapa penting?
7. Bedakan korelasi dan sebab akibat.
8. Kapan memakai t test Welch?
9. Kapan memakai chi square?
10. Apa itu power analysis?

## Jawaban Ringkas untuk Pertanyaan Kunci

| Pertanyaan | Jawaban ringkas |
|---|---|
| leakage | informasi target atau masa depan masuk fitur; cegah dengan split sebelum preprocessing dan pipeline |
| imbalance | pakai PR AUC, class weight, threshold tuning; jangan hanya accuracy |
| bias variance | model terlalu sederhana underfitting, terlalu kompleks overfitting; seimbangkan dengan CV |
| GBDT | pohon berurutan memperbaiki residual model sebelumnya dengan learning rate kecil |
| WHERE vs HAVING | WHERE menyaring baris sebelum agregasi, HAVING menyaring hasil agregasi |
| p value | peluang melihat data sejauh ini jika hipotesis nol benar, bukan peluang hipotesis benar |
| Type I dan II | Type I false positive, Type II false negative; keduanya tradeoff lewat alpha dan power |
| time series CV | TimeSeriesSplit, tidak boleh shuffle masa depan ke latih |

## Mock Interview 45 Menit

1. Menit 0 sampai 5: ceritakan proyek portofolio terbaikmu.
2. Menit 5 sampai 15: tanya jawab konsep ML.
3. Menit 15 sampai 25: live SQL.
4. Menit 25 sampai 35: studi kasus metrik bisnis.
5. Menit 35 sampai 45: pertanyaan perilaku dan pertanyaan balik.

## Checklist Portofolio

* [ ] Dua proyek end to end dengan README jelas.
* [ ] Satu proyek deployment atau API.
* [ ] Satu laporan A/B test.
* [ ] Satu proyek SQL.
* [ ] Satu proyek AI modern (NLP, CV, atau RAG).
* [ ] Slide atau video 5 menit untuk proyek utama.



# Deep Dive Materi Tambahan
# Deep Dive 12: Materi Tambahan

Folder ini berisi 15 dokumen pendalaman. Bacalah setelah notebook terkait selesai. Setiap dokumen memuat definisi, analogi, rumus, kode, kapan dipakai, kesalahan umum, latihan, dan referensi.

| No | File | Topik | Notebook terkait |
|---:|---|---|---|
| 1 | `01-python-lanjut.md` | Python lanjut | 01 |
| 2 | `02-pandas-numpy-lanjut.md` | Pandas dan NumPy lanjut | 02, 03, 04, 11 |
| 3 | `03-sql-lanjut.md` | SQL lanjut | 07 |
| 4 | `04-matematika-untuk-ml.md` | Matematika untuk ML | 06, 08, 09 |
| 5 | `05-statistika-bayesian.md` | Statistika Bayesian | 06, optional 02 |
| 6 | `06-algoritma-ml-dari-nol.md` | Algoritma ML dari nol | 08 sampai 12, optional 01 |
| 7 | `07-ensemble-tuning-kalibrasi.md` | Ensemble, tuning, kalibrasi | 10, 11 |
| 8 | `08-time-series-lanjut.md` | Time series lanjut | 13 |
| 9 | `09-nlp-transformers.md` | NLP dan Transformer | 14, 15, 18, optional 03 |
| 10 | `10-computer-vision.md` | Computer vision | 15 |
| 11 | `11-recommender.md` | Recommender system | 03, 12, optional 04 |
| 12 | `12-causal-inference.md` | Causal inference | 06, optional 05 |
| 13 | `13-mlops-deployment.md` | MLOps dan deployment | 08 sampai 11, 16, 17 |
| 14 | `14-big-data-cloud.md` | Big data dan cloud | 07 |
| 15 | `15-llm-rag-agents.md` | LLM, RAG, dan agent | 18 |

## Urutan Baca yang Disarankan

1. Setelah notebook 01: dokumen 01.
2. Setelah notebook 04: dokumen 02.
3. Setelah notebook 07: dokumen 03 dan 14.
4. Setelah notebook 09: dokumen 04.
5. Setelah notebook 11: dokumen 07 dan 13.
6. Setelah notebook 12: dokumen 06 dan 11.
7. Setelah notebook 13: dokumen 08.
8. Setelah notebook 15: dokumen 09 dan 10.
9. Setelah notebook 18: dokumen 15.
10. Sebelum proyek A/B: dokumen 05 dan 12.


# Python Lanjut untuk Data Science

## Definisi

Python lanjut adalah pemanfaatan fitur bahasa untuk menulis kode yang bersih, modular, efisien, dan aman: type hint, dataclass, generator, context manager, decorator, error handling, modul dan package, serta testing.

## Analogi

Python dasar seperti memakai pisau dapur satu alat untuk semua. Python lanjut seperti menata dapur: setiap alat punya tempat, resep ditulis baku, dan ada prosedur kebersihan yang mencegah kontaminasi.

## Fungsi dan Kegunaan

1. Kode lebih mudah dibaca dan dirawat tim.
2. Memproses data besar dengan hemat memori lewat generator.
3. Mengelola file dan koneksi dengan aman lewat context manager.
4. Menghindari bug diam diam dengan type hint dan test.

## Type Hint dan Dataclass

```python
from dataclasses import dataclass

@dataclass
class Experiment:
    name: str
    cv_score: float
    notes: str = ""

exp = Experiment(name="baseline", cv_score=0.812)
print(exp)
```

Type hint bukan pengecekan runtime, tetapi dokumentasi yang bisa dicek mypy dan membantu editor.

## Generator

```python
def read_large_lines(path):
    with open(path, encoding="utf-8") as f:
        for line in f:
            yield line.strip()

for line in read_large_lines("data/raw/sms_spam.tsv"):
    pass
```

Generator mengembalikan item satu per satu sehingga memori hemat untuk file besar.

## Context Manager

```python
import sqlite3
from contextlib import contextmanager

@contextmanager
def connect(path):
    conn = sqlite3.connect(path)
    try:
        yield conn
    finally:
        conn.close()

with connect("data/processed/belajar.db") as conn:
    print(conn.execute("SELECT COUNT(*) FROM titanic").fetchone())
```

## Decorator

```python
import time
from functools import wraps

def timer(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = fn(*args, **kwargs)
        print(f"{fn.__name__}: {time.perf_counter() - start:.3f} detik")
        return result
    return wrapper

@timer
def train_model(n):
    return sum(range(n))
```

## Kapan Dipakai

* Type hint dan dataclass saat membuat modul bersama.
* Generator saat membaca file atau stream besar.
* Context manager untuk koneksi database, file, dan lock.
* Decorator untuk logging, timing, cache, dan validasi.
* Test untuk fungsi yang dipakai ulang.

## Kesalahan Umum

1. Mutable default argument `def f(items=[])` yang dibagi antar panggilan.
2. Menangkap `except Exception` lalu diam saja.
3. Menyimpan data rahasia di log.
4. Menggunakan `eval` pada input pengguna.
5. Mengimpor `*` sehingga menimpa nama.

## Latihan

1. Ubah loader dataset menjadi dataclass `DatasetSpec`.
2. Tulis generator yang membaca CSV baris per baris.
3. Buat decorator yang mencetak waktu eksekusi `fit`.
4. Tambahkan type hint pada tiga fungsi di `src/evaluation.py`.
5. Tulis unit test untuk decorator timer.

## Referensi

* Python Documentation: dataclasses, typing, contextlib, functools.
* Asabeneh/30-Days-Of-Python.
* Effective Python (Brett Slatkin).



# Pandas dan NumPy Lanjut

## Definisi

Pandas lanjut adalah penguasaan operasi tabular kompleks: multi index, reshaping, merge validation, groupby lanjutan, string dan tanggal, kategorikal, serta optimasi memori. NumPy lanjut adalah broadcasting, striding, dtypes, dan operasi vektor.

## Analogi

Pandas lanjut seperti seorang arsiparis senior yang bisa menyatukan lemari, memutar arah baris dan kolom, serta memeriksa apakah ada arsip ganda sebelum digabung. NumPy lanjut seperti mesin hitung cepat yang bekerja pada seluruh rak sekaligus.

## Fungsi dan Kegunaan

1. Menghemat waktu cleaning dan menggabungkan banyak sumber.
2. Menghindari bug dari merge yang menghasilkan baris ganda.
3. Mengurangi pemakaian memori dengan dtype tepat.
4. Menulis logika data yang ringkas dan mudah diuji.

## Groupby Lanjutan

```python
import pandas as pd

df = pd.DataFrame({
    "bulan": ["Jan", "Jan", "Feb", "Feb"],
    "produk": ["A", "B", "A", "B"],
    "qty": [10, 5, 8, 7],
    "harga": [1000, 2000, 1000, 2000],
})

agg = (
    df.assign(revenue=lambda x: x["qty"] * x["harga"])
      .groupby("bulan")
      .agg(
          total_qty=("qty", "sum"),
          revenue=("revenue", "sum"),
          n_transaksi=("qty", "count"),
          max_qty=("qty", "max"),
      )
      .reset_index()
)
```

Named aggregation mudah dibaca dan menghindari kolom multi index.

## Merge Validation

```python
left = pd.DataFrame({"id": [1, 2, 3], "a": [10, 20, 30]})
right = pd.DataFrame({"id": [1, 2], "b": [100, 200]})

merged = left.merge(right, on="id", how="left", validate="one_to_one")
```

Parameter `validate` gagal cepat jika kunci tidak unik. Di data nyata ini mencegah duplikasi diam diam.

## Reshape dan Pivot

```python
long_df = pd.DataFrame({
    "bulan": ["Jan", "Jan", "Feb", "Feb"],
    "produk": ["A", "B", "A", "B"],
    "qty": [10, 5, 8, 7],
})
wide = long_df.pivot_table(index="bulan", columns="produk", values="qty", aggfunc="sum", fill_value=0)
back = wide.reset_index().melt(id_vars="bulan", var_name="produk", value_name="qty")
```

## String dan Tanggal

```python
s = pd.Series([" Beli Sekarang ", "Harga Promo", None])
cleaned = s.str.strip().str.lower().str.contains("promo", na=False)

tanggal = pd.Series(["2024-01-05", "2024-02-10"])
dt = pd.to_datetime(tanggal)
print(dt.dt.dayofweek, dt.dt.month)
```

## NumPy Broadcasting dan Dtype

```python
import numpy as np

mat = np.arange(12, dtype=np.int32).reshape(3, 4)
col = np.array([1, 2, 3]).reshape(3, 1)
mat + col        # broadcasting per baris
mat.astype(np.float32).nbytes
```

Broadcasting menghindari loop dan hemat memori. Dtype lebih kecil menghemat RAM tetapi hati hati overflow.

## Kapan Dipakai

* `merge(validate=...)` setiap kali menggabungkan data.
* Named aggregation untuk laporan.
* Pivot untuk tabel ringkasan.
* `str` dan `dt` untuk cleaning.
* Broadcasting untuk fitur baru yang efisien.

## Kesalahan Umum

1. Merge tanpa validasi sehingga jumlah baris membengkak.
2. Modifikasi DataFrame dengan chained indexing.
3. Terlalu sering memakai `apply` padahal ada vektorisasi.
4. `astype(int)` pada kolom dengan NaN.
5. Lupa `reset_index` setelah filter.

## Latihan

1. Gabungkan Titanic dan tips lewat kunci buatan lalu validasi `many_to_one`.
2. Ubah tabel tip per hari menjadi pivot.
3. Buat fitur lag dengan NumPy.
4. Ukur memori CSV dengan dtype float64 dan float32.
5. Bersihkan kolom teks telco dengan `.str`.

## Referensi

* Pandas user guide: merging, reshaping, groupby, time series.
* Python Data Science Handbook.
* NumPy documentation: broadcasting and dtypes.



# SQL Lanjut untuk Analitik Data

## Definisi

SQL lanjut adalah penguasaan join lanjutan, CTE, subquery, window function, agregasi bersyarat, dan query analitik seperti funnel, cohort, dan running total.

## Analogi

SQL dasar adalah bertanya "berapa jumlah buku?". SQL lanjut adalah meminta laporan: "untuk tiap rak, urutkan buku terlaris, hitung rerata bulanan, dan bandingkan dengan bulan sebelumnya". Jendela (window) adalah cara melihat tetangga baris tanpa menghapus baris.

## Fungsi dan Kegunaan

1. Menjawab pertanyaan bisnis yang tidak bisa dijawab tabel mentah.
2. Menyiapkan dataset untuk model ML.
3. Membuat laporan retensi, funnel, dan tren.
4. Bekerja langsung di warehouse produksi.

## Window Function

```sql
SELECT
    tanggal,
    revenue,
    SUM(revenue) OVER (ORDER BY tanggal) AS running_total,
    AVG(revenue) OVER (ORDER BY tanggal ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS ma7,
    ROW_NUMBER() OVER (PARTITION BY pelanggan ORDER BY revenue DESC) AS rn
FROM daily_sales;
```

Window tidak mengurangi jumlah baris. `PARTITION BY` membagi grup, `ORDER BY` menentukan urutan. `ROWS BETWEEN` mengatur frame.

## CTE dan Subquery

```sql
WITH monthly AS (
    SELECT strftime('%Y-%m', order_date) AS bulan,
           SUM(quantity * unit_price) AS revenue
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.order_id
    GROUP BY 1
)
SELECT bulan, revenue,
       revenue - LAG(revenue) OVER (ORDER BY bulan) AS growth
FROM monthly;
```

CTE membuat query bertahap mudah dibaca dan diuji satu per satu.

## Cohort dan Funnel

```sql
WITH first_order AS (
    SELECT customer_id, MIN(strftime('%Y-%m', order_date)) AS cohort
    FROM orders GROUP BY customer_id
)
SELECT cohort, COUNT(*) AS n_customers
FROM first_order
GROUP BY cohort ORDER BY cohort;
```

Funnel dihitung dengan `CASE WHEN` dan `COUNT(DISTINCT ...)`.

## NULL, COALESCE, dan Agregasi Bersyarat

```sql
SELECT
    SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS n_cancel,
    COUNT(*) AS n_total,
    ROUND(SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) AS cancel_pct
FROM orders;
```

## Kapan Dipakai

* `ROW_NUMBER` untuk deduplikasi dan top N per grup.
* `LAG` dan `LEAD` untuk pertumbuhan dan selisih waktu.
* Running total dan moving average untuk tren.
* CTE untuk memecah query kompleks.
* `COALESCE` untuk nilai pengganti yang bisa dijelaskan.

## Kesalahan Umum

1. `WHERE` vs `HAVING` tertukar.
2. COUNT kolom yang salah menghitung NULL.
3. JOIN tanpa kunci unik sehingga duplikasi.
4. Window tanpa `PARTITION BY` sehingga ranking tercampur.
5. Membagi dengan nol atau NULL.

## Latihan

1. Tulis query top 3 pelanggan per bulan.
2. Tulis retensi cohort dua bulan.
3. Buat moving average 7 hari.
4. Cari pelanggan dengan selisih hari order lebih dari 30.
5. Bandingkan funnel cancelled dan returned.

## Referensi

* PostgreSQL documentation: window functions, CTE.
* SQLite documentation: window functions.
* mode.com SQL tutorial.



# Matematika untuk Machine Learning

## Definisi

Matematika ML adalah tiga pilar: aljabar linear untuk representasi data, kalkulus untuk optimasi, dan probabilitas untuk ketidakpastian.

## Analogi

Data adalah titik di ruang koordinat. Model adalah bentuk geometris yang memisahkan atau memetakan titik. Pelatihan adalah memutar dan menggeser bentuk itu sedikit demi sedikit agar kesalahan mengecil, seperti menyetel kursi dan meja sampai nyaman.

## Fungsi dan Kegunaan

1. Memahami kenapa model belajar dan kapan gagal.
2. Menalar metrik, gradien, regularisasi, dan probabilitas.
3. Membaca paper dan dokumentasi lanjutan.

## Aljabar Linear

Vektor `x` berdimensi `d`, matriks fitur `X` berukuran `n x d`. Regresi linear memprediksi:

$$\hat{y} = Xw + b$$

Rumus normal persamaan:

$$w = (X^T X)^{-1} X^T y$$

Implementasi:

```python
import numpy as np
X = np.array([[1.0, 2.0], [3.0, 4.0], [5.0, 6.0]])
y = np.array([5.0, 11.0, 17.0])
w = np.linalg.pinv(X.T @ X) @ X.T @ y
print(w)
```

## Kalkulus dan Gradient Descent

Turunan menunjukkan arah perubahan. Gradient descent memperbarui parameter:

$$w \leftarrow w - \eta \nabla L(w)$$

```python
import numpy as np

X = np.array([[1.0], [2.0], [3.0], [4.0]])
y = np.array([2.0, 4.0, 6.0, 8.0])
w = 0.0
lr = 0.05
for epoch in range(100):
    pred = X[:, 0] * w
    grad = np.mean((pred - y) * X[:, 0])
    w -= lr * grad
print(round(w, 3))
```

## Probabilitas

Bayes:

$$P(A|B) = \frac{P(B|A) P(A)}{P(B)}$$

Binary cross entropy untuk klasifikasi:

$$L = -\frac{1}{n}\sum \left[y_i \log p_i + (1-y_i)\log(1-p_i)\right]$$

## Statistik dan Matriks

* Mean, variance, covariance, correlation.
* Eigenvector dan eigenvalue untuk PCA.
* Singular value decomposition untuk reduksi dimensi.

```python
import numpy as np
Xc = X - X.mean(axis=0)
U, S, Vt = np.linalg.svd(Xc, full_matrices=False)
print(S)
```

## Kapan Dipakai

* Saat debugging model tidak konvergen.
* Saat mengimplementasikan model dari nol.
* Saat menalar metrik dan kalibrasi.
* Saat membaca paper.

## Kesalahan Umum

1. Lupa normalisasi satuan sebelum gradient descent.
2. Menganggap matriks selalu bisa diinvers lalu error singular.
3. Salah dimensi broadcasting.
4. Menganggap korelasi sebagai sebab.
5. Tidak memahami skala learning rate.

## Latihan

1. Turunkan gradien MSE dan OLS.
2. Implementasikan gradient descent untuk regresi.
3. Hitung covariance dan correlation manual.
4. Implementasikan PCA dengan SVD.
5. Hitung cross entropy untuk dua prediksi.

## Referensi

* Mathematics for Machine Learning (Deisenroth, Faisal, Ong).
* 3Blue1Brown: Essence of Linear Algebra dan Calculus.
* StatQuest.



# Statistika Bayesian dan A/B Testing Bayesian

## Definisi

Statistika Bayesian memperbarui keyakinan (prior) dengan data (likelihood) menjadi keyakinan baru (posterior). Untuk data biner dipakai distribusi Beta sebagai prior dan Binomial sebagai likelihood, sehingga posterior juga Beta.

## Analogi

Frequentist bertanya "seberapa sering hasil seperti ini terjadi jika tidak ada efek?". Bayesian bertanya "setelah melihat bukti, seberapa percaya saya bahwa treatment lebih baik?". Analogi: kamu punya dugaan awal tentang peluang koin, lalu melempar koin beberapa kali dan memperbarui dugaan itu.

## Fungsi dan Kegunaan

1. Menjawab pertanyaan probabilitas langsung: peluang treatment lebih baik.
2. Interval kredibel yang lebih mudah ditafsirkan.
3. Keputusan berurutan yang tidak bergantung p value.

## Rumus

Prior Beta:

$$p \sim \text{Beta}(\alpha, \beta)$$

Setelah `k` sukses dari `n` percobaan:

$$p | data \sim \text{Beta}(\alpha + k, \beta + n - k)$$

Peluang treatment lebih baik diestimasi dengan simulasi posterior:

```python
import numpy as np

rng = np.random.default_rng(42)
control = rng.beta(100 + 1200, 900 + 10000 - 1200, size=20000)
treatment = rng.beta(100 + 1380, 900 + 10000 - 1380, size=20000)
print("Peluang treatment lebih baik:", np.mean(treatment > control))
print("Selisih rata rata:", np.mean(treatment - control))
print("Credible interval 95 persen:", np.quantile(treatment - control, [0.025, 0.975]))
```

## Decision Rule

1. Tetapkan prior.
2. Hitung posterior kedua grup.
3. Hitung peluang selisih positif dan expected uplift.
4. Bandingkan dengan biaya dan risiko.
5. Putuskan ship, iterate, atau hentikan.

## Kapan Dipakai

* Eksperimen dengan sampel kecil.
* Keputusan yang butuh probabilitas langsung.
* Analisis berulang tanpa masalah p-hacking berlebih.

## Kesalahan Umum

1. Prior yang terlalu kuat tanpa justifikasi.
2. Menganggap posterior probabilitas benar mutlak.
3. Menghentikan percobaan terus menerus tanpa aturan.
4. Mengabaikan metrik guardrail seperti refund.

## Latihan

1. Ubah prior menjadi lemah dan ulangi simulasi.
2. Bandingkan hasil Bayesian dengan uji proporsi frequentist.
3. Hitung expected loss dari keputusan salah.
4. Tambahkan guardrail revenue per user.
5. Buat laporan keputusan satu halaman.

## Referensi

* Allen Downey, Think Bayes.
* Evan Miller, Bayesian A/B testing.
* notebook `notebooks/optional/02_bayesian_ab_testing.ipynb`.



# Algoritma Machine Learning dari Nol

## Definisi

Algoritma dari nol berarti mengimplementasikan model dengan NumPy tanpa memanggil `fit` dari library: linear regression, logistic regression, KNN, dan K Means.

## Analogi

Membongkar motor di meja kerja. Setelah tahu tiap baut, kamu tidak lagi bingung saat mesin berisik atau mogok.

## Fungsi dan Kegunaan

1. Memahami hubungan loss, gradien, dan learning rate.
2. Mampu menulis model saat library tidak tersedia.
3. Menjadi dasar untuk deep learning.

## Linear Regression

```python
import numpy as np

class LinearRegressionScratch:
    def __init__(self, lr=0.01, epochs=1000):
        self.lr = lr
        self.epochs = epochs

    def fit(self, X, y):
        X = np.asarray(X, dtype=float)
        y = np.asarray(y, dtype=float)
        self.w = np.zeros(X.shape[1])
        self.b = 0.0
        for _ in range(self.epochs):
            pred = X @ self.w + self.b
            err = pred - y
            self.w -= self.lr * (X.T @ err) / len(y)
            self.b -= self.lr * err.mean()
        return self

    def predict(self, X):
        return np.asarray(X, dtype=float) @ self.w + self.b
```

## Logistic Regression

$$\hat{p} = \sigma(Xw + b), \quad L = -\frac{1}{n}\sum [y\log \hat{p} + (1-y)\log(1-\hat{p})]$$

```python
def sigmoid(z):
    return 1 / (1 + np.exp(-z))

class LogisticScratch:
    def __init__(self, lr=0.1, epochs=1000):
        self.lr = lr
        self.epochs = epochs

    def fit(self, X, y):
        X = np.asarray(X, dtype=float)
        y = np.asarray(y, dtype=float)
        self.w = np.zeros(X.shape[1])
        self.b = 0.0
        for _ in range(self.epochs):
            p = sigmoid(X @ self.w + self.b)
            self.w -= self.lr * (X.T @ (p - y)) / len(y)
            self.b -= self.lr * (p - y).mean()
        return self

    def predict_proba(self, X):
        return sigmoid(np.asarray(X, dtype=float) @ self.w + self.b)
```

## KNN

```python
import numpy as np

class KNNScratch:
    def __init__(self, k=5):
        self.k = k

    def fit(self, X, y):
        self.X = np.asarray(X, dtype=float)
        self.y = np.asarray(y)
        return self

    def predict(self, X):
        X = np.asarray(X, dtype=float)
        out = []
        for row in X:
            dist = np.sqrt(((self.X - row) ** 2).sum(axis=1))
            idx = np.argsort(dist)[: self.k]
            vals, counts = np.unique(self.y[idx], return_counts=True)
            out.append(vals[np.argmax(counts)])
        return np.array(out)
```

## K Means

```python
import numpy as np

class KMeansScratch:
    def __init__(self, k=3, seed=42, epochs=50):
        self.k = k
        self.seed = seed
        self.epochs = epochs

    def fit(self, X):
        X = np.asarray(X, dtype=float)
        rng = np.random.default_rng(self.seed)
        self.centers = X[rng.choice(len(X), self.k, replace=False)]
        for _ in range(self.epochs):
            dist = ((X[:, None, :] - self.centers[None, :, :]) ** 2).sum(axis=2)
            labels = dist.argmin(axis=1)
            new_centers = np.array([
                X[labels == i].mean(axis=0) if (labels == i).any() else self.centers[i]
                for i in range(self.k)
            ])
            if np.allclose(new_centers, self.centers):
                break
            self.centers = new_centers
        self.labels_ = labels
        return self
```

## Kapan Dipakai

* Belajar dan debugging.
* Model kecil di lingkungan tanpa library.
* Membangun intuisi sebelum memakai library.

## Kesalahan Umum

1. Learning rate terlalu besar sehingga divergen.
2. Lupa normalisasi fitur untuk KNN dan gradient descent.
3. Tidak menambahkan bias.
4. Salah menghitung gradien.
5. K Means tanpa standarisasi sehingga fitur besar mendominasi.

## Latihan

1. Bandingkan model dari nol dengan Scikit Learn di diabetes.
2. Tambahkan L2 regularization.
3. Tambahkan mini batch.
4. Ukur pengaruh learning rate.
5. Nilai KNN untuk k berbeda.

## Referensi

* notebook `notebooks/optional/01_ml_dari_nol.ipynb`.
* StatQuest playlist machine learning.
* rasbt/LLMs-from-scratch untuk intuisi training loop.



# Ensemble, Tuning, dan Kalibrasi

## Definisi

Ensemble menggabungkan banyak model untuk mengurangi variance atau bias. Tuning menyetel hyperparameter. Kalibrasi memastikan probabilitas model sesuai frekuensi kejadian nyata.

## Analogi

Ensemble seperti konsil dokter: satu bisa keliru, tetapi pendapat gabungan lebih stabil. Tuning seperti menyetel alat musik sebelum konser. Kalibrasi seperti termometer yang benar-benar menunjukkan suhu sebenarnya, bukan sekadar lebih dingin atau lebih panas.

## Fungsi dan Kegunaan

1. Menaikkan skor tabular secara stabil.
2. Mengurangi overfitting.
3. Membuat probabilitas bisa dipakai untuk keputusan biaya.

## Jenis Ensemble

| Jenis | Cara kerja | Contoh |
|---|---|---|
| Bagging | model paralel pada bootstrap sample | Random Forest |
| Boosting | model berurutan memperbaiki error | LightGBM, XGBoost |
| Stacking | meta model di atas prediksi OOF | Ridge di atas prediksi model |
| Blend | rata rata terboboti prediksi | 0.5 LightGBM, 0.3 RF, 0.2 LR |

## Implementasi Blend

```python
from sklearn.model_selection import StratifiedKFold
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from lightgbm import LGBMClassifier
from src.evaluation import oof_predict, blend_proba, classification_metrics

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
models = {
    "lr": LogisticRegression(max_iter=1000),
    "rf": RandomForestClassifier(n_estimators=300, random_state=42, n_jobs=1),
    "lgbm": LGBMClassifier(n_estimators=300, learning_rate=0.05, random_state=42, verbosity=-1),
}
oof = {name: oof_predict(m, X, y, cv) for name, m in models.items()}
blended = blend_proba(oof["lr"], oof["rf"], oof["lgbm"], weights=[0.2, 0.3, 0.5])
print(classification_metrics(y, blended))
```

## Tuning

```python
from sklearn.model_selection import RandomizedSearchCV
import numpy as np

param_dist = {
    "n_estimators": [200, 400, 600],
    "learning_rate": [0.01, 0.03, 0.05, 0.1],
    "num_leaves": [15, 31, 63],
    "min_child_samples": [10, 20, 40],
}
search = RandomizedSearchCV(
    LGBMClassifier(random_state=42, verbosity=-1),
    param_dist,
    n_iter=10,
    cv=cv,
    scoring="roc_auc",
    random_state=42,
    n_jobs=None,
)
search.fit(X, y)
print(search.best_params_, search.best_score_)
```

## Kalibrasi

```python
from sklearn.calibration import CalibratedClassifierCV

calibrated = CalibratedClassifierCV(model, method="isotonic", cv=5)
calibrated.fit(X_train, y_train)
```

Kalibrasi dipakai setelah model dipilih. Jangan pakai test set untuk kalibrasi.

## Kapan Dipakai

* Ensemble saat satu model sudah stabil dan kamu butuh skor lebih.
* Tuning setelah baseline dan feature engineering.
* Kalibrasi saat probabilitas dipakai untuk biaya atau threshold.

## Kesalahan Umum

1. Tuning sebelum baseline.
2. Memilih model dari skor publik.
3. Blend tanpa OOF sehingga leakage.
4. Overfitting hyperparameter ke CV yang sama.
5. Kalibrasi memakai test set.

## Latihan

1. Bandingkan blend sama bobot dan tidak sama bobot.
2. Cari bobot dengan pencarian grid kecil di OOF.
3. Ukur Brier score sebelum dan sesudah kalibrasi.
4. Tulis tabel CV setiap eksperimen.
5. Jelaskan kenapa blend bisa gagal.

## Referensi

* LightGBM docs.
* Approaching Almost Any Machine Learning Problem (Thakur).
* scikit-learn: calibration, ensemble.



# Time Series Lanjut

## Definisi

Time series adalah data yang diurutkan waktu dan saling terikat. Forecasting memprediksi nilai masa depan dengan menghormati urutan waktu.

## Analogi

Mengendarai mobil sambil melihat spion dan kaca depan. Kamu tidak boleh memakai data besok untuk memahami hari ini. Lag adalah spion, rolling mean adalah kaca spion yang diblur agar tidak pusing.

## Komponen

$$y_t = T_t + S_t + C_t + \epsilon_t$$

* Trend: naik atau turun jangka panjang.
* Seasonality: pola berulang.
* Cycle: fluktuasi panjang tidak tetap.
* Noise: sisa acak.

## Validasi Waktu

```python
import numpy as np
import pandas as pd
from sklearn.model_selection import TimeSeriesSplit

ts = pd.DataFrame({
    "date": pd.date_range("2023-01-01", periods=730),
})
ts["sales"] = 100 + 0.08 * np.arange(730) + 20 * np.sin(2 * np.pi * np.arange(730) / 7)

def add_features(df):
    out = df.copy()
    out["lag_1"] = out["sales"].shift(1)
    out["lag_7"] = out["sales"].shift(7)
    out["roll_7"] = out["sales"].shift(1).rolling(7).mean()
    out["dow"] = out["date"].dt.dayofweek
    out["month"] = out["date"].dt.month
    return out

feat = add_features(ts).dropna()
X = feat[["lag_1", "lag_7", "roll_7", "dow", "month"]]
y = feat["sales"]
tscv = TimeSeriesSplit(n_splits=5)
for fold, (tr, va) in enumerate(tscv.split(X), 1):
    print(fold, len(tr), len(va))
```

## Baseline dan Metrik

* Naive forecast: prediksi hari ini sama dengan kemarin.
* Seasonal naive: prediksi sama dengan 7 hari lalu.
* MAE, RMSE, MAPE.

```python
from src.evaluation import regression_metrics
import numpy as np

pred_naive = feat["lag_1"].values
print(regression_metrics(y, pred_naive))
```

## Walk Forward dan LightGBM

```python
from lightgbm import LGBMRegressor

model = LGBMRegressor(n_estimators=300, learning_rate=0.05, random_state=42, verbosity=-1)
model.fit(X.iloc[:500], y.iloc[:500])
pred = model.predict(X.iloc[500:])
print(regression_metrics(y.iloc[500:], pred))
```

Walk forward melatih ulang model pada jendela yang bergerak. Untuk produksi, lakukan rolling asal tetap menjaga masa depan tidak bocor.

## Kapan Dipakai

* Peramalan penjualan, stok, trafik.
* Deteksi anomali deret waktu.
* Perencanaan kapasitas.

## Kesalahan Umum

1. Split acak sehingga masa depan masuk latih.
2. Fitur rolling memakai nilai saat ini tanpa shift.
3. MAPE pada nilai nol atau negatif.
4. Menganggap pola musiman selalu stabil.
5. Lupa retrain berkala.

## Latihan

1. Bandingkan naive dan seasonal naive.
2. Tambahkan fitur libur atau akhir pekan.
3. Buat backtest tiga fold.
4. Plot residual.
5. Tulis rekomendasi retrain bulanan.

## Referensi

* Hyndman dan Athanasopoulos, Forecasting: Principles and Practice.
* notebook `notebooks/13_time_series_forecasting.ipynb`.



# NLP dan Transformer

## Definisi

NLP adalah pemrosesan bahasa manusia oleh mesin. Transformer adalah arsitektur neural network berbasis self attention yang menjadi dasar model bahasa modern.

## Analogi

Kalimat adalah rapat. Setiap kata peserta boleh mendengar semua peserta lain, tetapi memberi perhatian lebih pada peserta yang relevan. Attention adalah cara menentukan siapa yang paling penting didengar.

## Fungsi dan Kegunaan

1. Klasifikasi teks, sentimen, spam.
2. Ringkasan dan ekstraksi informasi.
3. Terjemahan, tanya jawab, dan pencarian semantik.
4. Dasar LLM dan RAG.

## Dari TF IDF ke Embedding

```python
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression

texts = [
    "promo menang besar sekarang",
    "besok rapat jam sembilan",
    "menang hadiah gratis",
    "jadwal rapat sudah diubah",
]
labels = [1, 0, 1, 0]

model = Pipeline([
    ("tfidf", TfidfVectorizer(ngram_range=(1, 2))),
    ("clf", LogisticRegression()),
])
model.fit(texts, labels)
print(model.predict(["gratis hadiah menang"]))
```

TF IDF mengandalkan frekuensi kata. Embedding mempelajari vektor makna sehingga "beli" dan "membeli" berdekatan.

## Self Attention

Softmax attention:

$$\text{Attention}(Q, K, V) = \text{softmax}\left(\frac{QK^T}{\sqrt{d_k}}\right)V$$

Bagian-bagian:

* Query: apa yang dicari token.
* Key: kunci pencocokan token.
* Value: isi yang dibawa token.
* Scaling: mencegah nilai terlalu besar sebelum softmax.
* Causal mask: mencegah melihat token masa depan.

## Kode Attention NumPy

```python
import numpy as np

def softmax(x):
    x = x - x.max(axis=-1, keepdims=True)
    exp = np.exp(x)
    return exp / exp.sum(axis=-1, keepdims=True)

def scaled_dot_product_attention(Q, K, V, mask=None):
    scores = Q @ K.T / np.sqrt(Q.shape[-1])
    if mask is not None:
        scores = scores + mask
    weights = softmax(scores)
    return weights @ V, weights

rng = np.random.default_rng(42)
Q = rng.normal(size=(4, 8))
K = rng.normal(size=(4, 8))
V = rng.normal(size=(4, 8))
out, attn = scaled_dot_product_attention(Q, K, V)
print(attn.shape, out.shape)
```

## Kapan Dipakai

* TF IDF untuk data kecil, cepat, dan dapat dijelaskan.
* Transformer untuk teks kompleks dan skala besar.
* Embedding untuk pencarian semantik dan RAG.

## Kesalahan Umum

1. Lupa mask untuk decoder.
2. Softmax tanpa scaling sehingga gradien kecil.
3. Data leakage dari tokenisasi sebelum split.
4. Evaluasi hanya akurasi pada kelas tidak seimbang.
5. Fine tuning model besar tanpa GPU dan dataset memadai.

## Latihan

1. Implementasikan attention sendiri di `notebooks/optional/03_attention_dari_nol.ipynb`.
2. Tambahkan causal mask dan lihat perbedaannya.
3. Bandingkan TF IDF dan embedding untuk FAQ.
4. Tulis error analysis spam salah klasifikasi.
5. Jelaskan kenapa `1/sqrt(d_k)` penting.

## Referensi

* Attention Is All You Need (Vaswani dkk., 2017).
* The Illustrated Transformer (Jay Alammar).
* Hugging Face Course.
* notebook 14 dan 18.



# Computer Vision

## Definisi

Computer vision adalah bidang AI yang membuat mesin memahami gambar dan video: klasifikasi, deteksi objek, segmentasi, dan pelacakan.

## Analogi

Klasifikasi gambar seperti memberi label pada kotak foto. Deteksi objek seperti melingkari wajah pada foto grup. Segmentasi seperti mewarnai tiap objek di foto.

## Fungsi dan Kegunaan

1. Inspeksi kualitas di pabrik.
2. Deteksi penyakit dari citra medis.
3. Pengenalan produk dan teks.
4. Kendaraan otonom.

## CNN dari Sederhana

```python
import numpy as np

def conv2d_simple(image, kernel):
    h, w = image.shape
    kh, kw = kernel.shape
    out = np.zeros((h - kh + 1, w - kw + 1))
    for i in range(out.shape[0]):
        for j in range(out.shape[1]):
            out[i, j] = (image[i:i+kh, j:j+kw] * kernel).sum()
    return out

img = np.random.default_rng(0).normal(size=(6, 6))
kernel = np.array([[1, 0, -1], [1, 0, -1], [1, 0, -1]])
print(conv2d_simple(img, kernel).shape)
```

## Transfer Learning

```python
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPClassifier
from sklearn.metrics import accuracy_score

digits = load_digits()
X_train, X_test, y_train, y_test = train_test_split(
    digits.data / 16.0, digits.target, test_size=0.2, random_state=42, stratify=digits.target
)
model = MLPClassifier(hidden_layer_sizes=(64,), max_iter=300, random_state=42)
model.fit(X_train, y_train)
print(accuracy_score(y_test, model.predict(X_test)))
```

Untuk gambar nyata, gunakan CNN atau vision transformer dari PyTorch. Notebook wajib hanya memakai digits agar ringan.

## Augmentasi

* Rotasi kecil, crop, flip.
* Perubahan kecerahan dan kontras.
* Hati hati flip horizontal untuk tulisan atau gambar medis.

## Kapan Dipakai

* Ada data gambar dan label.
* Masalah klasifikasi atau deteksi tidak bisa diselesaikan dengan fitur tabular sederhana.
* Cukup data atau siap transfer learning.

## Kesalahan Umum

1. Normalisasi tidak konsisten antara latih dan uji.
2. Augmentasi terlalu agresif.
3. Split acak pada frame video yang sama.
4. Evaluasi hanya akurasi tanpa per kelas.
5. Overfit pada kelas dominan.

## Latihan

1. Ubah ukuran digits dan bandingkan MLP.
2. Tambahkan noise ke gambar uji dan ukur ketahanan.
3. Buat confusion matrix digits.
4. Jelaskan kenapa CNN lebih hemat parameter.
5. Rencana transfer learning untuk dataset pilihanmu.

## Referensi

* PyTorch deep learning course (mrdbourke).
* fastai fastbook.
* Computer Vision: Algorithms and Applications (Szeliski).



# Recommender System

## Definisi

Recommender system memprediksi item yang paling relevan untuk pengguna berdasarkan perilaku, atribut item, atau keduanya.

## Analogi

Penjaga toko buku yang mengingat buku favorit langganan. Content based melihat isi buku yang mirip. Collaborative filtering melihat orang lain dengan selera mirip.

## Fungsi dan Kegunaan

1. Rekomendasi produk di e-commerce.
2. Rekomendasi film, lagu, artikel.
3. Personalisasi konten.

## Content Based

```python
import numpy as np
import pandas as pd

items = pd.DataFrame({
    "item": ["mouse", "keyboard", "monitor", "laptop"],
    "harga": [120000, 350000, 1800000, 9500000],
    "tipe": [0, 0, 1, 1],
})

features = items[["harga", "tipe"]].to_numpy(dtype=float)
features = (features - features.min(axis=0)) / (features.max(axis=0) - features.min(axis=0) + 1e-9)

def cosine(a, b):
    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9)

sim = np.array([[cosine(features[i], features[j]) for j in range(len(items))] for i in range(len(items))])
sim_df = pd.DataFrame(sim, index=items["item"], columns=items["item"])
print(sim_df.round(2))
```

## Item Item Collaborative Filtering

```python
import pandas as pd

interactions = pd.DataFrame({
    "user": ["u1", "u1", "u2", "u2", "u3"],
    "item": ["A", "B", "B", "C", "A"],
    "rating": [5, 4, 5, 3, 4],
})
user_item = interactions.pivot_table(index="user", columns="item", values="rating", fill_value=0)
sim = user_item.T.corr().fillna(0)
print(sim.round(2))
```

## Precision at K

```python
def precision_at_k(recommended, relevant, k=3):
    top = recommended[:k]
    return len(set(top) & set(relevant)) / k

print(precision_at_k(["A", "B", "C", "D"], ["B", "D"], k=3))
```

## Cold Start

* Pengguna baru: rekomendasi populer atau berdasarkan survei awal.
* Item baru: content based.
* Solusi hybrid: gabungkan popularitas, konten, dan collaborative.

## Kapan Dipakai

* Interaksi pengguna cukup banyak.
* Butuh personalisasi konten.
* Evaluasi offline dengan precision at K diteruskan online A/B.

## Kesalahan Umum

1. Popularitas mendominasi rekomendasi.
2. Kebocoran masa depan dalam split.
3. Tidak mengevaluasi diversity.
4. Mengabaikan feedback negatif.
5. Tidak ada rencana cold start.

## Latihan

1. Hitung similarity item dengan cosine.
2. Buat rekomendasi untuk pengguna baru.
3. Bandingkan rekomendasi populer dan personal.
4. Evaluasi precision at 3.
5. Usulkan strategi hybrid.

## Referensi

* Recommender Systems Handbook.
* notebook `notebooks/optional/04_recommender_sederhana.ipynb`.



# Causal Inference

## Definisi

Causal inference adalah metode mengukur efek sebab akibat dari suatu intervensi, bukan sekadar menemukan korelasi. Pertanyaan kuncinya: apa yang terjadi pada unit yang sama jika menerima perlakuan dan tidak menerima perlakuan?

## Analogi

Korelasi seperti melihat orang yang rajin minum vitamin lebih jarang sakit. Bisa jadi mereka juga lebih sehat karena pola makan. Causal inference seperti memilih dua kelompok pelajar dengan latar setara lalu memberi kelompok satu vitamin dan satu plasebo.

## Fungsi dan Kegunaan

1. Mengevaluasi kebijakan dan kampanye.
2. Menghitung ROI intervensi.
3. Menghindari keputusan berdasarkan korelasi palsu.

## Potensi Outcome

$$ATE = E[Y(1) - Y(0)]$$

Kita tidak bisa melihat kedua outcome pada unit yang sama (fundamental problem of causal inference). Desain eksperimen dan kontrol statistik membantu memperkirakan itu.

## Difference in Differences

$$DiD = (E[Y_{t=1}|T] - E[Y_{t=0}|T]) - (E[Y_{t=1}|C] - E[Y_{t=0}|C])$$

```python
import pandas as pd

df = pd.DataFrame({
    "unit": ["T1", "T2", "T3", "C1", "C2", "C3"] * 2,
    "time": [0] * 6 + [1] * 6,
    "treatment": [1, 1, 1, 0, 0, 0] * 2,
    "outcome": [10, 12, 11, 9, 10, 8, 15, 17, 16, 11, 12, 10],
})
means = df.groupby(["treatment", "time"])["outcome"].mean().unstack()
did = (means.loc[1, 1] - means.loc[1, 0]) - (means.loc[0, 1] - means.loc[0, 0])
print(means)
print("DiD estimate:", round(did, 2))
```

## Parallel Trend

Asumsi utama DiD adalah tren kelompok kontrol dan treatment sejajar sebelum intervensi. Cek dengan plot tren pra perlakuan. Jika tidak sejajar, pertimbangkan synthetic control atau metode lain.

## Kapan Dipakai

* Ada intervensi yang tidak bisa diacak.
* Ada data sebelum dan sesudah.
* Ada kelompok pembanding yang meyakinkan.

## Kesalahan Umum

1. Menganggap regresi OLS sama dengan causal.
2. Confounding yang tidak diukur.
3. Melanggar parallel trend.
4. Post treatment bias.
5. Mengabaikan efek heterogen.

## Latihan

1. Hitung DiD manual dan dengan regresi interaksi.
2. Plot tren pra dan pasca.
3. Tambahkan covariate dan bandingkan.
4. Jelaskan confounder yang mungkin.
5. Kerjakan `notebooks/optional/05_causal_difference_in_differences.ipynb`.

## Referensi

* Causal Inference for the Brave and True (Facure).
* Causal Inference: The Mixtape (Cunningham).
* Potential Outcomes approach (Rubin).



# MLOps dan Deployment

## Definisi

MLOps adalah praktik, alat, dan budaya untuk membawa model ML dari eksperimen ke produksi secara reliabel: versioning, testing, packaging, deployment, monitoring, dan retraining.

## Analogi

Model di notebook seperti resep di buku catatan. MLOps adalah pabrik: bahan terukur, mesin terawat, kualitas dicek, produk dikirim dalam kotak yang sama, lalu dipantau keluhannya.

## Fungsi dan Kegunaan

1. Memastikan hasil eksperimen bisa direproduksi.
2. Menyediakan API atau batch job yang stabil.
3. Mendeteksi drift dan error produksi.
4. Mempercepat iterasi tim.

## Komponen MLOps

| Komponen | Tujuan | Alat contoh |
|---|---|---|
| Version control | melacak kode dan data | Git, DVC |
| Experiment tracking | mencatat skor dan parameter | MLflow |
| Packaging | menyatukan model dan preprocessing | joblib, pickle, Pipeline |
| Testing | cegah regresi | pytest, unittest |
| Serving | API prediksi | FastAPI, Flask |
| Container | lingkungan sama | Docker |
| Monitoring | pantau performa | Prometheus, Grafana, Evidently |
| CI CD | otomasi build dan deploy | GitHub Actions |

## Menyimpan Pipeline

```python
import joblib
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler

pipe = Pipeline([
    ("scaler", StandardScaler()),
    ("model", LogisticRegression(max_iter=1000)),
])
## pipe.fit(X_train, y_train)
## joblib.dump(pipe, "models/model.joblib")
## loaded = joblib.load("models/model.joblib")
```

Menyimpan Pipeline penting agar preprocessing identik saat inference.

## FastAPI Sederhana

```python
from fastapi import FastAPI
from pydantic import BaseModel
import joblib

app = FastAPI(title="Churn API")
model = joblib.load("models/model.joblib")

class Payload(BaseModel):
    tenure_months: float
    monthly_charges: float

@app.post("/predict")
def predict(p: Payload):
    proba = float(model.predict_proba([[p.tenure_months, p.monthly_charges]])[0, 1])
    return {"churn_proba": round(proba, 4)}
```

## Dockerfile Minimal

```dockerfile
FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
```

## Monitoring Drift

* Feature drift: distribusi fitur baru berbeda dari latih.
* Prediction drift: distribusi prediksi berubah.
* Performance drift: metrik nyata menurun.
* PSI atau KS test untuk deteksi.

```python
import numpy as np

def psi(expected, actual, bins=10):
    breakpoints = np.quantile(expected, np.linspace(0, 1, bins + 1))
    breakpoints[0] = -np.inf
    breakpoints[-1] = np.inf
    e = np.histogram(expected, breakpoints)[0] / len(expected) + 1e-6
    a = np.histogram(actual, breakpoints)[0] / len(actual) + 1e-6
    return float(np.sum((a - e) * np.log(a / e)))
```

## Kapan Dipakai

* Begitu model akan dipakai rutin.
* Saat tim lebih dari satu orang.
* Saat audit dan keamanan penting.

## Kesalahan Umum

1. Hanya menyimpan bobot tanpa preprocessing.
2. Tidak ada test integritas input.
3. Deploy tanpa monitoring.
4. Rahasia di kode.
5. Skema input berubah tanpa versi.

## Latihan

1. Simpan Pipeline dan tulis test prediksi.
2. Buat API FastAPI dan jalankan lokal.
3. Buat Dockerfile.
4. Hitung PSI untuk fitur churn.
5. Tulis runbook jika model error.

## Referensi

* DataTalksClub mlops-zoomcamp.
* Made With ML.
* Designing Machine Learning Systems (Huyen).



# Big Data dan Cloud

## Definisi

Big data adalah data yang volumenya, kecepatannya, atau ragamnya melebihi kapasitas pemrosesan lokal biasa. Cloud adalah penyediaan komputasi, penyimpanan, dan layanan data lewat internet.

## Analogi

Excel seperti buku kas toko kecil. Big data seperti arsip seluruh kota: harus dipecah, diproses paralel, dan tidak bisa dibuka sekaligus. Cloud adalah menyewa gudang dan tenaga kerja kapan pun dibutuhkan tanpa membangun sendiri.

## Fungsi dan Kegunaan

1. Memproses data besar tanpa kehabisan RAM.
2. Pipeline data yang skalabel.
3. Layanan ML terkelola untuk training dan serving.

## Pola Pikir Big Data

* Partitioning: pecah data per tanggal atau kunci.
* Distributed processing: kerja paralel di banyak mesin.
* Columnar storage: baca kolom yang perlu saja (Parquet).
* Lazy evaluation: rencanakan dulu baru jalankan.
* Data lakehouse: gabungkan fleksibilitas lake dan struktur warehouse.

## Contoh Pandas dan Parquet

```python
import pandas as pd

df = pd.DataFrame({"id": range(1_000_000), "value": range(1_000_000)})
df["value"] = df["value"] * 2
print(df.groupby(df["id"] % 5)["value"].mean())
```

Untuk file besar, baca per chunk:

```python
## for chunk in pd.read_csv("data/besar.csv", chunksize=100_000):
##     proses(chunk)
```

## Spark dan SQL Modern

```python
## Kode PySpark ilustratif, butuh package pyspark.
## from pyspark.sql import SparkSession
## spark = SparkSession.builder.appName("belajar").getOrCreate()
## df = spark.read.parquet("data/transaksi.parquet")
## df.groupBy("kategori").agg({"revenue": "sum"}).show()
```

Di warehouse modern, SQL seperti BigQuery, Snowflake, dan Redshift sering lebih penting daripada Spark.

## Cloud: Layer Dasar

| Layer | Fungsi | Contoh |
|---|---|---|
| Storage | simpan data | S3, GCS, Azure Blob |
| Compute | proses data | VM, Lambda, Cloud Functions |
| Warehouse | SQL terkelola | BigQuery, Redshift, Snowflake |
| Managed ML | platform ML | SageMaker, Vertex AI, Azure ML |
| Container | deploy aplikasi | Cloud Run, ECS, AKS |

## Kapan Dipakai

* Data melebihi memori satu mesin.
* Butuh akses tim dan skalabilitas.
* Butuh training terdistribusi atau serving.

## Kesalahan Umum

1. Memakai Spark untuk data yang muat di RAM.
2. Tidak partisi data transaksi.
3. Biaya cloud membengkak karena job tanpa batas.
4. Lupa keamanan IAM dan enkripsi.
5. Tidak mengukur sebelum optimasi.

## Latihan

1. Konversi CSV besar menjadi Parquet dan ukur ukuran.
2. Bandingkan waktu baca CSV dan Parquet.
3. Tulis rencana partisi tabel transaksi.
4. Hitung estimasi biaya query skenario.
5. Jelaskan kapan Spark tidak perlu.

## Referensi

* Designing Data Intensive Applications (Kleppmann).
* Google BigQuery documentation.
* PySpark documentation.



# LLM, RAG, dan Agent

## Definisi

LLM adalah model bahasa besar yang dilatih memprediksi token berikutnya. RAG menggabungkan pencarian dokumen dengan LLM agar jawaban berbasis sumber. Agent adalah sistem yang merencanakan langkah, memanggil alat, dan mengevaluasi hasil.

## Analogi

LLM seperti pustakawan yang sangat fasih tetapi bisa berhalusinasi. RAG memberinya rak buku terbuka dan aturan untuk mengutip. Agent memberinya telepon untuk menelepon ahli, kalkulator, dan papan rencana.

## Fungsi dan Kegunaan

1. Tanya jawab atas dokumen internal.
2. Ringkasan dan ekstraksi informasi.
3. Otomasi alur kerja dengan alat.

## Pipeline RAG

```text
Dokumen -> chunk -> embedding -> vector store
Pertanyaan -> embedding -> top k retrieval -> prompt -> LLM -> jawaban + sitasi
```

Di notebook 18, retrieval memakai TF IDF dan cosine similarity agar tanpa API.

## Retrieval TF IDF dan Cosine

```python
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

docs = [
    "Data leakage terjadi saat informasi target bocor ke fitur",
    "Cross validation membagi data latih menjadi beberapa fold",
    "LightGBM adalah algoritma gradient boosting yang cepat",
]
questions = "Apa itu data leakage?"

vec = TfidfVectorizer()
matrix = vec.fit_transform(docs)
q = vec.transform([questions])
scores = cosine_similarity(q, matrix).ravel()
top_idx = scores.argsort()[::-1][:2]
for i in top_idx:
    print(round(scores[i], 3), docs[i])
```

## Prompt Template

```python
PROMPT = """Jawab hanya berdasarkan konteks di bawah.
Jika konteks tidak cukup, jawab: TIDAK TAHU.
Sertakan nomor sumber.

Konteks:
{context}

Pertanyaan: {question}
Jawaban:"""
```

## Evaluasi Retrieval

* Hit rate at k: apakah dokumen relevan ada di top k.
* MRR: rata rata reciprocal rank.
* Precision at k.

```python
def hit_rate_at_k(relevant_ids, retrieved_ids, k=3):
    return 1.0 if set(relevant_ids) & set(retrieved_ids[:k]) else 0.0
```

## Guardrail

1. Jawab hanya dari konteks.
2. Sertakan sitasi.
3. Batasi topik berbahaya.
4. Validasi format output.
5. Catat input dan output untuk audit tanpa data pribadi.
6. Jangan membocorkan prompt sistem atau rahasia.

## Kapan Dipakai

* Dokumen pengetahuan sering berubah.
* Butuh jawaban dengan sumber.
* Tidak mau melatih ulang model.

## Kesalahan Umum

1. Chunk terlalu besar atau terlalu kecil.
2. Hanya mengandalkan kemiripan kata tanpa embedding.
3. Tidak mengevaluasi retrieval.
4. LLM menjawab di luar konteks.
5. Tidak ada batas biaya dan jumlah langkah agent.

## Latihan

1. Jalankan retrieval di `notebooks/18_ai_modern_rag_demo.ipynb`.
2. Ukur hit rate at 1 dan 3.
3. Ubah prompt untuk memaksa sitasi.
4. Tambahkan guardrail pertanyaan kosong.
5. Rancang agent kecil dengan dua alat.

## Referensi

* Hugging Face LLM Course.
* rasbt/LLMs-from-scratch.
* chiphuyen/dmls-book.
* notebook 18 dan optional 03.



# Ringkasan Kurikulum


# Bulan 1: Fondasi dan sprint ARA

## Fokus

Orientasi, Python, Pandas, NumPy, cleaning, EDA, statistik, ML fondasi

## Deliverable Bulan

Environment report, 15 jawaban Pandas, 10 insight EDA, memo statistik, baseline CV

## Kompetensi Setelah Bulan 1

Bisa menjelaskan CRISP DM, membuat pipeline baseline, dan menginterpretasi metrik dasar.

## Minggu-minggu

* `minggu-01-orientasi/README.md`
* `minggu-02-python-pandas/README.md`
* `minggu-03-numpy-cleaning-eda/README.md`
* `minggu-04-statistik-ml/README.md`

## Tabel Mingguan

| Folder | Tema | Notebook | Deliverable |
|---|---|---|---|
| minggu-01-orientasi | Orientasi dan setup | 00_mulai_di_sini.ipynb | Environment report dan learning log 5 pertanyaan |
| minggu-02-python-pandas | Python dasar dan Pandas awal | 01_python_untuk_data.ipynb, 03_pandas_dasar.ipynb | 15 jawaban Pandas |
| minggu-03-numpy-cleaning-eda | NumPy, cleaning, visualisasi | 02_numpy.ipynb, 04_data_cleaning.ipynb, 05_visualisasi_dan_eda.ipynb | 10 insight EDA |
| minggu-04-statistik-ml | Statistik dasar dan ML fondasi | 06_statistika_dan_ab_testing.ipynb, 08_ml_fondasi_dan_pipeline.ipynb | Baseline CV dan memo statistik |

## Ritme Bulanan

* Minggu 1: konsep dan orientasi.
* Minggu 2: praktik kode dan latihan.
* Minggu 3: proyek kecil dan error analysis.
* Minggu 4: review, commit, update portofolio.

## Checklist Bulan 1

* [ ] Semua deliverable minggu selesai.
* [ ] Semua notebook bisa `Restart & Run All`.
* [ ] Learning log bulan ini lengkap.
* [ ] Minimal 4 commit mingguan tercatat.
* [ ] Satu artefak portofolio ditambahkan ke README.
* [ ] Refleksi bulanan diisi di `docs/10-learning-log-template.md`.



# Bulan 2: ARA dan Python lanjut

## Fokus

Simulasi ARA, lomba 8 hari, final, Python lanjut

## Deliverable Bulan

Submission simulasi, 3 submission final, slide, 20 latihan Python

## Kompetensi Setelah Bulan 2

Notebook lomba Run All, presentasi 5 kali, paham leakage dan CV.

## Minggu-minggu

* `minggu-05-simulasi-ara/README.md`
* `minggu-06-lomba-ara/README.md`
* `minggu-07-final-ara/README.md`

## Tabel Mingguan

| Folder | Tema | Notebook | Deliverable |
|---|---|---|---|
| minggu-05-simulasi-ara | Simulasi ARA | 09_regresi_end_to_end.ipynb, 10_klasifikasi_dan_metrik_bisnis.ipynb, 11_feature_engineering_gbdt_explainability.ipynb, 16_simulasi_ara_its.ipynb, 17_template_notebook_ara.ipynb | Submission simulasi |
| minggu-06-lomba-ara | Lomba ARA 8 hari | 16_simulasi_ara_its.ipynb | Tiga submission final |
| minggu-07-final-ara | Final ARA | 17_template_notebook_ara.ipynb | Slide 10 sampai 12 dan latihan Q&A |

## Ritme Bulanan

* Minggu 1: konsep dan orientasi.
* Minggu 2: praktik kode dan latihan.
* Minggu 3: proyek kecil dan error analysis.
* Minggu 4: review, commit, update portofolio.

## Checklist Bulan 2

* [ ] Semua deliverable minggu selesai.
* [ ] Semua notebook bisa `Restart & Run All`.
* [ ] Learning log bulan ini lengkap.
* [ ] Minimal 4 commit mingguan tercatat.
* [ ] Satu artefak portofolio ditambahkan ke README.
* [ ] Refleksi bulanan diisi di `docs/10-learning-log-template.md`.



# Bulan 3: SQL, NumPy, Pandas lanjutan

## Fokus

SQL dasar sampai window, NumPy lanjut, Pandas lanjut, cleaning

## Deliverable Bulan

Database belajar.db, 25 query, laporan bisnis, CSV bersih

## Kompetensi Setelah Bulan 3

Bisa menulis query window dan cleaning aman.

## Minggu-minggu

* `minggu-08-python-lanjut/README.md`
* `minggu-09-sql-dasar/README.md`
* `minggu-10-sql-lanjut/README.md`
* `minggu-11-numpy/README.md`
* `minggu-12-pandas/README.md`
* `minggu-13-cleaning/README.md`
* `minggu-14-visualisasi/README.md`
* `minggu-15-eda/README.md`

## Tabel Mingguan

| Folder | Tema | Notebook | Deliverable |
|---|---|---|---|
| minggu-08-python-lanjut | Python lanjut | 01_python_untuk_data.ipynb | 20 latihan Python |
| minggu-09-sql-dasar | SQL dasar | 07_sql_dasar_sampai_window.ipynb | 25 query SQL |
| minggu-10-sql-lanjut | SQL join, CTE, window | 07_sql_dasar_sampai_window.ipynb | Laporan bisnis SQL |
| minggu-11-numpy | NumPy lanjut | 02_numpy.ipynb | 25 latihan NumPy |
| minggu-12-pandas | Pandas lanjut | 03_pandas_dasar.ipynb | 15 pertanyaan bisnis |
| minggu-13-cleaning | Cleaning lanjut | 04_data_cleaning.ipynb | CSV bersih dan cleaning log |
| minggu-14-visualisasi | Visualisasi | 05_visualisasi_dan_eda.ipynb | 10 grafik dengan insight |
| minggu-15-eda | EDA end to end | 05_visualisasi_dan_eda.ipynb | Laporan EDA 10 insight |

## Ritme Bulanan

* Minggu 1: konsep dan orientasi.
* Minggu 2: praktik kode dan latihan.
* Minggu 3: proyek kecil dan error analysis.
* Minggu 4: review, commit, update portofolio.

## Checklist Bulan 3

* [ ] Semua deliverable minggu selesai.
* [ ] Semua notebook bisa `Restart & Run All`.
* [ ] Learning log bulan ini lengkap.
* [ ] Minimal 4 commit mingguan tercatat.
* [ ] Satu artefak portofolio ditambahkan ke README.
* [ ] Refleksi bulanan diisi di `docs/10-learning-log-template.md`.



# Bulan 4: Visualisasi, statistika, matematika, ML inti

## Fokus

EDA end to end, statistika, A/B, matematika, pipeline

## Deliverable Bulan

Laporan EDA, memo A/B, catatan matematika, tabel CV

## Kompetensi Setelah Bulan 4

Bisa memilih chart, uji hipotesis, dan membuat CV jujur.

## Minggu-minggu

* `minggu-16-statistika/README.md`
* `minggu-17-inferensi-ab/README.md`
* `minggu-18-matematika-ml/README.md`
* `minggu-19-ml-fondasi/README.md`
* `minggu-20-pipeline-cv/README.md`
* `minggu-21-regresi/README.md`
* `minggu-22-residual/README.md`
* `minggu-23-proyek-regresi/README.md`
* `minggu-24-klasifikasi/README.md`
* `minggu-25-trees-gbdt/README.md`
* `minggu-26-imbalance-threshold/README.md`
* `minggu-27-proyek-churn/README.md`

## Tabel Mingguan

| Folder | Tema | Notebook | Deliverable |
|---|---|---|---|
| minggu-16-statistika | Statistika deskriptif dan probabilitas | 06_statistika_dan_ab_testing.ipynb | Ringkasan statistik |
| minggu-17-inferensi-ab | Inferensi dan A/B | 06_statistika_dan_ab_testing.ipynb, 02_bayesian_ab_testing.ipynb | Memo keputusan A/B |
| minggu-18-matematika-ml | Matematika untuk ML | 06_statistika_dan_ab_testing.ipynb | Catatan matematika dan latihan |
| minggu-19-ml-fondasi | ML fondasi dan leakage | 08_ml_fondasi_dan_pipeline.ipynb | Baseline pipeline |
| minggu-20-pipeline-cv | Pipeline dan CV | 08_ml_fondasi_dan_pipeline.ipynb | Tabel CV |
| minggu-21-regresi | Regresi dan metrik | 09_regresi_end_to_end.ipynb | Model regresi |
| minggu-22-residual | Residual dan interpretasi | 09_regresi_end_to_end.ipynb | Laporan residual |
| minggu-23-proyek-regresi | Proyek regresi | 09_regresi_end_to_end.ipynb | Model card regresi |
| minggu-24-klasifikasi | Klasifikasi dan metrik | 10_klasifikasi_dan_metrik_bisnis.ipynb | Tabel metrik klasifikasi |
| minggu-25-trees-gbdt | Tree dan GBDT | 10_klasifikasi_dan_metrik_bisnis.ipynb | Perbandingan model |
| minggu-26-imbalance-threshold | Imbalance dan threshold | 10_klasifikasi_dan_metrik_bisnis.ipynb | Threshold table |
| minggu-27-proyek-churn | Proyek churn | 10_klasifikasi_dan_metrik_bisnis.ipynb | Churn model card |

## Ritme Bulanan

* Minggu 1: konsep dan orientasi.
* Minggu 2: praktik kode dan latihan.
* Minggu 3: proyek kecil dan error analysis.
* Minggu 4: review, commit, update portofolio.

## Checklist Bulan 4

* [ ] Semua deliverable minggu selesai.
* [ ] Semua notebook bisa `Restart & Run All`.
* [ ] Learning log bulan ini lengkap.
* [ ] Minimal 4 commit mingguan tercatat.
* [ ] Satu artefak portofolio ditambahkan ke README.
* [ ] Refleksi bulanan diisi di `docs/10-learning-log-template.md`.



# Bulan 5: Regresi dan klasifikasi

## Fokus

Regresi, residual, model card, klasifikasi

## Deliverable Bulan

Model card regresi, laporan residual, tabel metrik

## Kompetensi Setelah Bulan 5

Bisa memilih metrik sesuai biaya.

## Minggu-minggu

* `minggu-28-feature-engineering/README.md`
* `minggu-29-encoding-selection/README.md`

## Tabel Mingguan

| Folder | Tema | Notebook | Deliverable |
|---|---|---|---|
| minggu-28-feature-engineering | Feature engineering | 11_feature_engineering_gbdt_explainability.ipynb | FE log |
| minggu-29-encoding-selection | Encoding dan selection | 11_feature_engineering_gbdt_explainability.ipynb | Laporan encoding |

## Ritme Bulanan

* Minggu 1: konsep dan orientasi.
* Minggu 2: praktik kode dan latihan.
* Minggu 3: proyek kecil dan error analysis.
* Minggu 4: review, commit, update portofolio.

## Checklist Bulan 5

* [ ] Semua deliverable minggu selesai.
* [ ] Semua notebook bisa `Restart & Run All`.
* [ ] Learning log bulan ini lengkap.
* [ ] Minimal 4 commit mingguan tercatat.
* [ ] Satu artefak portofolio ditambahkan ke README.
* [ ] Refleksi bulanan diisi di `docs/10-learning-log-template.md`.



# Bulan 6: Tree, GBDT, imbalance, FE

## Fokus

Tree, GBDT, threshold, churn, FE

## Deliverable Bulan

Threshold table, churn model card, FE log

## Kompetensi Setelah Bulan 6

Bisa menangani imbalance dan threshold.

## Minggu-minggu

* `minggu-30-gbdt-tuning/README.md`
* `minggu-31-explainability/README.md`
* `minggu-32-ensemble-blend/README.md`

## Tabel Mingguan

| Folder | Tema | Notebook | Deliverable |
|---|---|---|---|
| minggu-30-gbdt-tuning | Tuning LightGBM | 11_feature_engineering_gbdt_explainability.ipynb | Model tuned |
| minggu-31-explainability | Explainability | 11_feature_engineering_gbdt_explainability.ipynb | Importance dan PDP |
| minggu-32-ensemble-blend | Ensemble dan blend | 11_feature_engineering_gbdt_explainability.ipynb | Submission blend |

## Ritme Bulanan

* Minggu 1: konsep dan orientasi.
* Minggu 2: praktik kode dan latihan.
* Minggu 3: proyek kecil dan error analysis.
* Minggu 4: review, commit, update portofolio.

## Checklist Bulan 6

* [ ] Semua deliverable minggu selesai.
* [ ] Semua notebook bisa `Restart & Run All`.
* [ ] Learning log bulan ini lengkap.
* [ ] Minimal 4 commit mingguan tercatat.
* [ ] Satu artefak portofolio ditambahkan ke README.
* [ ] Refleksi bulanan diisi di `docs/10-learning-log-template.md`.



# Bulan 7: Encoding, tuning, explainability, blend

## Fokus

Encoding, selection, tuning, explainability, blend

## Deliverable Bulan

Laporan encoding, model tuned, importance, submission blend

## Kompetensi Setelah Bulan 7

Bisa melakukan tuning dan blend dengan OOF.

## Minggu-minggu

* `minggu-33-clustering/README.md`
* `minggu-34-pca-anomaly/README.md`

## Tabel Mingguan

| Folder | Tema | Notebook | Deliverable |
|---|---|---|---|
| minggu-33-clustering | Clustering | 12_unsupervised_clustering_pca_anomaly.ipynb | Segmentasi |
| minggu-34-pca-anomaly | PCA dan anomaly | 12_unsupervised_clustering_pca_anomaly.ipynb | Visualisasi PCA |

## Ritme Bulanan

* Minggu 1: konsep dan orientasi.
* Minggu 2: praktik kode dan latihan.
* Minggu 3: proyek kecil dan error analysis.
* Minggu 4: review, commit, update portofolio.

## Checklist Bulan 7

* [ ] Semua deliverable minggu selesai.
* [ ] Semua notebook bisa `Restart & Run All`.
* [ ] Learning log bulan ini lengkap.
* [ ] Minimal 4 commit mingguan tercatat.
* [ ] Satu artefak portofolio ditambahkan ke README.
* [ ] Refleksi bulanan diisi di `docs/10-learning-log-template.md`.



# Bulan 8: Unsupervised dan time series

## Fokus

Clustering, PCA, anomaly, time series

## Deliverable Bulan

Segmentasi, visualisasi PCA, forecast baseline, backtest

## Kompetensi Setelah Bulan 8

Bisa memilih algoritma unsupervised dan validasi waktu.

## Minggu-minggu

* `minggu-35-time-series/README.md`
* `minggu-36-forecast-project/README.md`

## Tabel Mingguan

| Folder | Tema | Notebook | Deliverable |
|---|---|---|---|
| minggu-35-time-series | Time series dasar | 13_time_series_forecasting.ipynb | Forecast baseline |
| minggu-36-forecast-project | Proyek forecasting | 13_time_series_forecasting.ipynb | Backtest table |

## Ritme Bulanan

* Minggu 1: konsep dan orientasi.
* Minggu 2: praktik kode dan latihan.
* Minggu 3: proyek kecil dan error analysis.
* Minggu 4: review, commit, update portofolio.

## Checklist Bulan 8

* [ ] Semua deliverable minggu selesai.
* [ ] Semua notebook bisa `Restart & Run All`.
* [ ] Learning log bulan ini lengkap.
* [ ] Minimal 4 commit mingguan tercatat.
* [ ] Satu artefak portofolio ditambahkan ke README.
* [ ] Refleksi bulanan diisi di `docs/10-learning-log-template.md`.



# Bulan 9: NLP dan deep learning

## Fokus

NLP TF IDF, proyek NLP, MLP, proyek MLP

## Deliverable Bulan

Spam baseline, laporan NLP, MLP baseline

## Kompetensi Setelah Bulan 9

Bisa membuat pipeline teks dan MLP.

## Minggu-minggu

* `minggu-37-nlp/README.md`
* `minggu-38-nlp-project/README.md`

## Tabel Mingguan

| Folder | Tema | Notebook | Deliverable |
|---|---|---|---|
| minggu-37-nlp | NLP dasar | 14_nlp_dasar_tfidf.ipynb | Spam baseline |
| minggu-38-nlp-project | Proyek NLP | 14_nlp_dasar_tfidf.ipynb | Laporan NLP |

## Ritme Bulanan

* Minggu 1: konsep dan orientasi.
* Minggu 2: praktik kode dan latihan.
* Minggu 3: proyek kecil dan error analysis.
* Minggu 4: review, commit, update portofolio.

## Checklist Bulan 9

* [ ] Semua deliverable minggu selesai.
* [ ] Semua notebook bisa `Restart & Run All`.
* [ ] Learning log bulan ini lengkap.
* [ ] Minimal 4 commit mingguan tercatat.
* [ ] Satu artefak portofolio ditambahkan ke README.
* [ ] Refleksi bulanan diisi di `docs/10-learning-log-template.md`.



# Bulan 10: Transformer dan AI modern

## Fokus

Transformer, LLM, RAG, agent

## Deliverable Bulan

Attention demo, retrieval demo, evaluasi RAG

## Kompetensi Setelah Bulan 10

Bisa menjelaskan attention dan membuat RAG lokal.

## Minggu-minggu

* `minggu-39-deep-learning/README.md`
* `minggu-40-mlp-project/README.md`

## Tabel Mingguan

| Folder | Tema | Notebook | Deliverable |
|---|---|---|---|
| minggu-39-deep-learning | Deep learning dasar | 15_deep_learning_dasar_mlp.ipynb | MLP baseline |
| minggu-40-mlp-project | Proyek MLP | 15_deep_learning_dasar_mlp.ipynb, 03_attention_dari_nol.ipynb | Perbandingan MLP |

## Ritme Bulanan

* Minggu 1: konsep dan orientasi.
* Minggu 2: praktik kode dan latihan.
* Minggu 3: proyek kecil dan error analysis.
* Minggu 4: review, commit, update portofolio.

## Checklist Bulan 10

* [ ] Semua deliverable minggu selesai.
* [ ] Semua notebook bisa `Restart & Run All`.
* [ ] Learning log bulan ini lengkap.
* [ ] Minimal 4 commit mingguan tercatat.
* [ ] Satu artefak portofolio ditambahkan ke README.
* [ ] Refleksi bulanan diisi di `docs/10-learning-log-template.md`.



# Bulan 11: MLOps dan deployment

## Fokus

MLOps, clean code, API, Docker, monitoring

## Deliverable Bulan

Repo src rapi, demo deploy opsional

## Kompetensi Setelah Bulan 11

Bisa menyimpan pipeline, membuat API, dan menghitung drift.

## Minggu-minggu

* `minggu-41-transformer/README.md`
* `minggu-42-llm-rag/README.md`
* `minggu-43-agent-guardrail/README.md`

## Tabel Mingguan

| Folder | Tema | Notebook | Deliverable |
|---|---|---|---|
| minggu-41-transformer | Transformer dan attention | 18_ai_modern_rag_demo.ipynb, 03_attention_dari_nol.ipynb | Attention demo |
| minggu-42-llm-rag | LLM dan RAG | 18_ai_modern_rag_demo.ipynb | Retrieval demo |
| minggu-43-agent-guardrail | Agent dan guardrail | 18_ai_modern_rag_demo.ipynb | Evaluasi RAG |

## Ritme Bulanan

* Minggu 1: konsep dan orientasi.
* Minggu 2: praktik kode dan latihan.
* Minggu 3: proyek kecil dan error analysis.
* Minggu 4: review, commit, update portofolio.

## Checklist Bulan 11

* [ ] Semua deliverable minggu selesai.
* [ ] Semua notebook bisa `Restart & Run All`.
* [ ] Learning log bulan ini lengkap.
* [ ] Minimal 4 commit mingguan tercatat.
* [ ] Satu artefak portofolio ditambahkan ke README.
* [ ] Refleksi bulanan diisi di `docs/10-learning-log-template.md`.



# Bulan 12: Capstone

## Fokus

Capstone EDA, modeling, deploy, portfolio

## Deliverable Bulan

Laporan EDA, model, README, video

## Kompetensi Setelah Bulan 12

Capstone end to end siap portofolio.

## Minggu-minggu

* `minggu-44-mlops/README.md`
* `minggu-45-api-docker/README.md`
* `minggu-46-capstone-eda/README.md`
* `minggu-47-capstone-model/README.md`
* `minggu-48-capstone-deploy/README.md`

## Tabel Mingguan

| Folder | Tema | Notebook | Deliverable |
|---|---|---|---|
| minggu-44-mlops | MLOps dan clean code | - | Repo src rapi |
| minggu-45-api-docker | API, Docker, monitoring | - | Demo deploy opsional |
| minggu-46-capstone-eda | Capstone EDA | - | Laporan EDA capstone |
| minggu-47-capstone-model | Capstone modeling | - | Model capstone |
| minggu-48-capstone-deploy | Capstone deploy dan portfolio | - | README, demo, video |

## Ritme Bulanan

* Minggu 1: konsep dan orientasi.
* Minggu 2: praktik kode dan latihan.
* Minggu 3: proyek kecil dan error analysis.
* Minggu 4: review, commit, update portofolio.

## Checklist Bulan 12

* [ ] Semua deliverable minggu selesai.
* [ ] Semua notebook bisa `Restart & Run All`.
* [ ] Learning log bulan ini lengkap.
* [ ] Minimal 4 commit mingguan tercatat.
* [ ] Satu artefak portofolio ditambahkan ke README.
* [ ] Refleksi bulanan diisi di `docs/10-learning-log-template.md`.



# Bulan 13: Spesialisasi dan karir

## Fokus

Spesialisasi, proyek, mock interview, review

## Deliverable Bulan

Rencana spesialisasi, model proyek, catatan interview, review portfolio

## Kompetensi Setelah Bulan 13

Siap melamar dan menghadapi interview.

## Minggu-minggu

* `minggu-49-spesialisasi/README.md`
* `minggu-50-proyek-spesialisasi/README.md`
* `minggu-51-mock-interview/README.md`
* `minggu-52-review/README.md`

## Tabel Mingguan

| Folder | Tema | Notebook | Deliverable |
|---|---|---|---|
| minggu-49-spesialisasi | Pilih spesialisasi | - | Rencana spesialisasi |
| minggu-50-proyek-spesialisasi | Proyek spesialisasi | 05_causal_difference_in_differences.ipynb | Model spesialisasi |
| minggu-51-mock-interview | Mock interview | - | Catatan interview |
| minggu-52-review | Review 1 tahun | semua | Review dan update portfolio |

## Ritme Bulanan

* Minggu 1: konsep dan orientasi.
* Minggu 2: praktik kode dan latihan.
* Minggu 3: proyek kecil dan error analysis.
* Minggu 4: review, commit, update portofolio.

## Checklist Bulan 13

* [ ] Semua deliverable minggu selesai.
* [ ] Semua notebook bisa `Restart & Run All`.
* [ ] Learning log bulan ini lengkap.
* [ ] Minimal 4 commit mingguan tercatat.
* [ ] Satu artefak portofolio ditambahkan ke README.
* [ ] Refleksi bulanan diisi di `docs/10-learning-log-template.md`.



# Bulan 14: Buffer dan ARA berikutnya

## Fokus

Rencana ARA 9.0

## Deliverable Bulan

Rencana ARA 9.0

## Kompetensi Setelah Bulan 14

Siklus belajar berkelanjutan.

## Minggu-minggu

* `minggu-53-next-ara/README.md`

## Tabel Mingguan

| Folder | Tema | Notebook | Deliverable |
|---|---|---|---|
| minggu-53-next-ara | Rencana ARA berikutnya | 16_simulasi_ara_its.ipynb, 17_template_notebook_ara.ipynb | Rencana ARA 9.0 |

## Ritme Bulanan

* Minggu 1: konsep dan orientasi.
* Minggu 2: praktik kode dan latihan.
* Minggu 3: proyek kecil dan error analysis.
* Minggu 4: review, commit, update portofolio.

## Checklist Bulan 14

* [ ] Semua deliverable minggu selesai.
* [ ] Semua notebook bisa `Restart & Run All`.
* [ ] Learning log bulan ini lengkap.
* [ ] Minimal 4 commit mingguan tercatat.
* [ ] Satu artefak portofolio ditambahkan ke README.
* [ ] Refleksi bulanan diisi di `docs/10-learning-log-template.md`.

