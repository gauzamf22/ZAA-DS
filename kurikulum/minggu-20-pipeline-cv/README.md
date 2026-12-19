# Minggu 20 Pipeline Cv

Bulan 4: Visualisasi, statistika, matematika, ML inti

## Tema

Pipeline dan CV

## Tujuan Pembelajaran

* Memahami konsep inti minggu ini dengan definisi, analogi, fungsi, dan contoh kode.
* Mampu menulis ulang kode latihan tanpa melihat catatan.
* Mampu menjelaskan satu grafik atau satu hasil eksperimen beserta keputusan.

## Prasyarat

* Minggu sebelumnya selesai dan notebook terkait sudah Run All.
* Environment siap: `python scripts/check_env.py` semua OK.
* Learning log minggu sebelumnya sudah ditulis.

## Bahan Bacaan

* `docs/02-struktur-proyek-dan-notebook.md`

## Notebook yang Dijalankan

* `notebooks/08_ml_fondasi_dan_pipeline.ipynb`

## Dataset

`titanic`

## Rincian Pembahasan Lengkap

1. KFold, StratifiedKFold, GroupKFold, TimeSeriesSplit
2. cross_validate dan scoring
3. OOF prediction
4. Reproducibility seed 42
5. Menyimpan pipeline

Setiap topik di atas wajib dijelaskan dalam empat lapis: definisi, analogi, fungsi dan kegunaan, lalu contoh kode dan kesalahan umum. Setiap grafik wajib punya satu insight dan satu keputusan.

## Latihan

1. Bandingkan 4 jenis CV
2. Buat tabel CV 3 model
3. Tulis OOF helper di notebook
4. Uji pipeline pada data baru
5. Dokumentasikan pilihan CV

## Deliverable

Tabel CV

## Estimasi Waktu

8 sampai 10 jam, dibagi: 2 jam baca konsep, 3 jam ketik kode, 2 jam latihan dan error analysis, 1 jam review dan commit.

## Kriteria Selesai

* [ ] Semua notebook minggu ini bisa `Restart & Run All` tanpa error.
* [ ] Semua latihan dikerjakan tanpa copy paste.
* [ ] Minimal satu commit dengan pesan jelas.
* [ ] Learning log diisi masalah, penyebab, dan solusi.
* [ ] Bisa menjelaskan ulang alur minggu ini tanpa melihat catatan.
