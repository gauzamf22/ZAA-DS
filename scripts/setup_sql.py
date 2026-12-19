"""Bangun data/processed/belajar.db dari dataset lokal."""
import sqlite3
import sys
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

DB_PATH = ROOT / "data" / "processed" / "belajar.db"


def build_synthetic_business_tables(seed=42):
    """Buat tabel customers, products, orders, order_items deterministik."""
    import numpy as np

    rng = np.random.default_rng(seed)
    n_customers = 300
    customers = pd.DataFrame(
        {
            "customer_id": [f"C{i:04d}" for i in range(1, n_customers + 1)],
            "name": [f"Pelanggan {i}" for i in range(1, n_customers + 1)],
            "city": rng.choice(["Jakarta", "Surabaya", "Bandung", "Medan", "Makassar"], size=n_customers),
            "segments": rng.choice(["Bronze", "Silver", "Gold"], size=n_customers, p=[0.5, 0.3, 0.2]),
            "signup_date": pd.Timestamp("2024-01-01")
            + pd.to_timedelta(rng.integers(0, 500, size=n_customers), unit="D"),
        }
    )
    products = pd.DataFrame(
        {
            "product_id": [f"P{i:03d}" for i in range(1, 13)],
            "product_name": [
                "Mouse", "Keyboard", "Monitor", "Laptop", "Headset", "Webcam",
                "Charger", "USB Hub", "Speaker", "Stand", "Kabel HDMI", "SSD",
            ],
            "category": [
                "Aksesori", "Aksesori", "Elektronik", "Elektronik", "Aksesori", "Aksesori",
                "Aksesori", "Aksesori", "Elektronik", "Aksesori", "Aksesori", "Elektronik",
            ],
            "unit_price": [120000, 350000, 1800000, 9500000, 450000, 300000,
                           150000, 220000, 750000, 180000, 85000, 1100000],
        }
    )
    n_orders = 1200
    order_ids = [f"O{i:05d}" for i in range(1, n_orders + 1)]
    orders = pd.DataFrame(
        {
            "order_id": order_ids,
            "customer_id": rng.choice(customers["customer_id"], size=n_orders),
            "order_date": pd.Timestamp("2024-01-01")
            + pd.to_timedelta(rng.integers(0, 730, size=n_orders), unit="D"),
            "status": rng.choice(["delivered", "delivered", "delivered", "cancelled", "returned"], size=n_orders, p=[0.7, 0.1, 0.05, 0.1, 0.05]),
        }
    )
    orders = orders.sort_values("order_date").reset_index(drop=True)
    rows = []
    item_id = 1
    for order_id in order_ids:
        n_items = int(rng.integers(1, 4))
        for _ in range(n_items):
            product = products.iloc[int(rng.integers(0, len(products)))]
            qty = int(rng.integers(1, 4))
            rows.append(
                {
                    "order_item_id": item_id,
                    "order_id": order_id,
                    "product_id": product["product_id"],
                    "quantity": qty,
                    "unit_price": float(product["unit_price"]),
                }
            )
            item_id += 1
    order_items = pd.DataFrame(rows)
    return customers, products, orders, order_items


def clean_telco_for_sql():
    telco = pd.read_csv(ROOT / "data" / "raw" / "telco_churn.csv")
    out = telco.copy()
    out["TotalCharges"] = pd.to_numeric(out["TotalCharges"].astype(str).str.strip(), errors="coerce")
    out["ChurnFlag"] = out["Churn"].map({"Yes": 1, "No": 0})
    out = out.rename(columns={"customerID": "customer_id"})
    return out


def main():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    if DB_PATH.exists():
        DB_PATH.unlink()
    titanic = pd.read_csv(ROOT / "data" / "raw" / "titanic.csv")
    tips = pd.read_csv(ROOT / "data" / "raw" / "tips.csv")
    penguins = pd.read_csv(ROOT / "data" / "raw" / "penguins.csv")
    churn = clean_telco_for_sql()
    customers, products, orders, order_items = build_synthetic_business_tables()

    conn = sqlite3.connect(DB_PATH)
    try:
        conn.execute("PRAGMA foreign_keys = ON")
        schema = (ROOT / "sql" / "schema.sql").read_text(encoding="utf-8")
        conn.executescript(schema)
        titanic.to_sql("titanic", conn, if_exists="append", index=False)
        tips.to_sql("tips", conn, if_exists="append", index=False)
        penguins.to_sql("penguins", conn, if_exists="append", index=False)
        churn.to_sql("churn", conn, if_exists="append", index=False)
        customers.to_sql("customers", conn, if_exists="append", index=False)
        products.to_sql("products", conn, if_exists="append", index=False)
        orders.to_sql("orders", conn, if_exists="append", index=False)
        order_items.to_sql("order_items", conn, if_exists="append", index=False)
        conn.execute("CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id)")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_items_order ON order_items(order_id)")
        conn.commit()
        fk_errors = conn.execute("PRAGMA foreign_key_check").fetchall()
        if fk_errors:
            raise RuntimeError(f"Foreign key error: {fk_errors[:5]}")
        counts = {}
        for table in ["titanic", "tips", "penguins", "churn", "customers", "products", "orders", "order_items"]:
            counts[table] = conn.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0]
    finally:
        conn.close()

    for table, count in counts.items():
        print(f"OK {table}: {count} baris")
    print("OK foreign key check bersih")
    print(f"OK database: {DB_PATH}")


if __name__ == "__main__":
    main()
