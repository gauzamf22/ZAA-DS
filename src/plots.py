"""Helper visualisasi Matplotlib dan Seaborn."""
import matplotlib
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns
from sklearn.metrics import (
    ConfusionMatrixDisplay,
    average_precision_score,
    precision_recall_curve,
    roc_auc_score,
    roc_curve,
)


def set_style():
    """Atur tema global agar grafik rapi dan konsisten."""
    sns.set_theme(style="whitegrid", palette="deep")
    plt.rcParams.update(
        {
            "figure.figsize": (8, 4.5),
            "figure.dpi": 110,
            "axes.titlesize": 12,
            "axes.labelsize": 10,
            "font.size": 10,
        }
    )


def _finish(fig=None):
    fig = fig or plt.gcf()
    fig.tight_layout()
    return fig


def plot_missing(df, top=20):
    """Bar chart proporsi missing value per kolom."""
    missing = df.isna().mean().sort_values(ascending=False).head(top)
    missing = missing[missing > 0]
    fig, ax = plt.subplots()
    if missing.empty:
        ax.text(0.5, 0.5, "Tidak ada missing value", ha="center", va="center")
    else:
        sns.barplot(x=missing.values, y=missing.index, ax=ax, color="#4C72B0")
    ax.set_title("Proporsi Missing Value per Kolom")
    ax.set_xlabel("Proporsi")
    ax.set_ylabel("Kolom")
    return _finish(fig)


def plot_target(df, target, kind="count"):
    """Distribusi target biner atau numerik."""
    fig, ax = plt.subplots()
    if kind == "count":
        sns.countplot(data=df, x=target, ax=ax)
    else:
        sns.histplot(data=df, x=target, kde=True, ax=ax)
    ax.set_title(f"Distribusi Target: {target}")
    return _finish(fig)


def plot_numeric_vs_target(df, numeric, target):
    """Histogram fitur numerik dipisah per target biner."""
    fig, ax = plt.subplots()
    sns.histplot(data=df, x=numeric, hue=target, kde=True, common_norm=False, ax=ax)
    ax.set_title(f"Distribusi {numeric} menurut {target}")
    return _finish(fig)


def plot_correlation(df, top=15):
    """Heatmap korelasi fitur numerik."""
    numeric = df.select_dtypes(include=[np.number])
    corr = numeric.corr()
    if corr.shape[0] > top:
        cols = corr.abs().mean().sort_values(ascending=False).head(top).index
        corr = corr.loc[cols, cols]
    fig, ax = plt.subplots(figsize=(9, 7))
    sns.heatmap(corr, annot=True, fmt=".2f", cmap="coolwarm", center=0, ax=ax, annot_kws={"size": 7})
    ax.set_title("Korelasi Fitur Numerik")
    return _finish(fig)


def plot_confusion(y_true, y_pred, labels=None):
    """Confusion matrix."""
    fig, ax = plt.subplots(figsize=(5, 4))
    ConfusionMatrixDisplay.from_predictions(y_true, y_pred, ax=ax, cmap="Blues", labels=labels)
    ax.set_title("Confusion Matrix")
    return _finish(fig)


def plot_roc_pr(y_true, proba, model_name="Model"):
    """Kurva ROC dan Precision Recall berdampingan."""
    fig, axes = plt.subplots(1, 2, figsize=(12, 4.5))
    fpr, tpr, _ = roc_curve(y_true, proba)
    axes[0].plot(fpr, tpr, label=f"AUC={roc_auc_score(y_true, proba):.3f}")
    axes[0].plot([0, 1], [0, 1], linestyle="--", color="gray")
    axes[0].set_xlabel("False Positive Rate")
    axes[0].set_ylabel("True Positive Rate")
    axes[0].set_title("Kurva ROC")
    axes[0].legend()

    precision, recall, _ = precision_recall_curve(y_true, proba)
    axes[1].plot(recall, precision, label=f"AP={average_precision_score(y_true, proba):.3f}")
    axes[1].set_xlabel("Recall")
    axes[1].set_ylabel("Precision")
    axes[1].set_title("Kurva Precision Recall")
    axes[1].legend()
    fig.suptitle(model_name)
    return _finish(fig)


def plot_residuals(y_true, y_pred):
    """Plot residual versus fitted dan histogram residual."""
    y_true = np.asarray(y_true, dtype=float)
    y_pred = np.asarray(y_pred, dtype=float)
    resid = y_true - y_pred
    fig, axes = plt.subplots(1, 2, figsize=(12, 4.5))
    axes[0].scatter(y_pred, resid, alpha=0.5)
    axes[0].axhline(0, color="red", linestyle="--")
    axes[0].set_xlabel("Prediksi")
    axes[0].set_ylabel("Residual")
    axes[0].set_title("Residual vs Prediksi")
    sns.histplot(resid, kde=True, ax=axes[1])
    axes[1].set_title("Distribusi Residual")
    return _finish(fig)


def plot_importance(importances, names, top=20):
    """Bar chart feature importance."""
    series = pd.Series(np.asarray(importances), index=names).sort_values(ascending=True).tail(top)
    fig, ax = plt.subplots(figsize=(8, max(4, 0.3 * len(series) + 1)))
    ax.barh(series.index, series.values, color="#55A868")
    ax.set_title(f"Top {len(series)} Feature Importance")
    ax.set_xlabel("Importance")
    return _finish(fig)


def plot_learning_curve(train_scores, val_scores, label="Skor"):
    """Plot learning curve dari list skor per epoch."""
    fig, ax = plt.subplots()
    epochs = np.arange(1, len(train_scores) + 1)
    ax.plot(epochs, train_scores, marker="o", label="Train")
    ax.plot(epochs, val_scores, marker="s", label="Validasi")
    ax.set_xlabel("Epoch")
    ax.set_ylabel(label)
    ax.set_title("Learning Curve")
    ax.legend()
    return _finish(fig)
