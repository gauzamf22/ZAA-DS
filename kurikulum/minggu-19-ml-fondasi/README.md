# Minggu 19 Ml Fondasi

Bulan 4: Visualisasi, statistika, matematika, ML inti

## Tema

ML fondasi dan leakage

## Tujuan Pembelajaran

* Memahami konsep inti minggu ini dengan definisi, analogi, fungsi, dan contoh kode.
* Mampu menulis ulang kode latihan tanpa melihat catatan.
* Mampu menjelaskan satu grafik atau satu hasil eksperimen beserta keputusan.

## Prasyarat

* Minggu sebelumnya selesai dan notebook terkait sudah Run All.
* Environment siap: `python scripts/check_env.py` semua OK.
* Learning log minggu sebelumnya sudah ditulis.

## Bahan Bacaan

* `docs/03-flow-data-science-crisp-dm.md`

## Notebook yang Dijalankan

* `notebooks/08_ml_fondasi_dan_pipeline.ipynb`

## Dataset

`titanic, penguins`

## Rincian Pembahasan Lengkap

1. Problem framing dan metrik
2. Train validation test dan stratified split
3. Data leakage dan cara mencegah
4. Baseline dan bias variance
5. Pipeline dan ColumnTransformer

Setiap topik di atas wajib dijelaskan dalam empat lapis: definisi, analogi, fungsi dan kegunaan, lalu contoh kode dan kesalahan umum. Setiap grafik wajib punya satu insight dan satu keputusan.

## Latihan

1. Buat baseline pipeline Titanic
2. Tulis daftar leakage yang dihindari
3. Bandingkan model dummy dan Logistic Regression
4. Catat tabel CV
5. Commit pipeline

## Deliverable

Baseline pipeline

## Estimasi Waktu

8 sampai 10 jam, dibagi: 2 jam baca konsep, 3 jam ketik kode, 2 jam latihan dan error analysis, 1 jam review dan commit.

## Kriteria Selesai

* [ ] Semua notebook minggu ini bisa `Restart & Run All` tanpa error.
* [ ] Semua latihan dikerjakan tanpa copy paste.
* [ ] Minimal satu commit dengan pesan jelas.
* [ ] Learning log diisi masalah, penyebab, dan solusi.
* [ ] Bisa menjelaskan ulang alur minggu ini tanpa melihat catatan.
