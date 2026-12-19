# Notebooks: 22 Wajib dan 6 Opsional

Setiap notebook punya struktur yang sama: judul, tujuan, prasyarat, estimasi waktu, kamus istilah, analogi, diagram Mermaid, cell kode bernomor dengan tabel penjelasan baris per baris, latihan, ringkasan, dan checklist. Setiap notebook minimal memuat tiga visualisasi: diagram konsep, grafik data, dan grafik hasil atau evaluasi.

## Urutan Wajib

1. `00_mulai_di_sini.ipynb`
2. `01_python_untuk_data.ipynb`
3. `02_numpy.ipynb`
4. `03_pandas_dasar.ipynb`
5. `04_data_cleaning.ipynb`
6. `05_visualisasi_dan_eda.ipynb`
7. `06_statistika_dan_ab_testing.ipynb`
8. `07_sql_dasar_sampai_window.ipynb`
9. `08_ml_fondasi_dan_pipeline.ipynb`
10. `09_regresi_end_to_end.ipynb`
11. `10_klasifikasi_dan_metrik_bisnis.ipynb`
12. `11_feature_engineering_gbdt_explainability.ipynb`
13. `16_simulasi_ara_its.ipynb`
14. `17_template_notebook_ara.ipynb`
15. `12_unsupervised_clustering_pca_anomaly.ipynb`
16. `13_time_series_forecasting.ipynb`
17. `14_nlp_dasar_tfidf.ipynb`
18. `15_deep_learning_dasar_mlp.ipynb`
19. `18_ai_modern_rag_demo.ipynb`
20. `19_computer_vision_pipeline_lengkap.ipynb`
21. `20_nlp_pipeline_lengkap.ipynb`
22. `21_llm_tokenizer_attention_rag_evaluasi.ipynb`

## Notebook Opsional

* `optional/01_ml_dari_nol.ipynb`
* `optional/02_bayesian_ab_testing.ipynb`
* `optional/03_attention_dari_nol.ipynb`
* `optional/04_recommender_sederhana.ipynb`
* `optional/05_causal_difference_in_differences.ipynb`
* `optional/06_cv_image_enhancement_lanjut.ipynb`

## Cara Menjalankan

Dari root repo:

```bash
jupyter notebook
```

Buka notebook, pilih `Kernel` lalu `Restart & Run All`. Alternatif headless untuk semua notebook:

```bash
python scripts/run_all.py
```

`run_all.py` menjalankan setup data yang belum ada, mengeksekusi 28 notebook dengan kernel bersih, dan menulis `reports/run_summary.json`. Ia berhenti di error pertama.

## Aturan Isi

* Setiap code cell diawali `**Tujuan:**` dan tabel `No | Kode | Arti | Kenapa penting`.
* Setiap grafik wajib punya caption, cara membaca, dan satu insight.
* Setiap notebook memakai seed 42 dan path relatif dari root repo.
* Notebook Kaggle di `kaggle/kernel/notebook.ipynb` self contained dan tidak mengimpor `src`.

## Deliverable yang Dihasilkan

| Notebook | File output |
|---|---|
| 04 | `data/processed/penguins_clean.csv`, `data/processed/cleaning_log.csv` |
| 05 | `reports/figures/eda_insights.csv` |
| 06 | `reports/memo_ab_test.csv` |
| 09 | `models/tips_ridge.joblib` |
| 10 | `reports/churn_model_card.csv` |
| 13 | `reports/forecast_next_30_days.csv` |
| 16 | `reports/submission_ara.csv`, `reports/ara_checklist.csv` |
| 19 | `models/cv_digits_baseline.joblib` beserta tabel enhancement, deteksi, segmentasi |
| 20 | `models/nlp_spam_pipeline.joblib` beserta tabel CV, threshold, perplexity |
| 21 | `reports/rag_evaluation.csv`, `reports/rag_retrieval_summary.csv` |
