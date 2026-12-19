# Recommender System

## Definisi

Recommender system memprediksi item yang paling relevan untuk pengguna berdasarkan perilaku, atribut item, atau keduanya.

## Analogi

Penjaga toko buku yang mengingat buku favorit langganan. Content based melihat isi buku yang mirip. Collaborative filtering melihat orang lain dengan selera mirip.

## Fungsi dan Kegunaan

1. Rekomendasi produk di e-commerce.
2. Rekomendasi film, lagu, artikel.
3. Personalisasi konten.

## Content Based

```python
import numpy as np
import pandas as pd

items = pd.DataFrame({
    "item": ["mouse", "keyboard", "monitor", "laptop"],
    "harga": [120000, 350000, 1800000, 9500000],
    "tipe": [0, 0, 1, 1],
})

features = items[["harga", "tipe"]].to_numpy(dtype=float)
features = (features - features.min(axis=0)) / (features.max(axis=0) - features.min(axis=0) + 1e-9)

def cosine(a, b):
    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9)

sim = np.array([[cosine(features[i], features[j]) for j in range(len(items))] for i in range(len(items))])
sim_df = pd.DataFrame(sim, index=items["item"], columns=items["item"])
print(sim_df.round(2))
```

## Item Item Collaborative Filtering

```python
import pandas as pd

interactions = pd.DataFrame({
    "user": ["u1", "u1", "u2", "u2", "u3"],
    "item": ["A", "B", "B", "C", "A"],
    "rating": [5, 4, 5, 3, 4],
})
user_item = interactions.pivot_table(index="user", columns="item", values="rating", fill_value=0)
sim = user_item.T.corr().fillna(0)
print(sim.round(2))
```

## Precision at K

```python
def precision_at_k(recommended, relevant, k=3):
    top = recommended[:k]
    return len(set(top) & set(relevant)) / k

print(precision_at_k(["A", "B", "C", "D"], ["B", "D"], k=3))
```

## Cold Start

* Pengguna baru: rekomendasi populer atau berdasarkan survei awal.
* Item baru: content based.
* Solusi hybrid: gabungkan popularitas, konten, dan collaborative.

## Kapan Dipakai

* Interaksi pengguna cukup banyak.
* Butuh personalisasi konten.
* Evaluasi offline dengan precision at K diteruskan online A/B.

## Kesalahan Umum

1. Popularitas mendominasi rekomendasi.
2. Kebocoran masa depan dalam split.
3. Tidak mengevaluasi diversity.
4. Mengabaikan feedback negatif.
5. Tidak ada rencana cold start.

## Latihan

1. Hitung similarity item dengan cosine.
2. Buat rekomendasi untuk pengguna baru.
3. Bandingkan rekomendasi populer dan personal.
4. Evaluasi precision at 3.
5. Usulkan strategi hybrid.

## Referensi

* Recommender Systems Handbook.
* notebook `notebooks/optional/04_recommender_sederhana.ipynb`.
