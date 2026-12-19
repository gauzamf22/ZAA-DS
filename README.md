# Belajar Data Science, Machine Learning, dan AI dari Nol

Repo ini adalah kurikulum belajar 1 tahun yang konkret untuk Data Science, Machine Learning, dan AI, sekaligus markas persiapan lomba **ARA ITS 8.0**. Semua materi berbahasa Indonesia, dataset disimpan lokal, dan setiap notebook dirancang bisa dijalankan ulang dari awal tanpa error.

**Judul publikasi Kaggle:** Belajar Data Science dan Machine Learning Lengkap

Catatan: Kaggle menolak judul lebih dari 50 karakter. Judul rencana yang lebih panjang dipendekkan menjadi 49 karakter agar API menerima push. ID kernel mengikuti slug asli yang diturunkan Kaggle dari judul.

## Quickstart

```bash
cd "D:/DATA SCIENCE/belajar-data-science"
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python scripts/check_env.py
python scripts/fetch_data.py
python scripts/make_extra_data.py
python scripts/setup_sql.py
python scripts/build_visuals.py
python scripts/run_all.py
python scripts/build_pdf.py
```

Jika ingin menjalankan notebook secara manual, buka Jupyter dari root repo lalu pilih `notebooks/00_mulai_di_sini.ipynb`.

## Urutan Belajar

Ikuti urutan ini satu per satu. Selesaikan satu notebook sampai bisa menjelaskan ulang alurnya tanpa melihat kode, baru pindah.

1. `notebooks/00_mulai_di_sini.ipynb`
2. `notebooks/01_python_untuk_data.ipynb`
3. `notebooks/02_numpy.ipynb`
4. `notebooks/03_pandas_dasar.ipynb`
5. `notebooks/04_data_cleaning.ipynb`
6. `notebooks/05_visualisasi_dan_eda.ipynb`
7. `notebooks/06_statistika_dan_ab_testing.ipynb`
8. `notebooks/07_sql_dasar_sampai_window.ipynb`
9. `notebooks/08_ml_fondasi_dan_pipeline.ipynb`
10. `notebooks/09_regresi_end_to_end.ipynb`
11. `notebooks/10_klasifikasi_dan_metrik_bisnis.ipynb`
12. `notebooks/11_feature_engineering_gbdt_explainability.ipynb`
13. `notebooks/16_simulasi_ara_its.ipynb`
14. `notebooks/17_template_notebook_ara.ipynb`
15. `notebooks/12_unsupervised_clustering_pca_anomaly.ipynb`
16. `notebooks/13_time_series_forecasting.ipynb`
17. `notebooks/14_nlp_dasar_tfidf.ipynb`
18. `notebooks/15_deep_learning_dasar_mlp.ipynb`
19. `notebooks/18_ai_modern_rag_demo.ipynb`
20. `notebooks/19_computer_vision_pipeline_lengkap.ipynb`
21. `notebooks/20_nlp_pipeline_lengkap.ipynb`
22. `notebooks/21_llm_tokenizer_attention_rag_evaluasi.ipynb`

Enam notebook tambahan ada di `notebooks/optional/`, termasuk `06_cv_image_enhancement_lanjut.ipynb`, dan lima belas deep dive ada di `docs/12-materi-tambahan/`. Dokumen 09, 10, dan 15 berisi pipeline tahap demi tahap NLP, CV (termasuk image enhancement), dan LLM/RAG. Ikuti Mode Lomba ARA sampai 23 Januari 2027, lalu lanjut Mode All In.

## Struktur Repo

| Lapis | Folder | Tanggung jawab |
|---|---|---|
| Kurikulum | `kurikulum/` | 57 folder minggu berisi tema, tujuan, bacaan, checklist; bulan 15 fokus CV, NLP pipeline, LLM |
| Teori | `docs/` | 15 dokumen inti, 15 deep dive, handbook, PDF, 15 diagram |
| Praktik | `notebooks/` | 22 notebook wajib dan 6 notebook opsional |
| Kode | `src/`, `scripts/` | Helper yang dipakai ulang dan otomasi build |
| Data | `data/` | Dataset mentah, data simulasi ARA, dan database SQLite |
| Hasil | `reports/`, `models/` | Ringkasan eksekusi, submission simulasi, artefak model |
| Publikasi | `kaggle/` | Notebook self contained dan metadata push Kaggle |

## Alur Data Science

```mermaid
flowchart TD
    A[Pertanyaan bisnis] --> B[Pahami data]
    B --> C[Bersihkan data]
    C --> D[EDA dan visualisasi]
    D --> E[Feature engineering]
    E --> F[Baseline model]
    F --> G[Evaluasi dan error analysis]
    G --> H{Naik CV?}
    H -- belum --> I[Ubah satu hal dan uji hipotesis]
    I --> E
    H -- ya --> J[Model final dan threshold]
    J --> K[Storytelling dan keputusan]
    K --> L[Deploy dan monitoring]
```

Diagram yang sama tersedia sebagai gambar di `docs/assets/01-flow-data-science.png`.

## Roadmap 1 Tahun

* Bulan 1: orientasi, Python, NumPy, Pandas, cleaning, visualisasi, statistik, dan SQL.
* Bulan 2: fondasi ML, regresi, klasifikasi, feature engineering, GBDT, explainability, dan simulasi ARA.
* Bulan 3: unsupervised, time series, NLP, deep learning dasar, dan AI modern.
* Bulan 4 sampai 6: proyek, MLOps, deployment, capstone, dan portofolio.
* Bulan 7 sampai 12: spesialisasi, mock interview, review, dan persiapan ARA berikutnya.

Detail mingguan: `docs/00-peta-belajar-1-tahun.md` dan `kurikulum/README.md`.

## Aturan Belajar

1. Tulis ulang kode dari ingatan. Jangan copy paste.
2. Setiap grafik harus punya satu insight dan satu keputusan.
3. Setiap eksperimen mengubah satu hal. Catat hipotesis, skor CV, dan keputusan.
4. Jangan menyentuh test set untuk memilih model.
5. Jangan memakai fitur yang tidak tersedia saat prediksi.
6. Setiap error dicatat di learning log: masalah, penyebab, solusi.
7. Satu minggu sekali buka notebook kosong dan ulangi alur EDA sampai baseline tanpa melihat catatan.

## Repositori GitHub

* Remote: https://github.com/gauzamf22/belajar-data-science-lengkap-
* Status: semua file sudah di-push ke branch `main`
* Catatan: repo saat ini publik. Jika aturan ARA mewajibkan privat, ubah visibility di GitHub Settings sebelum lomba.

## Publikasi Kaggle

* Notebook Kaggle: `kaggle/kernel/notebook.ipynb`
* Metadata: `kaggle/kernel/kernel-metadata.json`
* Push: `python scripts/push_kaggle.py`
* Verifikasi lokal: `python scripts/run_kaggle_notebook.py`
* URL: https://www.kaggle.com/code/muhammadgauzafaliha/belajar-data-science-dan-machine-learning-lengkap
* Status: COMPLETE versi 3 (materi CV, NLP, dan LLM tahap demi tahap)

Notebook Kaggle bersifat self contained, memakai dataset bawaan Scikit Learn dan data sintetis di dalam notebook, serta privat secara default sesuai aturan ARA.

## Checklist Status

* [x] Struktur repo, `requirements.txt`, `.gitignore`
* [x] Modul `src` dan `scripts`
* [x] Dataset lokal dan data simulasi ARA
* [x] 22 notebook wajib dan 6 notebook opsional
* [x] 57 folder kurikulum termasuk bulan 15 spesialisasi CV, NLP, LLM
* [x] 15 dokumen inti dan 15 deep dive
* [x] 15 diagram di `docs/assets/`
* [x] Handbook dan PDF
* [x] Notebook Kaggle dan pipeline push
* [ ] Enam belas minggu ARA dijalankan pengguna
* [x] Push remote GitHub ke `gauzamf22/belajar-data-science-lengkap-`
* [ ] Ubah visibility repo menjadi privat jika disyaratkan ARA
