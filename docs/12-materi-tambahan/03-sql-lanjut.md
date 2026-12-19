# SQL Lanjut untuk Analitik Data

## Definisi

SQL lanjut adalah penguasaan join lanjutan, CTE, subquery, window function, agregasi bersyarat, dan query analitik seperti funnel, cohort, dan running total.

## Analogi

SQL dasar adalah bertanya "berapa jumlah buku?". SQL lanjut adalah meminta laporan: "untuk tiap rak, urutkan buku terlaris, hitung rerata bulanan, dan bandingkan dengan bulan sebelumnya". Jendela (window) adalah cara melihat tetangga baris tanpa menghapus baris.

## Fungsi dan Kegunaan

1. Menjawab pertanyaan bisnis yang tidak bisa dijawab tabel mentah.
2. Menyiapkan dataset untuk model ML.
3. Membuat laporan retensi, funnel, dan tren.
4. Bekerja langsung di warehouse produksi.

## Window Function

```sql
SELECT
    tanggal,
    revenue,
    SUM(revenue) OVER (ORDER BY tanggal) AS running_total,
    AVG(revenue) OVER (ORDER BY tanggal ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS ma7,
    ROW_NUMBER() OVER (PARTITION BY pelanggan ORDER BY revenue DESC) AS rn
FROM daily_sales;
```

Window tidak mengurangi jumlah baris. `PARTITION BY` membagi grup, `ORDER BY` menentukan urutan. `ROWS BETWEEN` mengatur frame.

## CTE dan Subquery

```sql
WITH monthly AS (
    SELECT strftime('%Y-%m', order_date) AS bulan,
           SUM(quantity * unit_price) AS revenue
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.order_id
    GROUP BY 1
)
SELECT bulan, revenue,
       revenue - LAG(revenue) OVER (ORDER BY bulan) AS growth
FROM monthly;
```

CTE membuat query bertahap mudah dibaca dan diuji satu per satu.

## Cohort dan Funnel

```sql
WITH first_order AS (
    SELECT customer_id, MIN(strftime('%Y-%m', order_date)) AS cohort
    FROM orders GROUP BY customer_id
)
SELECT cohort, COUNT(*) AS n_customers
FROM first_order
GROUP BY cohort ORDER BY cohort;
```

Funnel dihitung dengan `CASE WHEN` dan `COUNT(DISTINCT ...)`.

## NULL, COALESCE, dan Agregasi Bersyarat

```sql
SELECT
    SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS n_cancel,
    COUNT(*) AS n_total,
    ROUND(SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) AS cancel_pct
FROM orders;
```

## Kapan Dipakai

* `ROW_NUMBER` untuk deduplikasi dan top N per grup.
* `LAG` dan `LEAD` untuk pertumbuhan dan selisih waktu.
* Running total dan moving average untuk tren.
* CTE untuk memecah query kompleks.
* `COALESCE` untuk nilai pengganti yang bisa dijelaskan.

## Kesalahan Umum

1. `WHERE` vs `HAVING` tertukar.
2. COUNT kolom yang salah menghitung NULL.
3. JOIN tanpa kunci unik sehingga duplikasi.
4. Window tanpa `PARTITION BY` sehingga ranking tercampur.
5. Membagi dengan nol atau NULL.

## Latihan

1. Tulis query top 3 pelanggan per bulan.
2. Tulis retensi cohort dua bulan.
3. Buat moving average 7 hari.
4. Cari pelanggan dengan selisih hari order lebih dari 30.
5. Bandingkan funnel cancelled dan returned.

## Referensi

* PostgreSQL documentation: window functions, CTE.
* SQLite documentation: window functions.
* mode.com SQL tutorial.
