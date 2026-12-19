# Minggu 17 Inferensi Ab

Bulan 4: Visualisasi, statistika, matematika, ML inti

## Tema

Inferensi dan A/B

## Tujuan Pembelajaran

* Memahami konsep inti minggu ini dengan definisi, analogi, fungsi, dan contoh kode.
* Mampu menulis ulang kode latihan tanpa melihat catatan.
* Mampu menjelaskan satu grafik atau satu hasil eksperimen beserta keputusan.

## Prasyarat

* Minggu sebelumnya selesai dan notebook terkait sudah Run All.
* Environment siap: `python scripts/check_env.py` semua OK.
* Learning log minggu sebelumnya sudah ditulis.

## Bahan Bacaan

* `docs/12-materi-tambahan/05-statistika-bayesian.md`

## Notebook yang Dijalankan

* `notebooks/06_statistika_dan_ab_testing.ipynb`
* `notebooks/optional/02_bayesian_ab_testing.ipynb`

## Dataset

`A/B sintetis`

## Rincian Pembahasan Lengkap

1. Hipotesis nol dan alternatif
2. t test, Welch, Mann Whitney, chi square, ANOVA
3. Power, MDE, ukuran sampel
4. Bootstrap interval
5. Bayesian posterior dan credible interval

Setiap topik di atas wajib dijelaskan dalam empat lapis: definisi, analogi, fungsi dan kegunaan, lalu contoh kode dan kesalahan umum. Setiap grafik wajib punya satu insight dan satu keputusan.

## Latihan

1. Analisis A/B 20000 user
2. Hitung power dan MDE
3. Tulis memo ship atau tidak
4. Bandingkan frequentist dan Bayesian
5. Tambahkan guardrail

## Deliverable

Memo keputusan A/B

## Estimasi Waktu

8 sampai 10 jam, dibagi: 2 jam baca konsep, 3 jam ketik kode, 2 jam latihan dan error analysis, 1 jam review dan commit.

## Kriteria Selesai

* [ ] Semua notebook minggu ini bisa `Restart & Run All` tanpa error.
* [ ] Semua latihan dikerjakan tanpa copy paste.
* [ ] Minimal satu commit dengan pesan jelas.
* [ ] Learning log diisi masalah, penyebab, dan solusi.
* [ ] Bisa menjelaskan ulang alur minggu ini tanpa melihat catatan.
