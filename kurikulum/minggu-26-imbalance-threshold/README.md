# Minggu 26 Imbalance Threshold

Bulan 4: Visualisasi, statistika, matematika, ML inti

## Tema

Imbalance dan threshold

## Tujuan Pembelajaran

* Memahami konsep inti minggu ini dengan definisi, analogi, fungsi, dan contoh kode.
* Mampu menulis ulang kode latihan tanpa melihat catatan.
* Mampu menjelaskan satu grafik atau satu hasil eksperimen beserta keputusan.

## Prasyarat

* Minggu sebelumnya selesai dan notebook terkait sudah Run All.
* Environment siap: `python scripts/check_env.py` semua OK.
* Learning log minggu sebelumnya sudah ditulis.

## Bahan Bacaan

* `docs/12-materi-tambahan/07-ensemble-tuning-kalibrasi.md`

## Notebook yang Dijalankan

* `notebooks/10_klasifikasi_dan_metrik_bisnis.ipynb`

## Dataset

`telco`

## Rincian Pembahasan Lengkap

1. Imbalance dan strategi
2. Class weight dan resampling
3. Threshold tuning
4. Biaya false positive dan false negative
5. Cost optimal threshold

Setiap topik di atas wajib dijelaskan dalam empat lapis: definisi, analogi, fungsi dan kegunaan, lalu contoh kode dan kesalahan umum. Setiap grafik wajib punya satu insight dan satu keputusan.

## Latihan

1. Buat threshold table 0.1 sampai 0.9
2. Hitung threshold biaya optimal
3. Bandingkan class weight
4. Tulis rekomendasi threshold
5. Commit

## Deliverable

Threshold table

## Estimasi Waktu

8 sampai 10 jam, dibagi: 2 jam baca konsep, 3 jam ketik kode, 2 jam latihan dan error analysis, 1 jam review dan commit.

## Kriteria Selesai

* [ ] Semua notebook minggu ini bisa `Restart & Run All` tanpa error.
* [ ] Semua latihan dikerjakan tanpa copy paste.
* [ ] Minimal satu commit dengan pesan jelas.
* [ ] Learning log diisi masalah, penyebab, dan solusi.
* [ ] Bisa menjelaskan ulang alur minggu ini tanpa melihat catatan.
