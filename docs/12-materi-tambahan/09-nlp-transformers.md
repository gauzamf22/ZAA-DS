# NLP dan Transformer

## Definisi

NLP adalah pemrosesan bahasa manusia oleh mesin. Transformer adalah arsitektur neural network berbasis self attention yang menjadi dasar model bahasa modern.

## Analogi

Kalimat adalah rapat. Setiap kata peserta boleh mendengar semua peserta lain, tetapi memberi perhatian lebih pada peserta yang relevan. Attention adalah cara menentukan siapa yang paling penting didengar.

## Fungsi dan Kegunaan

1. Klasifikasi teks, sentimen, spam.
2. Ringkasan dan ekstraksi informasi.
3. Terjemahan, tanya jawab, dan pencarian semantik.
4. Dasar LLM dan RAG.

## Dari TF IDF ke Embedding

```python
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression

texts = [
    "promo menang besar sekarang",
    "besok rapat jam sembilan",
    "menang hadiah gratis",
    "jadwal rapat sudah diubah",
]
labels = [1, 0, 1, 0]

model = Pipeline([
    ("tfidf", TfidfVectorizer(ngram_range=(1, 2))),
    ("clf", LogisticRegression()),
])
model.fit(texts, labels)
print(model.predict(["gratis hadiah menang"]))
```

TF IDF mengandalkan frekuensi kata. Embedding mempelajari vektor makna sehingga "beli" dan "membeli" berdekatan.

## Self Attention

Softmax attention:

$$\text{Attention}(Q, K, V) = \text{softmax}\left(\frac{QK^T}{\sqrt{d_k}}\right)V$$

Bagian-bagian:

* Query: apa yang dicari token.
* Key: kunci pencocokan token.
* Value: isi yang dibawa token.
* Scaling: mencegah nilai terlalu besar sebelum softmax.
* Causal mask: mencegah melihat token masa depan.

## Kode Attention NumPy

```python
import numpy as np

def softmax(x):
    x = x - x.max(axis=-1, keepdims=True)
    exp = np.exp(x)
    return exp / exp.sum(axis=-1, keepdims=True)

def scaled_dot_product_attention(Q, K, V, mask=None):
    scores = Q @ K.T / np.sqrt(Q.shape[-1])
    if mask is not None:
        scores = scores + mask
    weights = softmax(scores)
    return weights @ V, weights

rng = np.random.default_rng(42)
Q = rng.normal(size=(4, 8))
K = rng.normal(size=(4, 8))
V = rng.normal(size=(4, 8))
out, attn = scaled_dot_product_attention(Q, K, V)
print(attn.shape, out.shape)
```

## Kapan Dipakai

* TF IDF untuk data kecil, cepat, dan dapat dijelaskan.
* Transformer untuk teks kompleks dan skala besar.
* Embedding untuk pencarian semantik dan RAG.

## Kesalahan Umum

1. Lupa mask untuk decoder.
2. Softmax tanpa scaling sehingga gradien kecil.
3. Data leakage dari tokenisasi sebelum split.
4. Evaluasi hanya akurasi pada kelas tidak seimbang.
5. Fine tuning model besar tanpa GPU dan dataset memadai.

## Latihan

1. Implementasikan attention sendiri di `notebooks/optional/03_attention_dari_nol.ipynb`.
2. Tambahkan causal mask dan lihat perbedaannya.
3. Bandingkan TF IDF dan embedding untuk FAQ.
4. Tulis error analysis spam salah klasifikasi.
5. Jelaskan kenapa `1/sqrt(d_k)` penting.

## Referensi

* Attention Is All You Need (Vaswani dkk., 2017).
* The Illustrated Transformer (Jay Alammar).
* Hugging Face Course.
* notebook 14 dan 18.
