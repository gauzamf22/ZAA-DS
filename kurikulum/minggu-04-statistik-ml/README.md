# Minggu 04 Statistik Ml

Bulan 1: Fondasi dan sprint Lomba

## Tema

Statistik dasar dan ML fondasi

## Tujuan Pembelajaran

* Memahami konsep inti minggu ini dengan definisi, analogi, fungsi, dan contoh kode.
* Mampu menulis ulang kode latihan tanpa melihat catatan.
* Mampu menjelaskan satu grafik atau satu hasil eksperimen beserta keputusan.

## Prasyarat

* Minggu sebelumnya selesai dan notebook terkait sudah Run All.
* Environment siap: `python scripts/check_env.py` semua OK.
* Learning log minggu sebelumnya sudah ditulis.

## Bahan Bacaan

* `docs/05-glosarium-analogi.md`
* `docs/06-cheatsheet.md`

## Notebook yang Dijalankan

* `notebooks/06_statistika_dan_ab_testing.ipynb`
* `notebooks/08_ml_fondasi_dan_pipeline.ipynb`

## Dataset

`tips, A/B sintetis, titanic`

## Rincian Pembahasan Lengkap

1. Mean, median, varians, standar deviasi, skewness
2. Uji hipotesis, p value, Type I/II, power
3. Interval kepercayaan, bootstrap, A/B test
4. Supervised vs unsupervised, data leakage
5. Train validation test, KFold, StratifiedKFold
6. Pipeline dan ColumnTransformer

Setiap topik di atas wajib dijelaskan dalam empat lapis: definisi, analogi, fungsi dan kegunaan, lalu contoh kode dan kesalahan umum. Setiap grafik wajib punya satu insight dan satu keputusan.

## Latihan

1. Hitung statistik deskriptif manual dan library
2. Tulis memo ship atau tidak ship
3. Buat baseline pipeline Titanic dengan ROC AUC
4. Bandingkan 3 fold dan 5 fold
5. Catat satu eksperimen yang mengubah satu hal

## Deliverable

Baseline CV dan memo statistik

## Estimasi Waktu

8 sampai 10 jam, dibagi: 2 jam baca konsep, 3 jam ketik kode, 2 jam latihan dan error analysis, 1 jam review dan commit.

## Kriteria Selesai

* [ ] Semua notebook minggu ini bisa `Restart & Run All` tanpa error.
* [ ] Semua latihan dikerjakan tanpa copy paste.
* [ ] Minimal satu commit dengan pesan jelas.
* [ ] Learning log diisi masalah, penyebab, dan solusi.
* [ ] Bisa menjelaskan ulang alur minggu ini tanpa melihat catatan.
