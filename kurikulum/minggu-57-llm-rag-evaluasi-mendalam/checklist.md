# Checklist minggu-57-llm-rag-evaluasi-mendalam

Tema: LLM, RAG, agent, evaluasi, serving

## Baca dan Pahami

* [ ] Baca `docs/12-materi-tambahan/15-llm-rag-agents.md` Tahap 0 sampai 12.
* [ ] Jelaskan BPE, attention, causal mask dengan analogi sendiri.
* [ ] Jelaskan perbedaan LoRA, QLoRA, dan full fine tuning.
* [ ] Jelaskan kenapa RAG lebih tepat daripada fine tuning untuk dokumen yang berubah.
* [ ] Jelaskan OWASP LLM top 10.

## Kerjakan

* [ ] Jalankan notebook 21 (`Restart & Run All`).
* [ ] Jalankan optional 03 attention (`Restart & Run All`).
* [ ] Latih BPE byte-level 64 dan 128 merge; catat fertilitas token.
* [ ] Implementasikan causal self attention dan multi-head; cek matriks attention.
* [ ] Jalankan RAG hybrid RRF + rerank + MMR pada FAQ Lomba.
* [ ] Evaluasi hit@k, MRR, nDCG, faithfulness, sitasi pada 16 pertanyaan.
* [ ] Uji guardrail 20 pola prompt injection.
* [ ] Jalankan agent 2 alat dan periksa audit log.
* [ ] Tulis rubrik evaluasi RAG dan nilai 10 pertanyaan.
* [ ] Catat error di Error Log.

## Deliverable

* [ ] Laporan RAG lengkap dan model card.
* [ ] `reports/rag_evaluation.csv`, `reports/rag_retrieval_summary.csv`.
* [ ] Commit `minggu-57: LLM RAG evaluasi`.

## Refleksi

* Konsep paling jelas:
* Konsep perlu diulang:
* Kesalahan paling sering:
* Pertanyaan minggu depan:
* Commit hash:
