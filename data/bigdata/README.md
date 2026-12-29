# Dataset Big Data Parquet (Lokal)

Folder ini menyimpan dataset berskala besar dalam format Apache Parquet ZSTD agar bisa diquery dalam milidetik memakai DuckDB dan dilatih cepat pada GPU RTX 4050. File Parquet masuk ke `.gitignore` agar repositori GitHub dan build Vercel tetap ringan.

Jalankan ulang kapan saja dengan perintah:

```bash
python scripts/fetch_bigdata_kaggle.py
```

| File Parquet | Sumber Kaggle | Baris | Kolom | Ukuran (MB) |
|---|---|---:|---:|---:|
| `nyc_taxi_trips.parquet` | `yasserh/nyc-taxi-trip-duration` | 1,458,644 | 14 | 37.8 |
| `creditcard_fraud.parquet` | `isaikumar/creditcardfraud` | 284,807 | 31 | 44.03 |
