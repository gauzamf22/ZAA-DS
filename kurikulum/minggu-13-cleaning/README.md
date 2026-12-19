# Minggu 13 Cleaning

Bulan 3: SQL, NumPy, Pandas lanjutan

## Tema

Cleaning lanjut

## Tujuan Pembelajaran

* Memahami konsep inti minggu ini dengan definisi, analogi, fungsi, dan contoh kode.
* Mampu menulis ulang kode latihan tanpa melihat catatan.
* Mampu menjelaskan satu grafik atau satu hasil eksperimen beserta keputusan.

## Prasyarat

* Minggu sebelumnya selesai dan notebook terkait sudah Run All.
* Environment siap: `python scripts/check_env.py` semua OK.
* Learning log minggu sebelumnya sudah ditulis.

## Bahan Bacaan

* `docs/12-materi-tambahan/02-pandas-numpy-lanjut.md`

## Notebook yang Dijalankan

* `notebooks/04_data_cleaning.ipynb`

## Dataset

`penguins, telco`

## Rincian Pembahasan Lengkap

1. Mekanisme missing MCAR MAR MNAR
2. Imputasi median dan modus
3. Deteksi outlier IQR dan Z score
4. Nilai mustahil dan batas domain
5. Leakage safe cleaning

Setiap topik di atas wajib dijelaskan dalam empat lapis: definisi, analogi, fungsi dan kegunaan, lalu contoh kode dan kesalahan umum. Setiap grafik wajib punya satu insight dan satu keputusan.

## Latihan

1. Buat cleaning log lengkap
2. Ubah TotalCharges telco ke numerik
3. Deteksi outlier dan putuskan aksi
4. Tulis perbandingan drop vs impute
5. Simpan CSV bersih

## Deliverable

CSV bersih dan cleaning log

## Estimasi Waktu

8 sampai 10 jam, dibagi: 2 jam baca konsep, 3 jam ketik kode, 2 jam latihan dan error analysis, 1 jam review dan commit.

## Kriteria Selesai

* [ ] Semua notebook minggu ini bisa `Restart & Run All` tanpa error.
* [ ] Semua latihan dikerjakan tanpa copy paste.
* [ ] Minimal satu commit dengan pesan jelas.
* [ ] Learning log diisi masalah, penyebab, dan solusi.
* [ ] Bisa menjelaskan ulang alur minggu ini tanpa melihat catatan.
