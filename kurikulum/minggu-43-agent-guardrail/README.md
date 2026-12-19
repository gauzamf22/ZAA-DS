# Minggu 43 Agent Guardrail

Bulan 11: MLOps dan deployment

## Tema

Agent dan guardrail

## Tujuan Pembelajaran

* Memahami konsep inti minggu ini dengan definisi, analogi, fungsi, dan contoh kode.
* Mampu menulis ulang kode latihan tanpa melihat catatan.
* Mampu menjelaskan satu grafik atau satu hasil eksperimen beserta keputusan.

## Prasyarat

* Minggu sebelumnya selesai dan notebook terkait sudah Run All.
* Environment siap: `python scripts/check_env.py` semua OK.
* Learning log minggu sebelumnya sudah ditulis.

## Bahan Bacaan

* `docs/12-materi-tambahan/15-llm-rag-agents.md` (Tahap 10 sampai 12)
* `notebooks/21_llm_tokenizer_attention_rag_evaluasi.ipynb`

## Notebook yang Dijalankan

* `notebooks/18_ai_modern_rag_demo.ipynb`
* `notebooks/21_llm_tokenizer_attention_rag_evaluasi.ipynb`

## Dataset

`faq_ara`

## Rincian Pembahasan Lengkap

1. Agent loop dengan registry alat, validasi argumen, max_steps, audit log
2. Evaluasi retrieval: hit@1, hit@3, MRR, nDCG@3 untuk sparse, dense, hybrid RRF, rerank
3. Evaluasi jawaban: faithfulness, akurasi sitasi, refusal
4. Guardrail input: prompt injection, PII, input kosong/terlalu panjang
5. Guardrail output: validasi sitasi dan skema JSON
6. Keamanan OWASP LLM top 10 dan mitigasi
7. Latensi retrieval vs generation, token budget, biaya
8. Monitoring: refusal rate, sitasi, hit@1, latensi p95, biaya

Setiap topik di atas wajib dijelaskan dalam empat lapis: definisi, analogi, fungsi dan kegunaan, lalu contoh kode dan kesalahan umum. Setiap grafik wajib punya satu insight dan satu keputusan.

## Latihan

1. Buat evaluasi RAG 10 pertanyaan
2. Tambahkan guardrail
3. Tulis daftar risiko
4. Rancang agent sederhana
5. Commit

## Deliverable

Evaluasi RAG

## Estimasi Waktu

8 sampai 10 jam, dibagi: 2 jam baca konsep, 3 jam ketik kode, 2 jam latihan dan error analysis, 1 jam review dan commit.

## Kriteria Selesai

* [ ] Semua notebook minggu ini bisa `Restart & Run All` tanpa error.
* [ ] Semua latihan dikerjakan tanpa copy paste.
* [ ] Minimal satu commit dengan pesan jelas.
* [ ] Learning log diisi masalah, penyebab, dan solusi.
* [ ] Bisa menjelaskan ulang alur minggu ini tanpa melihat catatan.
