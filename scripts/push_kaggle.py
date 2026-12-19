"""Push notebook Kaggle via API, poll sampai COMPLETE, dan unduh output."""
import json
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

KERNEL_DIR = ROOT / "kaggle" / "kernel"
META_PATH = KERNEL_DIR / "kernel-metadata.json"
TITLE = "Belajar Data Science dan Machine Learning Lengkap"
SLUGS = [
    "belajar-data-science-dan-machine-learning-lengkap",
    "belajar-ds-ml-lengkap-detail",
    "belajar-ds-ml-lengkap",
]
POLL_TIMEOUT = 30 * 60
POLL_INTERVAL = 20


def write_metadata(kernel_id):
    meta = {
        "id": kernel_id,
        "title": TITLE,
        "code_file": "notebook.ipynb",
        "language": "python",
        "kernel_type": "notebook",
        "is_private": True,
        "enable_gpu": False,
        "enable_tpu": False,
        "enable_internet": False,
        "dataset_sources": [],
        "kernel_sources": [],
        "competition_sources": [],
        "model_sources": [],
    }
    META_PATH.write_text(json.dumps(meta, indent=2), encoding="utf-8")
    return meta


def status_text(status):
    if isinstance(status, dict):
        return str(status.get("status", status))
    return str(getattr(status, "status", status))


def main():
    from kaggle.api.kaggle_api_extended import KaggleApi

    api = KaggleApi()
    api.authenticate()
    config = getattr(api, "config_values", {}) or {}
    username = config.get("username") or config.get("user")
    if not username:
        print("FAIL username tidak ditemukan setelah autentikasi")
        raise SystemExit(1)
    print("username:", username)

    pushed_id = None
    last_error = None
    for slug in SLUGS:
        kernel_id = f"{username}/{slug}"
        write_metadata(kernel_id)
        print("PUSH", kernel_id)
        try:
            response = api.kernels_push(str(KERNEL_DIR))
            print("push response:", response)
            pushed_id = kernel_id
            # Kaggle dapat menurunkan slug dari title. Jika response punya ref,
            # pakai ref aktual agar polling dan unduh output memakai slug benar.
            resp_dict = response if isinstance(response, dict) else getattr(response, "__dict__", {})
            ref = resp_dict.get("ref") if isinstance(resp_dict, dict) else None
            if not ref:
                ref = getattr(response, "ref", None)
            if ref:
                ref_clean = str(ref).strip("/")
                if ref_clean.startswith("code/"):
                    ref_clean = ref_clean[len("code/"):]
                if "/" in ref_clean:
                    pushed_id = ref_clean
                    print("kernel ref aktual:", pushed_id)
                    write_metadata(pushed_id)
            break
        except Exception as exc:
            last_error = exc
            print("push gagal:", type(exc).__name__, str(exc)[:300])
            continue
    if not pushed_id:
        print("FAIL semua slug ditolak:", last_error)
        raise SystemExit(1)

    deadline = time.time() + POLL_TIMEOUT
    final_status = None
    while time.time() < deadline:
        try:
            status = api.kernels_status(pushed_id)
        except Exception as exc:
            print("poll error:", type(exc).__name__, str(exc)[:200])
            time.sleep(POLL_INTERVAL)
            continue
        final_status = status_text(status)
        print("STATUS:", final_status, flush=True)
        upper = final_status.upper()
        if "COMPLETE" in upper:
            break
        if any(bad in upper for bad in ["ERROR", "FAILED", "CANCELED", "CANCELLED"]):
            print("FAIL status akhir:", final_status)
            raise SystemExit(1)
        time.sleep(POLL_INTERVAL)
    else:
        print("FAIL polling melewati 30 menit")
        raise SystemExit(1)

    out_dir = ROOT / "kaggle" / "output"
    out_dir.mkdir(parents=True, exist_ok=True)
    try:
        files, message = api.kernels_output(pushed_id, str(out_dir), force=True)
        print("output files:", files)
        print("output status:", message)
    except Exception as exc:
        print("WARN gagal mengunduh output:", type(exc).__name__, str(exc)[:300])

    url = f"https://www.kaggle.com/code/{pushed_id}"
    print("COMPLETE", final_status)
    print("URL:", url)


if __name__ == "__main__":
    main()
