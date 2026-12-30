"""Validasi dan penyimpanan submission simulasi Lomba."""
from pathlib import Path
import numpy as np
import pandas as pd

from .evaluation import classification_metrics


def validate_submission(submission, test):
    """Validasi format submission: jumlah, ID, dan rentang probabilitas.

    Mengembalikan dict berisi status dan pesan. Tidak melempar error agar
    mudah dipakai di notebook.
    """
    expected_cols = ["customer_id", "churn"]
    errors = []
    if list(submission.columns) != expected_cols:
        errors.append(f"Kolom harus {expected_cols}, ditemukan {list(submission.columns)}")
    if len(submission) != len(test):
        errors.append(f"Jumlah baris {len(submission)} tidak sama dengan test {len(test)}")
    if "customer_id" in submission.columns and "customer_id" in test.columns:
        if set(submission["customer_id"]) != set(test["customer_id"]):
            errors.append("customer_id tidak sama dengan test set")
        if not submission["customer_id"].is_unique:
            errors.append("customer_id duplikat")
    if "churn" in submission.columns:
        values = pd.to_numeric(submission["churn"], errors="coerce")
        if values.isna().any():
            errors.append("Ada probabilitas yang bukan angka")
        elif values.min() < 0 or values.max() > 1:
            errors.append("Probabilitas harus di rentang 0 sampai 1")
    return {"valid": len(errors) == 0, "errors": errors, "n_rows": len(submission)}


def save_submission(submission, path):
    """Simpan submission ke CSV dan kembalikan path."""
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    submission.to_csv(path, index=False)
    return path


def score_submission(submission, labels):
    """Hitung metrik simulasi berdasarkan label privat."""
    merged = submission.merge(labels, on="customer_id", suffixes=("_pred", "_true"))
    if merged.empty:
        raise ValueError("Tidak ada customer_id yang cocok.")
    return classification_metrics(merged["churn_true"], merged["churn_pred"].clip(0, 1), threshold=0.5)
