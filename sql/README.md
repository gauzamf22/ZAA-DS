# SQL untuk Database `belajar.db`

Folder ini berisi skema dan 20 query rujukan yang dipakai notebook 07.

## Schema

`sql/schema.sql` membuat tabel `titanic`, `tips`, `penguins`, `churn`, `customers`, `products`, `orders`, dan `order_items`.

## Daftar Query

| No | Topik | File section di queries.sql | Insight yang diharapkan |
|---:|---|---|---|
| 1 | SELECT dan WHERE | Q01 | penumpang wanita kelas 1 yang selamat |
| 2 | ORDER BY dan LIMIT | Q02 | 10 tagihan makan terbesar |
| 3 | DISTINCT | Q03 | daftar kota pelanggan |
| 4 | Agregasi | Q04 | rata rata tip per hari |
| 5 | GROUP BY dan HAVING | Q05 | kelompok dengan rata rata biaya tinggi |
| 6 | JOIN | Q06 | pesanan per pelanggan |
| 7 | JOIN multi tabel | Q07 | pendapatan per produk |
| 8 | LEFT JOIN | Q08 | pelanggan tanpa pesanan |
| 9 | UNION | Q09 | gabungan segmen pelanggan dan produk |
| 10 | CASE | Q10 | bucket tenure pelanggan churn |
| 11 | NULL dan COALESCE | Q11 | isi TotalCharges kosong |
| 12 | Subquery | Q12 | pelanggan dengan belanja di atas rata rata |
| 13 | CTE | Q13 | ringkasan order per bulan |
| 14 | Window running total | Q14 | running total penjualan harian |
| 15 | Window ranking | Q15 | 3 pelanggan teratas per bulan |
| 16 | Window lag dan diff | Q16 | pertumbuhan penjualan antar bulan |
| 17 | Window moving average | Q17 | rata rata bergerak 7 hari |
| 18 | Funnel | Q18 | konversi status order |
| 19 | Cohort | Q19 | retensi pelanggan per bulan pertama |
| 20 | Tanggal | Q20 | penjualan per hari dalam minggu |

## Cara Pakai

```bash
python scripts/setup_sql.py
```

Lalu di Python:

```python
import sqlite3
import pandas as pd

conn = sqlite3.connect("data/processed/belajar.db")
df = pd.read_sql_query("SELECT * FROM titanic LIMIT 5", conn)
conn.close()
```

## Analogi

SQL adalah bahasa bertanya ke rak arsip. Tabel adalah lemari, baris adalah dokumen, kolom adalah label di dokumen, dan query adalah pertanyaan yang harus dijawab dengan tepat. JOIN seperti mencocokkan kunci arsip di dua lemari. Window function seperti memberi nomor urut pada dokumen tanpa membuang dokumen lain.
