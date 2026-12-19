"""Metrik evaluasi, threshold tuning, dan cross validation."""
import numpy as np
import pandas as pd
from sklearn.base import clone
from sklearn.metrics import (
    accuracy_score,
    average_precision_score,
    brier_score_loss,
    f1_score,
    log_loss,
    mean_absolute_error,
    mean_squared_error,
    precision_score,
    r2_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import cross_validate


def classification_metrics(y_true, proba, threshold=0.5):
    """Hitung metrik klasifikasi pada satu threshold."""
    y_true = np.asarray(y_true)
    proba = np.asarray(proba)
    pred = (proba >= threshold).astype(int)
    out = {
        "accuracy": accuracy_score(y_true, pred),
        "precision": precision_score(y_true, pred, zero_division=0),
        "recall": recall_score(y_true, pred, zero_division=0),
        "f1": f1_score(y_true, pred, zero_division=0),
        "roc_auc": roc_auc_score(y_true, proba) if len(np.unique(y_true)) > 1 else np.nan,
        "pr_auc": average_precision_score(y_true, proba) if len(np.unique(y_true)) > 1 else np.nan,
        "log_loss": log_loss(y_true, np.clip(proba, 1e-6, 1 - 1e-6)),
        "brier": brier_score_loss(y_true, proba),
    }
    return {k: round(float(v), 4) if pd.notna(v) else np.nan for k, v in out.items()}


def threshold_table(y_true, proba, thresholds=None):
    """Tabel metrik untuk beberapa threshold."""
    if thresholds is None:
        thresholds = np.round(np.arange(0.10, 0.91, 0.05), 2)
    rows = []
    for threshold in thresholds:
        metrics = classification_metrics(y_true, proba, threshold=threshold)
        metrics["threshold"] = round(float(threshold), 2)
        rows.append(metrics)
    cols = ["threshold", "accuracy", "precision", "recall", "f1", "roc_auc", "pr_auc", "log_loss"]
    return pd.DataFrame(rows)[cols].sort_values("threshold").reset_index(drop=True)


def regression_metrics(y_true, y_pred):
    """Hitung metrik regresi utama."""
    y_true = np.asarray(y_true, dtype=float)
    y_pred = np.asarray(y_pred, dtype=float)
    mse = mean_squared_error(y_true, y_pred)
    mask = y_true != 0
    mape = np.mean(np.abs((y_true[mask] - y_pred[mask]) / y_true[mask])) * 100 if mask.any() else np.nan
    return {
        "MAE": round(float(mean_absolute_error(y_true, y_pred)), 4),
        "MSE": round(float(mse), 4),
        "RMSE": round(float(np.sqrt(mse)), 4),
        "R2": round(float(r2_score(y_true, y_pred)), 4),
        "MAPE": round(float(mape), 2) if pd.notna(mape) else np.nan,
    }


def cross_validate_model(model, X, y, cv, scoring="roc_auc"):
    """Cross validate model dan kembalikan ringkasan mean dan std."""
    if isinstance(scoring, str):
        scoring = [scoring]
    result = cross_validate(model, X, y, cv=cv, scoring=scoring, n_jobs=None, error_score="raise")
    summary = {}
    for metric in scoring:
        key = f"test_{metric}"
        summary[metric] = round(float(np.mean(result[key])), 4)
        summary[f"{metric}_std"] = round(float(np.std(result[key])), 4)
    return summary


def oof_predict(model, X, y, cv, method="predict_proba"):
    """Out of fold prediction untuk blend dan evaluasi jujur."""
    if not hasattr(X, "iloc"):
        X = pd.DataFrame(X)
    if not hasattr(y, "iloc"):
        y = pd.Series(y)
    oof = np.zeros(len(X), dtype=float)
    for tr_idx, va_idx in cv.split(X, y):
        fold_model = clone(model)
        fold_model.fit(X.iloc[tr_idx], y.iloc[tr_idx])
        estimator = fold_model
        if hasattr(fold_model, "named_steps"):
            estimator = fold_model
        pred = getattr(estimator, method)(X.iloc[va_idx])
        if pred.ndim == 2:
            pred = pred[:, 1]
        oof[va_idx] = pred
    return oof


def best_threshold_by_cost(y_true, proba, cost_fn=500, cost_fp=30, thresholds=None):
    """Pilih threshold dengan biaya terendah.

    cost_fn adalah biaya jika positif diprediksi negatif (false negative).
    cost_fp adalah biaya jika negatif diprediksi positif (false positive).
    """
    y_true = np.asarray(y_true)
    proba = np.asarray(proba)
    if thresholds is None:
        thresholds = np.round(np.arange(0.05, 0.96, 0.01), 2)
    rows = []
    for threshold in thresholds:
        pred = (proba >= threshold).astype(int)
        fp = int(((pred == 1) & (y_true == 0)).sum())
        fn = int(((pred == 0) & (y_true == 1)).sum())
        cost = fp * cost_fp + fn * cost_fn
        rows.append({"threshold": round(float(threshold), 2), "fp": fp, "fn": fn, "cost": cost})
    table = pd.DataFrame(rows)
    best_row = table.loc[table["cost"].idxmin()].to_dict()
    return best_row, table


def blend_proba(*probas, weights=None):
    """Rata rata terboboti beberapa prediksi probabilitas."""
    arrs = [np.asarray(p, dtype=float) for p in probas]
    if weights is None:
        weights = [1 / len(arrs)] * len(arrs)
    weights = np.asarray(weights, dtype=float)
    weights = weights / weights.sum()
    blended = sum(w * p for w, p in zip(weights, arrs))
    return np.clip(blended, 0, 1)
