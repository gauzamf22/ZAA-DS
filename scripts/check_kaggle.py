"""Cek autentikasi Kaggle tanpa pernah mencetak token."""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))


def main():
    try:
        from kaggle.api.kaggle_api_extended import KaggleApi
    except Exception as exc:
        print("FAIL import kaggle:", exc)
        raise SystemExit(1)
    api = KaggleApi()
    try:
        api.authenticate()
    except SystemExit:
        print("FAIL autentikasi Kaggle: token tidak terbaca atau tidak valid")
        raise
    except Exception as exc:
        print("FAIL autentikasi Kaggle:", type(exc).__name__, str(exc))
        raise SystemExit(1)
    values = getattr(api, "config_values", {}) or {}
    username = values.get("username") or values.get("user") or "tidak diketahui"
    print("status: OK")
    print("username:", username)
    print("token: tersembunyi")
    print("access_token file ada:", (Path.home() / ".kaggle" / "access_token").exists())


if __name__ == "__main__":
    main()
