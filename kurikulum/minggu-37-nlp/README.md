# Minggu 37 Nlp

Bulan 9: NLP dan deep learning

## Tema

NLP dasar

## Tujuan Pembelajaran

* Memahami konsep inti minggu ini dengan definisi, analogi, fungsi, dan contoh kode.
* Mampu menulis ulang kode latihan tanpa melihat catatan.
* Mampu menjelaskan satu grafik atau satu hasil eksperimen beserta keputusan.

## Prasyarat

* Minggu sebelumnya selesai dan notebook terkait sudah Run All.
* Environment siap: `python scripts/check_env.py` semua OK.
* Learning log minggu sebelumnya sudah ditulis.

## Bahan Bacaan

* `docs/12-materi-tambahan/09-nlp-transformers.md` (Tahap 0 sampai 11)
* `notebooks/14_nlp_dasar_tfidf.ipynb`
* `notebooks/20_nlp_pipeline_lengkap.ipynb` (dibaca dan dijalankan bertahap)

## Notebook yang Dijalankan

* `notebooks/14_nlp_dasar_tfidf.ipynb`
* `notebooks/20_nlp_pipeline_lengkap.ipynb` (Tahap 0 sampai 5)

## Dataset

`sms_spam`

## Rincian Pembahasan Lengkap

1. Tahap 0: tugas dan metrik (PR AUC, recall, biaya kesalahan)
2. Tahap 1: dedup dan split stratified
3. Tahap 2: normalisasi teks berversi, tag URL/email/phone/user, huruf berulang
4. Tahap 3: tokenisasi dan BPE subword dari nol, fertilitas token
5. Tahap 4: stopword dan stemming, jangan buang negasi
6. Tahap 5: TF-IDF word 1-2 gram + char_wb 3-5 gram, fit hanya di train, SVD
7. BoW vs TF-IDF, n gram, sparsity
8. Logistic Regression, Multinomial NB, Linear SVC, CV stratified

Setiap topik di atas wajib dijelaskan dalam empat lapis: definisi, analogi, fungsi dan kegunaan, lalu contoh kode dan kesalahan umum. Setiap grafik wajib punya satu insight dan satu keputusan.

## Latihan

1. Buat spam classifier
2. Bandingkan TF IDF 1 gram dan 2 gram
3. Tulis error analysis
4. Lihat top token
5. Commit

## Deliverable

Spam baseline

## Estimasi Waktu

8 sampai 10 jam, dibagi: 2 jam baca konsep, 3 jam ketik kode, 2 jam latihan dan error analysis, 1 jam review dan commit.

## Kriteria Selesai

* [ ] Semua notebook minggu ini bisa `Restart & Run All` tanpa error.
* [ ] Semua latihan dikerjakan tanpa copy paste.
* [ ] Minimal satu commit dengan pesan jelas.
* [ ] Learning log diisi masalah, penyebab, dan solusi.
* [ ] Bisa menjelaskan ulang alur minggu ini tanpa melihat catatan.
