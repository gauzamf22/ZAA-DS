# Minggu 41 Transformer

Bulan 11: MLOps dan deployment

## Tema

Transformer dan attention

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
* `docs/12-materi-tambahan/15-llm-rag-agents.md` (Tahap 1 sampai 3)

## Notebook yang Dijalankan

* `notebooks/18_ai_modern_rag_demo.ipynb`
* `notebooks/21_llm_tokenizer_attention_rag_evaluasi.ipynb`
* `notebooks/optional/03_attention_dari_nol.ipynb`

## Dataset

`faq_ara`

## Rincian Pembahasan Lengkap

1. Tokenizer BPE byte-level, encode/decode, fertilitas token
2. Embedding lookup dan positional encoding sinusoidal
3. Query Key Value dan scaled dot product attention `QK^T/sqrt(d_k)`
4. Softmax, causal mask, pembuktian nol di atas diagonal
5. Multi head attention dan transformer block (LayerNorm, GELU FFN, residual)
6. KV cache dan MQA/GQA
7. Bigram neural LM, cross entropy, perplexity, gradient descent

Setiap topik di atas wajib dijelaskan dalam empat lapis: definisi, analogi, fungsi dan kegunaan, lalu contoh kode dan kesalahan umum. Setiap grafik wajib punya satu insight dan satu keputusan.

## Latihan

1. Implementasikan attention NumPy
2. Visualisasikan attention matrix
3. Bandingkan dengan dan tanpa mask
4. Tulis catatan
5. Commit

## Deliverable

Attention demo

## Estimasi Waktu

8 sampai 10 jam, dibagi: 2 jam baca konsep, 3 jam ketik kode, 2 jam latihan dan error analysis, 1 jam review dan commit.

## Kriteria Selesai

* [ ] Semua notebook minggu ini bisa `Restart & Run All` tanpa error.
* [ ] Semua latihan dikerjakan tanpa copy paste.
* [ ] Minimal satu commit dengan pesan jelas.
* [ ] Learning log diisi masalah, penyebab, dan solusi.
* [ ] Bisa menjelaskan ulang alur minggu ini tanpa melihat catatan.
