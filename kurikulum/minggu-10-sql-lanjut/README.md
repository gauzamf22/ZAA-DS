# Minggu 10 Sql Lanjut

Bulan 3: SQL, NumPy, Pandas lanjutan

## Tema

SQL join, CTE, window

## Tujuan Pembelajaran

* Memahami konsep inti minggu ini dengan definisi, analogi, fungsi, dan contoh kode.
* Mampu menulis ulang kode latihan tanpa melihat catatan.
* Mampu menjelaskan satu grafik atau satu hasil eksperimen beserta keputusan.

## Prasyarat

* Minggu sebelumnya selesai dan notebook terkait sudah Run All.
* Environment siap: `python scripts/check_env.py` semua OK.
* Learning log minggu sebelumnya sudah ditulis.

## Bahan Bacaan

* `docs/12-materi-tambahan/03-sql-lanjut.md`

## Notebook yang Dijalankan

* `notebooks/07_sql_dasar_sampai_window.ipynb`

## Dataset

`data/processed/belajar.db`

## Rincian Pembahasan Lengkap

1. Subquery dan CTE
2. Window function PARTITION BY
3. ROW_NUMBER, RANK, DENSE_RANK
4. LAG, LEAD, running total, moving average
5. Cohort dan funnel

Setiap topik di atas wajib dijelaskan dalam empat lapis: definisi, analogi, fungsi dan kegunaan, lalu contoh kode dan kesalahan umum. Setiap grafik wajib punya satu insight dan satu keputusan.

## Latihan

1. Kerjakan 20 query di sql/queries.sql
2. Tulis laporan funnel dan cohort
3. Bandingkan window dan GROUP BY
4. Optimasi satu query dengan indeks
5. Jelaskan perbedaan COUNT kolom dan COUNT bintang

## Deliverable

Laporan bisnis SQL

## Estimasi Waktu

8 sampai 10 jam, dibagi: 2 jam baca konsep, 3 jam ketik kode, 2 jam latihan dan error analysis, 1 jam review dan commit.

## Kriteria Selesai

* [ ] Semua notebook minggu ini bisa `Restart & Run All` tanpa error.
* [ ] Semua latihan dikerjakan tanpa copy paste.
* [ ] Minimal satu commit dengan pesan jelas.
* [ ] Learning log diisi masalah, penyebab, dan solusi.
* [ ] Bisa menjelaskan ulang alur minggu ini tanpa melihat catatan.
