# Pandas dan NumPy Lanjut

## Definisi

Pandas lanjut adalah penguasaan operasi tabular kompleks: multi index, reshaping, merge validation, groupby lanjutan, string dan tanggal, kategorikal, serta optimasi memori. NumPy lanjut adalah broadcasting, striding, dtypes, dan operasi vektor.

## Analogi

Pandas lanjut seperti seorang arsiparis senior yang bisa menyatukan lemari, memutar arah baris dan kolom, serta memeriksa apakah ada arsip ganda sebelum digabung. NumPy lanjut seperti mesin hitung cepat yang bekerja pada seluruh rak sekaligus.

## Fungsi dan Kegunaan

1. Menghemat waktu cleaning dan menggabungkan banyak sumber.
2. Menghindari bug dari merge yang menghasilkan baris ganda.
3. Mengurangi pemakaian memori dengan dtype tepat.
4. Menulis logika data yang ringkas dan mudah diuji.

## Groupby Lanjutan

```python
import pandas as pd

df = pd.DataFrame({
    "bulan": ["Jan", "Jan", "Feb", "Feb"],
    "produk": ["A", "B", "A", "B"],
    "qty": [10, 5, 8, 7],
    "harga": [1000, 2000, 1000, 2000],
})

agg = (
    df.assign(revenue=lambda x: x["qty"] * x["harga"])
      .groupby("bulan")
      .agg(
          total_qty=("qty", "sum"),
          revenue=("revenue", "sum"),
          n_transaksi=("qty", "count"),
          max_qty=("qty", "max"),
      )
      .reset_index()
)
```

Named aggregation mudah dibaca dan menghindari kolom multi index.

## Merge Validation

```python
left = pd.DataFrame({"id": [1, 2, 3], "a": [10, 20, 30]})
right = pd.DataFrame({"id": [1, 2], "b": [100, 200]})

merged = left.merge(right, on="id", how="left", validate="one_to_one")
```

Parameter `validate` gagal cepat jika kunci tidak unik. Di data nyata ini mencegah duplikasi diam diam.

## Reshape dan Pivot

```python
long_df = pd.DataFrame({
    "bulan": ["Jan", "Jan", "Feb", "Feb"],
    "produk": ["A", "B", "A", "B"],
    "qty": [10, 5, 8, 7],
})
wide = long_df.pivot_table(index="bulan", columns="produk", values="qty", aggfunc="sum", fill_value=0)
back = wide.reset_index().melt(id_vars="bulan", var_name="produk", value_name="qty")
```

## String dan Tanggal

```python
s = pd.Series([" Beli Sekarang ", "Harga Promo", None])
cleaned = s.str.strip().str.lower().str.contains("promo", na=False)

tanggal = pd.Series(["2024-01-05", "2024-02-10"])
dt = pd.to_datetime(tanggal)
print(dt.dt.dayofweek, dt.dt.month)
```

## NumPy Broadcasting dan Dtype

```python
import numpy as np

mat = np.arange(12, dtype=np.int32).reshape(3, 4)
col = np.array([1, 2, 3]).reshape(3, 1)
mat + col        # broadcasting per baris
mat.astype(np.float32).nbytes
```

Broadcasting menghindari loop dan hemat memori. Dtype lebih kecil menghemat RAM tetapi hati hati overflow.

## Kapan Dipakai

* `merge(validate=...)` setiap kali menggabungkan data.
* Named aggregation untuk laporan.
* Pivot untuk tabel ringkasan.
* `str` dan `dt` untuk cleaning.
* Broadcasting untuk fitur baru yang efisien.

## Kesalahan Umum

1. Merge tanpa validasi sehingga jumlah baris membengkak.
2. Modifikasi DataFrame dengan chained indexing.
3. Terlalu sering memakai `apply` padahal ada vektorisasi.
4. `astype(int)` pada kolom dengan NaN.
5. Lupa `reset_index` setelah filter.

## Latihan

1. Gabungkan Titanic dan tips lewat kunci buatan lalu validasi `many_to_one`.
2. Ubah tabel tip per hari menjadi pivot.
3. Buat fitur lag dengan NumPy.
4. Ukur memori CSV dengan dtype float64 dan float32.
5. Bersihkan kolom teks telco dengan `.str`.

## Referensi

* Pandas user guide: merging, reshaping, groupby, time series.
* Python Data Science Handbook.
* NumPy documentation: broadcasting and dtypes.
