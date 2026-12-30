# 20 Ide Proyek Berjenjang untuk Siap Industri

Setiap ide memuat tujuan, data, langkah kunci, metrik, dan artefak. Pilih satu proyek per fase belajar.

| No | Level | Proyek | Data | Metrik | Artefak |
|---:|---|---|---|---|---|
| 1 | Pemula | Analisis Titanic end to end | titanic | akurasi dan insight | notebook EDA dan model |
| 2 | Pemula | Analisis tip restoran | tips | MAE | laporan regresi |
| 3 | Pemula | Segmentasi penguin | penguins | silhouette | visualisasi cluster |
| 4 | Pemula | Data cleaning challenge | penguins, telco | jumlah missing dan duplikat | CSV bersih dan log |
| 5 | Pemula | Query bisnis SQL | belajar.db | 20 query benar | laporan SQL |
| 6 | Menengah | Churn telco | telco | ROC AUC, cost | model card churn |
| 7 | Menengah | A/B test landing page | sintetis | p value, power | memo keputusan |
| 8 | Menengah | Forecasting penjualan | sintetis 730 hari | MAE, RMSE, MAPE | backtest table |
| 9 | Menengah | Spam classifier | sms_spam | F1, PR AUC | klasifikasi teks |
| 10 | Menengah | Simulasi Lomba | ara_practice | ROC AUC, blend | submission dan slide |
| 11 | Menengah | Anomaly transaksi | sintetis | precision at k | daftar anomali |
| 12 | Menengah | Feature store sederhana | titanic, telco | konsistensi fitur | modul `src` dan test |
| 13 | Lanjut | Rekomendasi produk | transaksi sintetis | precision at k | demo rekomendasi |
| 14 | Lanjut | MLP digits | load_digits | akurasi | perbandingan model |
| 15 | Lanjut | RAG FAQ Lomba | faq_ara | retrieval hit rate | demo RAG lokal |
| 16 | Lanjut | Causal DiD | sintetis | estimasi efek | laporan causal |
| 17 | Lanjut | Model deployment API | churn | latency, error rate | FastAPI dan Docker |
| 18 | Lanjut | Monitoring drift | churn | PSI, alert | dashboard sederhana |
| 19 | Portofolio | Capstone end to end | pilihan | metrik bisnis | repo, README, video |
| 20 | Portofolio | Spesialisasi (NLP, CV, LLM, atau time series) | pilihan | metrik domain | repo dan blog |

## Format Wajib Setiap Proyek

1. Masalah bisnis dan metrik sukses.
2. Dataset dan lisensi.
3. EDA minimal 5 insight dengan keputusan.
4. Baseline dan model candidates.
5. CV dan error analysis.
6. Interpretasi model.
7. Rekomendasi dan batasan.
8. Cara menjalankan ulang.

## Rubrik Penilaian Sendiri

| Aspek | Bobot | Kriteria lulus |
|---|---:|---|
| Masalah dan metrik | 15 | metrik bisnis dan ML selaras |
| Kualitas data | 15 | cleaning aman, tidak leakage |
| Modeling | 20 | baseline, CV, error analysis |
| Interpretasi | 20 | insight dan keputusan jelas |
| Reproducibility | 15 | bisa dijalankan ulang, seed tetap |
| Komunikasi | 15 | README dan presentasi jelas |
