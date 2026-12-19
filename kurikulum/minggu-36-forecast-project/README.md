# Minggu 36 Forecast Project

Bulan 8: Unsupervised dan time series

## Tema

Proyek forecasting

## Tujuan Pembelajaran

* Memahami konsep inti minggu ini dengan definisi, analogi, fungsi, dan contoh kode.
* Mampu menulis ulang kode latihan tanpa melihat catatan.
* Mampu menjelaskan satu grafik atau satu hasil eksperimen beserta keputusan.

## Prasyarat

* Minggu sebelumnya selesai dan notebook terkait sudah Run All.
* Environment siap: `python scripts/check_env.py` semua OK.
* Learning log minggu sebelumnya sudah ditulis.

## Bahan Bacaan

* `docs/12-materi-tambahan/08-time-series-lanjut.md`

## Notebook yang Dijalankan

* `notebooks/13_time_series_forecasting.ipynb`

## Dataset

`sales sintetis`

## Rincian Pembahasan Lengkap

1. Walk forward validation
2. LightGBM regressor
3. Residual diagnostics
4. Forecast plot
5. Rekomendasi retrain

Setiap topik di atas wajib dijelaskan dalam empat lapis: definisi, analogi, fungsi dan kegunaan, lalu contoh kode dan kesalahan umum. Setiap grafik wajib punya satu insight dan satu keputusan.

## Latihan

1. Buat backtest 5 fold
2. Bandingkan naive dan LightGBM
3. Plot forecast dan residual
4. Tulis rekomendasi
5. Commit

## Deliverable

Backtest table

## Estimasi Waktu

8 sampai 10 jam, dibagi: 2 jam baca konsep, 3 jam ketik kode, 2 jam latihan dan error analysis, 1 jam review dan commit.

## Kriteria Selesai

* [ ] Semua notebook minggu ini bisa `Restart & Run All` tanpa error.
* [ ] Semua latihan dikerjakan tanpa copy paste.
* [ ] Minimal satu commit dengan pesan jelas.
* [ ] Learning log diisi masalah, penyebab, dan solusi.
* [ ] Bisa menjelaskan ulang alur minggu ini tanpa melihat catatan.
