# Roadmap Lanjutan AI Modern: 10 Bab Beserta Urutan dan Prasyarat

Dokumen ini memandu kamu melanjutkan dari ML tabular ke AI modern untuk kesiapan industri. Setiap bab memuat tujuan, prasyarat, materi inti, praktik minimum, dan referensi utama.

## Urutan 10 Bab

| Bab | Topik | Prasyarat | Praktik minimum |
|---:|---|---|---|
| 1 | Matematika ML dan optimasi | notebook 02, 06 | turunkan gradien regresi, tulis gradient descent dengan NumPy |
| 2 | Algoritma ML dari nol | notebook 08 sampai 11 | implementasi linear, logistic, KNN, K Means dengan NumPy |
| 3 | Ensemble, tuning, kalibrasi | notebook 10, 11 | bandingkan RF, GBDT, blend, isotonic calibration |
| 4 | Time series lanjutan | notebook 13 | backtest walk forward, fitur lag dan kalender |
| 5 | NLP dan Transformer | notebook 14, 18, 20 | normalisasi, BPE, TF-IDF word+char, CV, threshold, attention |
| 6 | Computer vision | notebook 15, 19, optional 06 | loader, image enhancement + ablation, HOG, CNN/transfer learning, IoU/NMS, Dice |
| 7 | Recommender system | notebook 03, 12 | content based dan item item cosine |
| 8 | Causal inference | notebook 06 | Difference in Differences dan parallel trend |
| 9 | MLOps dan deployment | notebook 08 sampai 11 | API FastAPI, Docker, MLflow, monitoring drift |
| 10 | LLM, RAG, dan agent | notebook 18, 21 | BPE, attention, RAG hybrid RRF, rerank, MMR, guardrail, agent, evaluasi |

## Bab 1: Matematika ML

Definisi: matematika ML mempelajari bagaimana model meminimalkan kesalahan dengan kalkulus, aljabar linear, dan probabilitas. Analogi: seperti resep dengan takaran; turunan adalah seberapa besar perubahan rasa saat takaran diubah. Fungsi: memahami kenapa model belajar. Referensi: Mathematics for Machine Learning (Deisenroth), 3Blue1Brown Essence of Linear Algebra.

## Bab 2: Algoritma dari Nol

Definisi: menulis ulang model sederhana dengan NumPy. Analogi: membongkar motor untuk paham cara kerja. Fungsi: menghilangkan rasa kotak hitam. Referensi: StatQuest, latihan di `notebooks/optional/01_ml_dari_nol.ipynb`.

## Bab 3: Ensemble dan Kalibrasi

Definisi: menggabungkan beberapa model dan menyetel probabilitas. Analogi: konsil dokter. Fungsi: meningkatkan skor dan kepercayaan keputusan. Referensi: LightGBM docs, Kaggle tabular handbook, dokumentasi `CalibratedClassifierCV`.

## Bab 4: Time Series

Definisi: memodelkan ketergantungan waktu. Analogi: pola pompa bensin tiap Senin. Fungsi: forecast yang menghormati timeline. Referensi: Forecasting: Principles and Practice (Hyndman), `sklearn.model_selection.TimeSeriesSplit`.

## Bab 5: NLP dan Transformer

Definisi: memproses teks dengan representasi kata dan attention. Analogi: rapat yang tiap peserta bisa berbisik ke peserta relevan. Fungsi: klasifikasi, ringkasan, terjemahan. Referensi: Hugging Face course, Illustrated Transformer, `docs/12-materi-tambahan/09-nlp-transformers.md`, notebook 14 dan 20. Praktik: normalisasi berversi, BPE, TF-IDF word+char, CV, threshold biaya, error analysis, perplexity.

## Bab 6: Computer Vision

Definisi: memproses gambar dengan CNN atau vision transformer. Analogi: memeriksa bukti foto dari kaca pembesar, setelah foto diperbaiki dulu (enhancement). Fungsi: deteksi, klasifikasi, segmentasi. Referensi: fastai fastbook, PyTorch deep learning course, `docs/12-materi-tambahan/10-computer-vision.md`, notebook 19 dan optional 06. Praktik: loader aman, flat field, gamma, contrast stretch, CLAHE, denoise, unsharp, ablation dengan HOG, IoU/NMS, Dice.

## Bab 7: Recommender System

Definisi: memprediksi minat pengguna. Analogi: kasir yang ingat selera pelanggan langganan. Fungsi: produk dan konten yang personal. Referensi: Recommender Systems Handbook, kursus Google.

## Bab 8: Causal Inference

Definisi: mengukur efek sebab akibat, bukan sekadar korelasi. Analogi: membandingkan dua kelas dengan kecenderungan siswa setara. Fungsi: menilai kebijakan. Referensi: Causal Inference for the Brave and True (Facure), Causal Inference: The Mixtape.

## Bab 9: MLOps dan Deployment

Definisi: praktik membawa model ke produksi secara aman. Analogi: pabrik dengan QUALITY CONTROL. Fungsi: model bisa dipakai, dipantau, dan diperbarui. Referensi: DataTalksClub mlops-zoomcamp, Made With ML.

## Bab 10: LLM, RAG, dan Agent

Definisi: memakai model bahasa besar dikombinasikan retrieval dan alat. Analogi: pustakawan yang bisa mencari buku lalu menelepon ahli. Fungsi: otomasi pengetahuan dan layanan. Referensi: Hugging Face course, LLMs from scratch (Raschka), `docs/12-materi-tambahan/15-llm-rag-agents.md`, notebook 18 dan 21. Praktik: BPE, causal attention, transformer block, RAG hybrid RRF, rerank, MMR, guardrail, agent, evaluasi hit@k/MRR/faithfulness.

## Peta 6 Bulan Lanjutan

| Bulan | Fokus | Deliverable |
|---|---|---|
| 1 | matematika dan algoritma dari nol | dua notebook implementasi NumPy |
| 2 | ensemble, kalibrasi, time series | dua project model dengan laporan |
| 3 | NLP dan Transformer | klasifikasi teks dan demo attention |
| 4 | computer vision dan recommender | dua project portofolio |
| 5 | causal inference dan MLOps | API Docker dan laporan causal |
| 6 | LLM, RAG, agent | demo RAG dengan evaluasi |
