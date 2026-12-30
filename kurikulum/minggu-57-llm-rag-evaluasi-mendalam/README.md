# Minggu 57 Llm Rag Evaluasi Mendalam

Bulan 15: Spesialisasi Computer Vision, NLP Pipeline, dan LLM

## Tema

LLM 13 tahap: tokenizer BPE byte-level, attention, transformer block, language model, LoRA/DPO, RAG hybrid, reranker, MMR, guardrail, agent, evaluasi, serving.

## Tujuan Pembelajaran

* Memahami tokenizer BPE byte-level, encode/decode, fertilitas token.
* Mengimplementasikan positional encoding, causal self attention, multi-head attention, dan transformer block.
* Memahami LoRA/QLoRA dan DPO sebagai tahapan produksi.
* Membangun RAG: chunking FAQ, index sparse+dense, RRF, rerank, MMR, prompt bersitasi, guardrail.
* Mengevaluasi RAG: hit@k, MRR, nDCG, faithfulness, akurasi sitasi, refusal.
* Membangun agent 2 alat dengan batas langkah dan audit log.
* Merencanakan serving, keamanan OWASP LLM, biaya, dan monitoring.

## Prasyarat

* Minggu 42 dan 43 selesai; notebook 18 Run All.
* Minggu 56 disarankan sudah selesai.

## Bahan Bacaan

* `docs/12-materi-tambahan/15-llm-rag-agents.md` (Tahap 0 sampai 12)
* `notebooks/21_llm_tokenizer_attention_rag_evaluasi.ipynb`
* `notebooks/optional/03_attention_dari_nol.ipynb`

## Notebook yang Dijalankan

* `notebooks/21_llm_tokenizer_attention_rag_evaluasi.ipynb`
* `notebooks/18_ai_modern_rag_demo.ipynb`

## Dataset

`data/raw/faq_ara.csv` (30 FAQ Lomba).

## Rincian Pembahasan Lengkap per Tahap

### Tahap 0: Keputusan Prompting vs RAG vs Fine Tuning

* Kapan prompting cukup; kapan RAG wajib; kapan fine tuning lebih tepat.
* Metrik utama: correctness, faithfulness, sitasi, latensi, biaya.

### Tahap 1: Tokenizer dan Data

* Byte-level BPE: mulai dari byte UTF-8, merge pasangan paling sering.
* Encode/decode, penanda akhir kata, fertilitas token.
* Data: dedup, kualitas, split pada level dokumen.

### Tahap 2: Arsitektur Transformer

* Embedding lookup, positional encoding sinusoidal.
* Scaled dot-product attention: `QK^T/sqrt(d_k)`, softmax, `V`.
* Causal mask; multi-head; residual + LayerNorm + feed forward.
* MHA vs MQA vs GQA untuk KV cache.

### Tahap 3: Pretraining

* Next-token prediction, cross entropy, perplexity.
* Optimizer, scaling, data bersih, dedup, decontamination.

### Tahap 4: SFT dan LoRA/QLoRA

* Chat template, mask loss pada prompt.
* LoRA: `W + (alpha/r)BA`; r, alpha, target modules.
* QLoRA 4-bit NF4; evaluasi validasi.

### Tahap 5: Alignment

* DPO loss dengan pasangan chosen/rejected, beta, model referensi.
* Evaluasi keamanan dan penolakan berlebih.

### Tahap 6: Evaluasi LLM

* Perplexity, benchmark tugas, rubrik RAG, LLM-as-judge, evaluasi manusia.
* Kebocoran benchmark/contamination.

### Tahap 7: Ingestion dan Chunking

* Parsing, dedup, chunk per FAQ/paragraf, metadata id.
* Ukuran chunk 300-800 token, overlap 10-20 persen.

### Tahap 8: Embedding dan Index

* Sparse TF-IDF/BM25, dense SVD/embedding, hybrid RRF.
* Normalisasi L2; filter metadata; versi embedding.

### Tahap 9: Retrieval dan Reranking

* Top-k kandidat, rerank lexical/model, MMR, token budget.
* Query expansion; evaluasi hit@k, MRR, nDCG.

### Tahap 10: Generation dan Guardrail

* Prompt dengan aturan sitasi dan penolakan.
* Validasi sitasi; prompt injection; PII; output berbahaya.
* Refusal saat konteks tidak cukup.

### Tahap 11: Agent

* Registry alat, validasi argumen, max_steps, audit log.
* ReAct/function calling; least privilege; human approval.

### Tahap 12: Serving dan Monitoring

* TTFT/TPOT, throughput, KV cache, quantization, vLLM/llama.cpp.
* OWASP LLM top 10.
* Monitoring refusal, sitasi, hit@1, latensi, biaya.

## Latihan

1. Hitung compression dan fertilitas BPE pada 20 FAQ; bandingkan 64 vs 128 merge.
2. Buktikan causal mask nol di atas diagonal untuk semua head.
3. Hitung parameter LoRA `r=8` untuk `d=768`; bandingkan full fine tuning.
4. Bandingkan sparse, dense, hybrid RRF, dan hybrid+rerank pada 16 pertanyaan evaluasi.
5. Tambahkan 5 pertanyaan parafrase baru dan ukur penurunan hit@1.
6. Ubah `top_k` RRF dan `k` RRF; lihat metrik.
7. Uji 20 pola prompt injection pada guardrail; catat false positive/negative.
8. Bangun agent ketiga `sql_query` read-only dengan allowlist tabel.
9. Tulis rubrik evaluasi RAG dan nilai 10 pertanyaan.
10. Commit dengan pesan `minggu-57: LLM RAG evaluasi`.

## Deliverable

* Laporan RAG: tabel retrieval, faithfulness, sitasi, guardrail, agent trace, model card.
* File `reports/rag_evaluation.csv` dan `reports/rag_retrieval_summary.csv`.
* Notebook 21 Run All tanpa error.

## Estimasi Waktu

12 sampai 14 jam.

## Kriteria Selesai

* [ ] Bisa menjelaskan causal attention dan `1/sqrt(d_k)`.
* [ ] Bisa menjelaskan LoRA dan DPO.
* [ ] Bisa menjelaskan kenapa chunking menentukan RAG.
* [ ] Bisa menghitung hit@k, MRR, nDCG.
* [ ] Bisa menulis rubrik evaluasi dan guardrail.
* [ ] Semua latihan dikerjakan dan di-commit.
