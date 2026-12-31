# Kompetisi dan Auto Scoring

Halaman `/kasus` memuat 13+ arena kompetisi (GDGoC UGM Academic Hacker 2026, OmahTI UGM, Satria Data BDC 2026, Arkavidia, JOINTS, GEMASTIK, ZAA'DS Big Scale 1.5M, serta tolok ukur kompetisi internasional) dan 18 studi kasus.

## Alur Kompetisi & Peringkat Lintas Pengguna
1. Pada halaman `/kasus`, pengguna melihat katalog kartu seluruh kompetisi (dan kartu `+ Tambah Kompetisi Baru` khusus Admin).
2. Klik kartu untuk masuk ke halaman detail kompetisi: baca soal, unduh dataset `train`/`test`, jalankan eksperimen, lalu unggah `submission.csv`.
3. Setiap submission otomatis tercatat atas nama profil pengguna (`GET /api/competitions/{id}/leaderboard` dan tab **Peringkat Pengguna Global** melalui `GET /api/competitions/global-ranking`) sehingga peserta dapat memantau peringkat kompetisi dan streak belajar peserta lain.

## Mesin Hosting Kompetisi oleh Admin
1. Admin (`role == owner`) membuka `/admin` -> tab **Host Kompetisi Live** lalu klik kartu **`+ Tambah Kompetisi Baru`**.
2. Lengkapi judul, level, metrik (`macro_f1`, `roc_auc`, `accuracy`, `rmse`, `rmsle`, `mae`, `log_loss`), kolom ID/target, aturan, kode starter, unggah `train`, `test`, dan kunci jawaban rahasia `solution.csv`.
3. Kompetisi otomatis tampil sebagai kartu baru di `/kasus` melalui `GET /api/competitions/catalog` dan mengirim notifikasi ke lonceng pengguna.
4. Pengguna hanya dapat mengunduh `train` dan `test` (akses `/download/solution` diblokir HTTP 404), lalu mengunggah `submission.csv` untuk dinilai otomatis.

## Menjalankan Dataset 1,5 Juta Baris di Cloud Gratis
Arena **ZAA'DS Big Scale 1.5M** menyimpan 1,5 juta baris (~175 MB setara CSV) dalam berkas `train.parquet` berukuran **15,95 MB** (Parquet ZSTD) sehingga dapat diproses DuckDB/Polars dengan puncak RAM di bawah 310 MB dalam kurang dari 3 detik.
