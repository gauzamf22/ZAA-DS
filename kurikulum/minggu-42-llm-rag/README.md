# Minggu 42 Llm Rag

Bulan 11: MLOps dan deployment

## Tema

LLM dan RAG

## Tujuan Pembelajaran

* Memahami konsep inti minggu ini dengan definisi, analogi, fungsi, dan contoh kode.
* Mampu menulis ulang kode latihan tanpa melihat catatan.
* Mampu menjelaskan satu grafik atau satu hasil eksperimen beserta keputusan.

## Prasyarat

* Minggu sebelumnya selesai dan notebook terkait sudah Run All.
* Environment siap: `python scripts/check_env.py` semua OK.
* Learning log minggu sebelumnya sudah ditulis.

## Bahan Bacaan

* `docs/12-materi-tambahan/15-llm-rag-agents.md` (Tahap 4 sampai 10)
* `notebooks/21_llm_tokenizer_attention_rag_evaluasi.ipynb`

## Notebook yang Dijalankan

* `notebooks/18_ai_modern_rag_demo.ipynb`
* `notebooks/21_llm_tokenizer_attention_rag_evaluasi.ipynb`

## Dataset

`faq_ara`

## Rincian Pembahasan Lengkap

1. SFT, LoRA/QLoRA, dan alignment DPO (konsep dan rumus)
2. Ingestion FAQ dan chunking per item dengan metadata
3. Index sparse TF-IDF dan dense SVD
4. Hybrid retrieval dengan Reciprocal Rank Fusion
5. Reranker leksikal dan MMR untuk diversitas
6. Token budget konteks
7. Prompt template bersitasi dan refusal
8. Validasi sitasi dan guardrail prompt injection/PII

Setiap topik di atas wajib dijelaskan dalam empat lapis: definisi, analogi, fungsi dan kegunaan, lalu contoh kode dan kesalahan umum. Setiap grafik wajib punya satu insight dan satu keputusan.

## Latihan

1. Jalankan demo RAG
2. Uji 10 pertanyaan
3. Ukur hit rate at k
4. Ubah prompt
5. Commit

## Deliverable

Retrieval demo

## Estimasi Waktu

8 sampai 10 jam, dibagi: 2 jam baca konsep, 3 jam ketik kode, 2 jam latihan dan error analysis, 1 jam review dan commit.

## Kriteria Selesai

* [ ] Semua notebook minggu ini bisa `Restart & Run All` tanpa error.
* [ ] Semua latihan dikerjakan tanpa copy paste.
* [ ] Minimal satu commit dengan pesan jelas.
* [ ] Learning log diisi masalah, penyebab, dan solusi.
* [ ] Bisa menjelaskan ulang alur minggu ini tanpa melihat catatan.
