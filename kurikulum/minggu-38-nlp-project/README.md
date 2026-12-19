# Minggu 38 Nlp Project

Bulan 9: NLP dan deep learning

## Tema

Proyek NLP

## Tujuan Pembelajaran

* Memahami konsep inti minggu ini dengan definisi, analogi, fungsi, dan contoh kode.
* Mampu menulis ulang kode latihan tanpa melihat catatan.
* Mampu menjelaskan satu grafik atau satu hasil eksperimen beserta keputusan.

## Prasyarat

* Minggu sebelumnya selesai dan notebook terkait sudah Run All.
* Environment siap: `python scripts/check_env.py` semua OK.
* Learning log minggu sebelumnya sudah ditulis.

## Bahan Bacaan

* `docs/12-materi-tambahan/09-nlp-transformers.md`
* `notebooks/20_nlp_pipeline_lengkap.ipynb` (Tahap 5 sampai 10)

## Notebook yang Dijalankan

* `notebooks/14_nlp_dasar_tfidf.ipynb`
* `notebooks/20_nlp_pipeline_lengkap.ipynb`

## Dataset

`sms_spam`

## Rincian Pembahasan Lengkap

1. Pipeline teks lengkap dengan fitur word+char
2. Class weight, kalibrasi, dan threshold biaya di validasi
3. Error analysis 10 FN dan 10 FP
4. Interpretasi koefisien dan top term per kelas
5. Embedding SVD, MLP ringan, cosine similarity
6. Bigram language model dan perplexity
7. Model card: tujuan, preprocessing, metrik, latensi, batasan, monitoring
8. Laporan portofolio

Setiap topik di atas wajib dijelaskan dalam empat lapis: definisi, analogi, fungsi dan kegunaan, lalu contoh kode dan kesalahan umum. Setiap grafik wajib punya satu insight dan satu keputusan.

## Latihan

1. Rapikan pipeline teks
2. Tulis laporan NLP
3. Buat 10 contoh salah klasifikasi
4. Usulkan perbaikan
5. Commit

## Deliverable

Laporan NLP

## Estimasi Waktu

8 sampai 10 jam, dibagi: 2 jam baca konsep, 3 jam ketik kode, 2 jam latihan dan error analysis, 1 jam review dan commit.

## Kriteria Selesai

* [ ] Semua notebook minggu ini bisa `Restart & Run All` tanpa error.
* [ ] Semua latihan dikerjakan tanpa copy paste.
* [ ] Minimal satu commit dengan pesan jelas.
* [ ] Learning log diisi masalah, penyebab, dan solusi.
* [ ] Bisa menjelaskan ulang alur minggu ini tanpa melihat catatan.
