# Aset Diagram

Folder ini berisi 15 diagram penjelas dalam format PNG 200 dpi dan SVG. Semua diagram dibuat ulang oleh `scripts/build_visuals.py`.

## Daftar Diagram

| No | File | Judul | Cara membaca | Insight dan keputusan | Notebook yang memakai |
|---:|---|---|---|---|---|
| 1 | `01-flow-data-science.png` | Flow Data Science | ikuti panah dari pertanyaan bisnis sampai monitoring | setiap tahap harus menghasilkan keputusan | 00, 05, 16 |
| 2 | `02-crisp-dm.png` | Siklus CRISP DM | mulai dari Business Understanding lalu ikuti lingkaran | evaluasi boleh mengembalikan ke fase sebelumnya | 00, 08 |
| 3 | `03-train-validation-test.png` | Train Validation Test | data latih dipakai fit dan CV, test dikunci | preprocessing harus di-fit di data latih saja | 08, 09, 10, 16 |
| 4 | `04-bias-variance.png` | Bias Variance | lihat titik terendah kurva error total | model terlalu sederhana underfit, terlalu kompleks overfit | 08, 10, 15 |
| 5 | `05-confusion-matrix.png` | Confusion Matrix | baca empat kotak TN FP FN TP | biaya FP dan FN berbeda, threshold dipilih dengan biaya | 10, 11, 16 |
| 6 | `06-roc-pr.png` | ROC dan PR | bandingkan dua kurva kiri dan kanan | data imbalance lebih cocok PR AUC | 10, 14, 16 |
| 7 | `07-kmeans.png` | K Means | lihat titik berkumpul di centroid | standarisasi fitur dan pilih K dengan silhouette | 12 |
| 8 | `08-pca.png` | PCA | lihat arah panah varians PC1 dan PC2 | PC1 mempertahankan varians terbesar | 12 |
| 9 | `09-neural-network.png` | Neural Network | ikuti forward, loss, backward, update | MLP perlu early stopping dan regularisasi | 15, optional 03 |
| 10 | `10-rag-flow.png` | Alur RAG | ikuti dokumen ke vector store lalu pertanyaan ke retrieval | kualitas RAG ditentukan retrieval | 18 |
| 11 | `11-ara-timeline.png` | Timeline ARA | baca milestone W0 sampai W4 | fokus CV dan notebook Run All, bukan public leaderboard | 16, 17 |
| 12 | `12-notebook-architecture.png` | Arsitektur Notebook | lihat hubungan markdown, code, output, latihan, ringkasan | notebook harus bisa dibaca orang lain | semua notebook |
| 13 | `13-cv-pipeline.png` | Pipeline CV 12 Tahap | ikuti tahap 0 sampai 11; perhatikan enhancement dan augmentasi | enhancement diukur dengan ablation, augmentasi hanya train | 19, optional 06 |
| 14 | `14-nlp-pipeline.png` | Pipeline NLP 11 Tahap | ikuti teks mentah sampai deployment | normalisasi dan tokenisasi harus konsisten | 20 |
| 15 | `15-llm-lifecycle.png` | Siklus LLM 13 Tahap | ikuti tokenizer, transformer, SFT, evaluasi, RAG, agent | evaluasi retrieval dan groundedness wajib | 21 |

## Format

* PNG 200 dpi untuk dokumen dan presentasi.
* SVG untuk kualitas vektor tanpa pecah.
* Semua file dihasilkan dari `scripts/build_visuals.py`; jangan diedit manual.

## Cara Membuat Ulang

```bash
python scripts/build_visuals.py
```

## Cara Memakai di Notebook

```python
from IPython.display import Image, display
from src.paths import ASSETS
display(Image(filename=str(ASSETS / "01-flow-data-science.png")))
```
