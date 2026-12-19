# Big Data dan Cloud

## Definisi

Big data adalah data yang volumenya, kecepatannya, atau ragamnya melebihi kapasitas pemrosesan lokal biasa. Cloud adalah penyediaan komputasi, penyimpanan, dan layanan data lewat internet.

## Analogi

Excel seperti buku kas toko kecil. Big data seperti arsip seluruh kota: harus dipecah, diproses paralel, dan tidak bisa dibuka sekaligus. Cloud adalah menyewa gudang dan tenaga kerja kapan pun dibutuhkan tanpa membangun sendiri.

## Fungsi dan Kegunaan

1. Memproses data besar tanpa kehabisan RAM.
2. Pipeline data yang skalabel.
3. Layanan ML terkelola untuk training dan serving.

## Pola Pikir Big Data

* Partitioning: pecah data per tanggal atau kunci.
* Distributed processing: kerja paralel di banyak mesin.
* Columnar storage: baca kolom yang perlu saja (Parquet).
* Lazy evaluation: rencanakan dulu baru jalankan.
* Data lakehouse: gabungkan fleksibilitas lake dan struktur warehouse.

## Contoh Pandas dan Parquet

```python
import pandas as pd

df = pd.DataFrame({"id": range(1_000_000), "value": range(1_000_000)})
df["value"] = df["value"] * 2
print(df.groupby(df["id"] % 5)["value"].mean())
```

Untuk file besar, baca per chunk:

```python
# for chunk in pd.read_csv("data/besar.csv", chunksize=100_000):
#     proses(chunk)
```

## Spark dan SQL Modern

```python
# Kode PySpark ilustratif, butuh package pyspark.
# from pyspark.sql import SparkSession
# spark = SparkSession.builder.appName("belajar").getOrCreate()
# df = spark.read.parquet("data/transaksi.parquet")
# df.groupBy("kategori").agg({"revenue": "sum"}).show()
```

Di warehouse modern, SQL seperti BigQuery, Snowflake, dan Redshift sering lebih penting daripada Spark.

## Cloud: Layer Dasar

| Layer | Fungsi | Contoh |
|---|---|---|
| Storage | simpan data | S3, GCS, Azure Blob |
| Compute | proses data | VM, Lambda, Cloud Functions |
| Warehouse | SQL terkelola | BigQuery, Redshift, Snowflake |
| Managed ML | platform ML | SageMaker, Vertex AI, Azure ML |
| Container | deploy aplikasi | Cloud Run, ECS, AKS |

## Kapan Dipakai

* Data melebihi memori satu mesin.
* Butuh akses tim dan skalabilitas.
* Butuh training terdistribusi atau serving.

## Kesalahan Umum

1. Memakai Spark untuk data yang muat di RAM.
2. Tidak partisi data transaksi.
3. Biaya cloud membengkak karena job tanpa batas.
4. Lupa keamanan IAM dan enkripsi.
5. Tidak mengukur sebelum optimasi.

## Latihan

1. Konversi CSV besar menjadi Parquet dan ukur ukuran.
2. Bandingkan waktu baca CSV dan Parquet.
3. Tulis rencana partisi tabel transaksi.
4. Hitung estimasi biaya query skenario.
5. Jelaskan kapan Spark tidak perlu.

## Referensi

* Designing Data Intensive Applications (Kleppmann).
* Google BigQuery documentation.
* PySpark documentation.
