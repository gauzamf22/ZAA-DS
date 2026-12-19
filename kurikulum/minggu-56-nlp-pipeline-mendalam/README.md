# Minggu 56 Nlp Pipeline Mendalam

Bulan 15: Spesialisasi Computer Vision, NLP Pipeline, dan LLM

## Tema

NLP 11 tahap dari teks mentah sampai deployment: normalisasi, tokenisasi, BPE, fitur, model klasik, embedding, language model, evaluasi.

## Tujuan Pembelajaran

* Menyusun pipeline teks berversi yang konsisten antara train dan inference.
* Memahami normalisasi, tokenisasi, stopword, stemming, dan kapan teknik itu merusak.
* Membangun TF-IDF word+char, SVD, MLP ringan, dan bigram language model.
* Memilih threshold berbasis biaya pada validasi dan melakukan error analysis.
* Menulis model card NLP dan rencana monitoring.

## Prasyarat

* Minggu 37 dan 38 selesai; notebook 14 Run All.
* Notebook 03, 10 selesai.

## Bahan Bacaan

* `docs/12-materi-tambahan/09-nlp-transformers.md` (Tahap 0 sampai 11)
* `notebooks/20_nlp_pipeline_lengkap.ipynb`
* `notebooks/optional/03_attention_dari_nol.ipynb`

## Notebook yang Dijalankan

* `notebooks/20_nlp_pipeline_lengkap.ipynb`
* `notebooks/14_nlp_dasar_tfidf.ipynb`

## Dataset

`data/raw/sms_spam.tsv` (SMS Spam Collection lokal).

## Rincian Pembahasan Lengkap per Tahap

### Tahap 0: Tugas dan Metrik

* Klasifikasi biner spam vs ham; metrik utama PR AUC dan recall pada precision target.
* Biaya FN vs FP; threshold bukan 0,5 default.

### Tahap 1: Data dan Split

* Baca data mentah, dedup exact dan near-duplicate.
* Split stratified 70/15/15; simpan teks mentah.
* Baseline wajib sebelum model kompleks.

### Tahap 2: Normalisasi

* Unicode NFKC, lowercase, tag URL/email/phone/user.
* Kurangi huruf berulang, hapus tanda baca berlebih.
* Jangan hapus negasi; kamus slang domain harus berversi.

### Tahap 3: Tokenisasi

* Whitespace/regex, word, char, BPE, WordPiece, SentencePiece.
* BPE dari nol: merge pasangan paling sering; penanda akhir kata.
* Fertilitas token bahasa Indonesia; cek panjang token persentil 95.

### Tahap 4: Preprocessing Linguistik

* Stopword: jangan buang negasi.
* Stemming bahasa Indonesia: morfologi produktif; produksi pakai Sastrawi.
* Transformer tidak perlu stemming.

### Tahap 5: Ekstraksi Fitur

* TF-IDF word 1-2 gram + char_wb 3-5 gram.
* Fit hanya di train; transform ke val/test.
* Sparsity, top term per kelas, SVD sebagai embedding topik.

### Tahap 6: Model Klasik dan Threshold

* Naive Bayes, Logistic Regression, Linear SVC dengan CV stratified.
* Threshold biaya FN=10, FP=1 dipilih di validasi.
* Confusion matrix, error analysis FN/FP, kalibrasi.

### Tahap 7: Model Sekuens Neural (Opsional)

* Embedding + pooling, TextCNN, LSTM/GRU, hybrid TF-IDF + embedding.
* Early stopping, mask padding, vocabulary `<unk>`.

### Tahap 8: Transformer dan Fine Tuning

* Tokenizer sesuai model; `max_length`; chat template.
* SFT, LoRA/QLoRA, learning rate kecil, checkpoint best.
* Untuk data kecil, baseline linear dulu.

### Tahap 9: Generation dan Evaluasi

* Decoding greedy/beam/top-k/top-p, temperature.
* Perplexity hanya sebanding untuk tokenizer sama.
* BLEU/ROUGE untuk generation; evaluasi manusia untuk kebenaran.

### Tahap 10: Deployment

* Simpan pipeline + fungsi normalisasi + threshold berversi.
* Uji load menghasilkan prediksi identik, ukur latensi.
* Monitoring panjang teks, distribusi prediksi, confidence rendah, drift kosakata.

### Tahap 11: Bahasa Indonesia

* Slang/alay, campur kode, teks pendek.
* Dataset Indonesia yang sah; evaluasi budaya dan sarkasme.

## Latihan

1. Tambahkan kamus slang 30 entri dan ukur dampaknya pada validasi.
2. Bandingkan word n-gram vs char n-gram vs gabungan pada CV.
3. Bandingkan NB, LogReg, Linear SVC pada PR AUC dan F1.
4. Sweep threshold biaya; buat plot biaya vs threshold.
5. Analisis 10 FN dan 10 FP; kelompokkan penyebab.
6. Latih MLP pada SVD dan bandingkan dengan baseline linear.
7. Bangun bigram LM dan sweep alpha smoothing; laporkan perplexity.
8. Tulis model card NLP.
9. Commit dengan pesan `minggu-56: NLP pipeline lengkap`.

## Deliverable

* Laporan NLP lengkap: tabel CV, threshold, error analysis, perplexity, model card.
* Notebook 20 Run All tanpa error.

## Estimasi Waktu

10 sampai 12 jam.

## Kriteria Selesai

* [ ] Bisa menjelaskan kenapa fitur di-fit hanya di train.
* [ ] Bisa membaca PR AUC vs ROC AUC.
* [ ] Bisa memilih threshold dari validasi berbasis biaya.
* [ ] Bisa menjelaskan BPE dan fertilitas token.
* [ ] Bisa menjelaskan perplexity.
* [ ] Semua latihan dikerjakan dan di-commit.
