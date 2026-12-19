"""Unduh lima dataset utama, validasi kolom, dan tulis data/README.md."""
import sys
import time
from pathlib import Path

import pandas as pd
import requests

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

DATASETS = [
    {
        "file": "data/raw/titanic.csv",
        "url": "https://raw.githubusercontent.com/datasciencedojo/datasets/master/titanic.csv",
        "rows": 891,
        "required": ["PassengerId", "Survived", "Pclass", "Name", "Sex", "Age", "SibSp", "Parch", "Fare", "Embarked"],
        "target": "Survived",
        "license": "Publik untuk pembelajaran (datasciencedojo/datasets)",
        "sep": ",",
    },
    {
        "file": "data/raw/tips.csv",
        "url": "https://raw.githubusercontent.com/mwaskom/seaborn-data/master/tips.csv",
        "rows": 244,
        "required": ["total_bill", "tip", "sex", "smoker", "day", "time", "size"],
        "target": "tip",
        "license": "BSD 3-Clause (seaborn-data)",
        "sep": ",",
    },
    {
        "file": "data/raw/penguins.csv",
        "url": "https://raw.githubusercontent.com/mwaskom/seaborn-data/master/penguins.csv",
        "rows": 344,
        "required": ["species", "island", "bill_length_mm", "bill_depth_mm", "flipper_length_mm", "body_mass_g", "sex"],
        "target": "species",
        "license": "CC0 (seaborn-data, dataset Palmer Penguins)",
        "sep": ",",
    },
    {
        "file": "data/raw/telco_churn.csv",
        "url": "https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/master/data/Telco-Customer-Churn.csv",
        "rows": 7043,
        "required": ["customerID", "tenure", "Contract", "PaymentMethod", "MonthlyCharges", "TotalCharges", "Churn"],
        "target": "Churn",
        "license": "IBM sample dataset, publik untuk pembelajaran",
        "sep": ",",
    },
    {
        "file": "data/raw/sms_spam.tsv",
        "url": "https://raw.githubusercontent.com/justmarkham/pycon-2016-tutorial/master/data/sms.tsv",
        "rows": 5572,
        "required": ["label", "text"],
        "target": "label",
        "license": "UCI SMS Spam Collection, publik untuk pembelajaran",
        "sep": "\t",
        "header": None,
        "names": ["label", "text"],
    },
]


def fetch(item, retries=3):
    path = ROOT / item["file"]
    path.parent.mkdir(parents=True, exist_ok=True)
    last_error = None
    for attempt in range(1, retries + 1):
        try:
            response = requests.get(item["url"], timeout=30)
            response.raise_for_status()
            path.write_bytes(response.content)
            return path
        except Exception as exc:
            last_error = exc
            print(f"PERCOBAAN {attempt}/{retries} gagal untuk {item['url']}: {exc}")
            if attempt < retries:
                time.sleep(2 ** attempt)
    raise RuntimeError(f"Gagal mengunduh {item['url']} setelah {retries} percobaan: {last_error}")


def validate(item, path):
    kwargs = {"sep": item.get("sep", ",")}
    if "header" in item:
        kwargs["header"] = item["header"]
    if "names" in item:
        kwargs["names"] = item["names"]
    df = pd.read_csv(path, **kwargs)
    missing = [c for c in item["required"] if c not in df.columns]
    if missing:
        raise ValueError(f"{item['file']} tidak punya kolom wajib {missing}")
    if len(df) != item["rows"]:
        raise ValueError(f"{item['file']} punya {len(df)} baris, target {item['rows']}")
    return df


def main():
    lines = [
        "# Dataset Lokal",
        "",
        "Semua dataset diunduh manual lewat `scripts/fetch_data.py`, disimpan lokal, dan tidak diunduh ulang saat notebook dijalankan.",
        "",
        "| File | Sumber | Baris | Kolom | Target | Missing | Lisensi |",
        "|---|---|---:|---|---|---:|---|",
    ]
    summary = []
    for item in DATASETS:
        path = fetch(item)
        df = validate(item, path)
        missing = int(df.isna().sum().sum())
        summary.append((item, df, missing))
        lines.append(
            f"| `{item['file']}` | {item['url']} | {len(df)} | {df.shape[1]} | `{item['target']}` | {missing} | {item['license']} |"
        )
        print(f"OK {item['file']}: {len(df)} baris, {df.shape[1]} kolom")

    lines += [
        "",
        "## Catatan Kolom",
        "",
        "* `titanic.csv`: target `Survived` biner; kolom `Age`, `Cabin`, `Embarked` memiliki missing.",
        "* `tips.csv`: target regresi `tip`; kolom kategorikal `sex`, `smoker`, `day`, `time`.",
        "* `penguins.csv`: target klasifikasi `species`; beberapa kolom numerik memiliki missing.",
        "* `telco_churn.csv`: target `Churn`; `TotalCharges` dibaca sebagai string karena berisi spasi, harus dikonversi ke numerik.",
        "* `sms_spam.tsv`: tab separated tanpa header, diganti nama kolom menjadi `label` dan `text`; label `ham` dan `spam`.",
        "",
        "## Data Tambahan",
        "",
        "* `data/ara_practice/` dibuat oleh `scripts/make_extra_data.py` dengan seed 42.",
        "* `data/processed/penguins_clean.csv` dibuat notebook 04.",
        "* `data/processed/belajar.db` dibuat `scripts/setup_sql.py`.",
        "",
        "## Lisensi",
        "",
        "Semua dataset dipakai untuk pembelajaran. Sumber dan lisensi tercantum di tabel. Jangan menjual ulang dataset.",
    ]
    readme = ROOT / "data" / "README.md"
    readme.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("OK data/README.md ditulis")


if __name__ == "__main__":
    main()
