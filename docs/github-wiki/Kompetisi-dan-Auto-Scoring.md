# Kompetisi dan Auto Scoring

Halaman `/kasus` memuat 13+ arena kompetisi (GDGoC UGM Academic Hacker 2026, OmahTI UGM, Satria Data BDC 2026, Arkavidia, JOINTS, GEMASTIK, ZAA'DS Big Scale 1.5M, serta tolok ukur kompetisi internasional) dan 18 studi kasus.

## Mesin Hosting Kompetisi oleh Admin
1. Admin (`role == owner`) membuka `/admin` -> tab **Host Kompetisi Live**.
2. Unggah `train` (`.csv` / `.parquet`), `test`, dan kunci jawaban rahasia `solution.csv`, lalu pilih metrik evaluasi (`macro_f1`, `roc_auc`, `accuracy`, `rmse`, `rmsle`, `mae`, atau `log_loss`).
3. Kompetisi otomatis tampil di `/kasus` melalui `GET /api/competitions/catalog` dan memicu notifikasi pada lonceng pengguna.
4. Pengguna hanya dapat mengunduh `train` dan `test` (akses `/download/solution` diblokir HTTP 404), lalu mengunggah `submission.csv` untuk langsung dinilai otomatis dan masuk ke papan peringkat global.

## Menjalankan Dataset 1,5 Juta Baris di Cloud Gratis
Arena **ZAA'DS Big Scale 1.5M** menyimpan 1,5 juta baris (~175 MB setara CSV) dalam berkas `train.parquet` berukuran **15,95 MB** (Parquet ZSTD) sehingga dapat diproses DuckDB/Polars dengan puncak RAM di bawah 310 MB dalam kurang dari 3 detik.
