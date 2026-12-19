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
├── notebooks/                22 notebook wajib dan 6 notebook optional
├── src/                      helper yang dipakai ulang
├── sql/                      schema dan query rujukan
├── scripts/                  otomasi fetch, run, build, publish
├── tests/                    unit test helper inti
├── docs/                     teori, deep dive, assets, PDF
├── kurikulum/                57 folder minggu dengan checklist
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
