"""Cek environment Python, library, data, dan hak tulis."""
import importlib
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

REQUIRED = {
    "numpy": "2.5.3",
    "pandas": "3.0.5",
    "matplotlib": "3.11.2",
    "seaborn": "0.13.2",
    "scipy": "1.18.1",
    "sklearn": "1.9.1",
    "lightgbm": "4.7.0",
    "notebook": "7.5.5",
    "nbclient": "0.10.4",
    "pypdf": "6.19.0",
    "requests": "2.32.5",
    "kaggle": "2.2.5",
    "reportlab": "5.0.1",
}

DATA_FILES = [
    "data/raw/titanic.csv",
    "data/raw/tips.csv",
    "data/raw/penguins.csv",
    "data/raw/telco_churn.csv",
    "data/raw/sms_spam.tsv",
    "data/ara_practice/train.csv",
    "data/ara_practice/test.csv",
    "data/processed/belajar.db",
]


def main():
    ok = True
    print(f"Python {sys.version.split()[0]}")
    if not sys.version.startswith("3.13"):
        print("FAIL Python bukan 3.13.x")
        ok = False
    for name, expected in REQUIRED.items():
        try:
            mod = importlib.import_module(name)
            version = getattr(mod, "__version__", "tidak ada")
            if version == expected:
                print(f"OK   {name} {version}")
            else:
                print(f"WARN {name} {version} (target {expected})")
        except Exception as exc:
            print(f"FAIL {name} tidak bisa diimport: {exc}")
            ok = False
    for rel in DATA_FILES:
        path = ROOT / rel
        if path.exists():
            print(f"OK   data {rel} ({path.stat().st_size} bytes)")
        else:
            print(f"WARN data belum ada: {rel} (jalankan fetch_data, make_extra_data, setup_sql)")
    try:
        probe = ROOT / "reports" / ".write_probe"
        probe.parent.mkdir(parents=True, exist_ok=True)
        probe.write_text("ok", encoding="utf-8")
        probe.unlink()
        print("OK   hak tulis folder reports")
    except Exception as exc:
        print(f"FAIL tidak bisa menulis ke reports: {exc}")
        ok = False
    if os.environ.get("MPLBACKEND") is None:
        print("INFO MPLBACKEND belum diset; notebook memakai Agg saat headless")
    print("HASIL:", "SEMUA OK" if ok else "ADA FAIL")
    raise SystemExit(0 if ok else 1)


if __name__ == "__main__":
    main()
