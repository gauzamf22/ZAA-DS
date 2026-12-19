-- 20 query SQL rujukan untuk notebook 07_sql_dasar_sampai_window.ipynb.
-- Setiap query dipisah dengan penanda "-- QNN".

-- Q01: SELECT dan WHERE. Penumpang wanita kelas 1 yang selamat.
SELECT PassengerId, Name, Sex, Pclass, Age, Survived
FROM titanic
WHERE Sex = 'female' AND Pclass = 1 AND Survived = 1
ORDER BY Age DESC;

-- Q02: ORDER BY dan LIMIT. Sepuluh tagihan makan terbesar.
SELECT total_bill, tip, day, time, size
FROM tips
ORDER BY total_bill DESC
LIMIT 10;

-- Q03: DISTINCT. Daftar kota pelanggan yang unik.
SELECT DISTINCT city
FROM customers
ORDER BY city;

-- Q04: Agregasi. Rata rata tip per hari.
SELECT day, COUNT(*) AS n_orders, ROUND(AVG(tip), 2) AS avg_tip
FROM tips
GROUP BY day
ORDER BY avg_tip DESC;

-- Q05: GROUP BY dan HAVING. Kelompok hari dengan rata rata total_bill di atas 20.
SELECT day, ROUND(AVG(total_bill), 2) AS avg_bill
FROM tips
GROUP BY day
HAVING AVG(total_bill) > 20
ORDER BY avg_bill DESC;

-- Q06: JOIN. Jumlah pesanan dan total belanja per pelanggan.
SELECT c.customer_id, c.name, COUNT(o.order_id) AS n_orders
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
GROUP BY c.customer_id, c.name
ORDER BY n_orders DESC
LIMIT 10;

-- Q07: JOIN multi tabel. Pendapatan per produk dari order_items dan products.
SELECT p.product_name, p.category,
       SUM(oi.quantity) AS qty_sold,
       ROUND(SUM(oi.quantity * oi.unit_price), 2) AS revenue
FROM order_items oi
JOIN products p ON oi.product_id = p.product_id
GROUP BY p.product_name, p.category
ORDER BY revenue DESC;

-- Q08: LEFT JOIN anti join. Pelanggan yang belum pernah order.
SELECT c.customer_id, c.name
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
WHERE o.order_id IS NULL
ORDER BY c.customer_id;

-- Q09: UNION. Gabungkan nilai unik dari dua kolom berbeda.
SELECT 'city' AS source, city AS value FROM customers
UNION
SELECT 'segment' AS source, segments AS value FROM customers
ORDER BY source, value;

-- Q10: CASE. Bucket tenure pelanggan churn.
SELECT
    CASE
        WHEN tenure < 12 THEN '0-1 tahun'
        WHEN tenure < 24 THEN '1-2 tahun'
        WHEN tenure < 48 THEN '2-4 tahun'
        ELSE '4 tahun ke atas'
    END AS tenure_bucket,
    COUNT(*) AS n_customers,
    ROUND(AVG(ChurnFlag) * 100, 2) AS churn_rate_pct
FROM churn
GROUP BY tenure_bucket
ORDER BY churn_rate_pct DESC;

-- Q11: NULL dan COALESCE. Isi TotalCharges kosong dengan MonthlyCharges.
SELECT customer_id, MonthlyCharges, TotalCharges,
       COALESCE(TotalCharges, MonthlyCharges) AS total_charges_filled
FROM churn
WHERE TotalCharges IS NULL
LIMIT 10;

-- Q12: Subquery. Pelanggan dengan total belanja di atas rata rata.
SELECT c.customer_id, c.name,
       ROUND(SUM(oi.quantity * oi.unit_price), 2) AS total_spend
FROM customers c
JOIN orders o ON o.customer_id = c.customer_id
JOIN order_items oi ON oi.order_id = o.order_id
GROUP BY c.customer_id, c.name
HAVING total_spend > (
    SELECT AVG(total_spend)
    FROM (
        SELECT o.customer_id, SUM(oi.quantity * oi.unit_price) AS total_spend
        FROM orders o
        JOIN order_items oi ON oi.order_id = o.order_id
        GROUP BY o.customer_id
    )
)
ORDER BY total_spend DESC
LIMIT 10;

-- Q13: CTE. Ringkasan order per bulan pada 2024.
WITH monthly AS (
    SELECT strftime('%Y-%m', o.order_date) AS bulan,
           COUNT(DISTINCT o.order_id) AS n_orders,
           ROUND(SUM(oi.quantity * oi.unit_price), 2) AS revenue
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.order_id
    WHERE o.status != 'cancelled'
    GROUP BY 1
)
SELECT * FROM monthly ORDER BY bulan;

-- Q14: Window running total. Running total pendapatan harian.
WITH daily AS (
    SELECT o.order_date AS tanggal,
           ROUND(SUM(oi.quantity * oi.unit_price), 2) AS revenue
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.order_id
    WHERE o.status != 'cancelled'
    GROUP BY o.order_date
)
SELECT tanggal, revenue,
       ROUND(SUM(revenue) OVER (ORDER BY tanggal), 2) AS running_total
FROM daily
ORDER BY tanggal
LIMIT 30;

-- Q15: Window ranking. Tiga pelanggan teratas per bulan.
WITH monthly_customer AS (
    SELECT strftime('%Y-%m', o.order_date) AS bulan,
           o.customer_id,
           SUM(oi.quantity * oi.unit_price) AS revenue
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.order_id
    GROUP BY 1, 2
),
ranked AS (
    SELECT bulan, customer_id, revenue,
           ROW_NUMBER() OVER (PARTITION BY bulan ORDER BY revenue DESC) AS rnk
    FROM monthly_customer
)
SELECT * FROM ranked WHERE rnk <= 3 ORDER BY bulan, rnk;

-- Q16: Window lag dan diff. Pertumbuhan revenue bulanan.
WITH monthly AS (
    SELECT strftime('%Y-%m', o.order_date) AS bulan,
           SUM(oi.quantity * oi.unit_price) AS revenue
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.order_id
    GROUP BY 1
)
SELECT bulan, ROUND(revenue, 2) AS revenue,
       ROUND(LAG(revenue) OVER (ORDER BY bulan), 2) AS revenue_bulan_lalu,
       ROUND(revenue - LAG(revenue) OVER (ORDER BY bulan), 2) AS selisih
FROM monthly
ORDER BY bulan;

-- Q17: Window moving average. Rata rata bergerak 7 hari.
WITH daily AS (
    SELECT o.order_date AS tanggal,
           SUM(oi.quantity * oi.unit_price) AS revenue
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.order_id
    GROUP BY o.order_date
)
SELECT tanggal,
       ROUND(revenue, 2) AS revenue,
       ROUND(AVG(revenue) OVER (ORDER BY tanggal ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 2) AS ma7
FROM daily
ORDER BY tanggal
LIMIT 40;

-- Q18: Funnel status order.
SELECT status,
       COUNT(*) AS n_orders,
       ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM orders), 2) AS pct
FROM orders
GROUP BY status
ORDER BY n_orders DESC;

-- Q19: Cohort retensi sederhana. Pelanggan aktif di bulan yang sama dengan bulan pertama order.
WITH first_order AS (
    SELECT customer_id, MIN(strftime('%Y-%m', order_date)) AS cohort
    FROM orders
    GROUP BY customer_id
),
activity AS (
    SELECT DISTINCT o.customer_id, strftime('%Y-%m', o.order_date) AS bulan
    FROM orders o
)
SELECT f.cohort,
       COUNT(DISTINCT f.customer_id) AS cohort_size,
       COUNT(DISTINCT CASE WHEN a.bulan = f.cohort THEN a.customer_id END) AS active_first_month
FROM first_order f
LEFT JOIN activity a ON a.customer_id = f.customer_id
GROUP BY f.cohort
ORDER BY f.cohort;

-- Q20: Tanggal. Penjualan per hari dalam minggu.
SELECT strftime('%w', o.order_date) AS hari_ke,
       COUNT(DISTINCT o.order_id) AS n_orders,
       ROUND(SUM(oi.quantity * oi.unit_price), 2) AS revenue
FROM orders o
JOIN order_items oi ON oi.order_id = o.order_id
GROUP BY hari_ke
ORDER BY hari_ke;
