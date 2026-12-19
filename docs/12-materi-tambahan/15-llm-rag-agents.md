# LLM, RAG, dan Agent

## Definisi

LLM adalah model bahasa besar yang dilatih memprediksi token berikutnya. RAG menggabungkan pencarian dokumen dengan LLM agar jawaban berbasis sumber. Agent adalah sistem yang merencanakan langkah, memanggil alat, dan mengevaluasi hasil.

## Analogi

LLM seperti pustakawan yang sangat fasih tetapi bisa berhalusinasi. RAG memberinya rak buku terbuka dan aturan untuk mengutip. Agent memberinya telepon untuk menelepon ahli, kalkulator, dan papan rencana.

## Fungsi dan Kegunaan

1. Tanya jawab atas dokumen internal.
2. Ringkasan dan ekstraksi informasi.
3. Otomasi alur kerja dengan alat.

## Pipeline RAG

```text
Dokumen -> chunk -> embedding -> vector store
Pertanyaan -> embedding -> top k retrieval -> prompt -> LLM -> jawaban + sitasi
```

Di notebook 18, retrieval memakai TF IDF dan cosine similarity agar tanpa API.

## Retrieval TF IDF dan Cosine

```python
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

docs = [
    "Data leakage terjadi saat informasi target bocor ke fitur",
    "Cross validation membagi data latih menjadi beberapa fold",
    "LightGBM adalah algoritma gradient boosting yang cepat",
]
questions = "Apa itu data leakage?"

vec = TfidfVectorizer()
matrix = vec.fit_transform(docs)
q = vec.transform([questions])
scores = cosine_similarity(q, matrix).ravel()
top_idx = scores.argsort()[::-1][:2]
for i in top_idx:
    print(round(scores[i], 3), docs[i])
```

## Prompt Template

```python
PROMPT = """Jawab hanya berdasarkan konteks di bawah.
Jika konteks tidak cukup, jawab: TIDAK TAHU.
Sertakan nomor sumber.

Konteks:
{context}

Pertanyaan: {question}
Jawaban:"""
```

## Evaluasi Retrieval

* Hit rate at k: apakah dokumen relevan ada di top k.
* MRR: rata rata reciprocal rank.
* Precision at k.

```python
def hit_rate_at_k(relevant_ids, retrieved_ids, k=3):
    return 1.0 if set(relevant_ids) & set(retrieved_ids[:k]) else 0.0
```

## Guardrail

1. Jawab hanya dari konteks.
2. Sertakan sitasi.
3. Batasi topik berbahaya.
4. Validasi format output.
5. Catat input dan output untuk audit tanpa data pribadi.
6. Jangan membocorkan prompt sistem atau rahasia.

## Kapan Dipakai

* Dokumen pengetahuan sering berubah.
* Butuh jawaban dengan sumber.
* Tidak mau melatih ulang model.

## Kesalahan Umum

1. Chunk terlalu besar atau terlalu kecil.
2. Hanya mengandalkan kemiripan kata tanpa embedding.
3. Tidak mengevaluasi retrieval.
4. LLM menjawab di luar konteks.
5. Tidak ada batas biaya dan jumlah langkah agent.

## Latihan

1. Jalankan retrieval di `notebooks/18_ai_modern_rag_demo.ipynb`.
2. Ukur hit rate at 1 dan 3.
3. Ubah prompt untuk memaksa sitasi.
4. Tambahkan guardrail pertanyaan kosong.
5. Rancang agent kecil dengan dua alat.

## Referensi

* Hugging Face LLM Course.
* rasbt/LLMs-from-scratch.
* chiphuyen/dmls-book.
* notebook 18 dan optional 03.
