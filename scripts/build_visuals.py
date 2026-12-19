"""Buat 15 diagram penjelas PNG 200 dpi dan SVG di docs/assets."""
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import FancyArrowPatch, FancyBboxPatch, Circle, Rectangle

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "docs" / "assets"
SVG_DIR = ASSETS / "svg"
ASSETS.mkdir(parents=True, exist_ok=True)
SVG_DIR.mkdir(parents=True, exist_ok=True)

C = {
    "blue": "#4C72B0",
    "green": "#55A868",
    "red": "#C44E52",
    "purple": "#8172B2",
    "orange": "#CCB974",
    "teal": "#64B5CD",
    "dark": "#2F2F2F",
    "light": "#F4F6F8",
    "mid": "#D9E1E8",
}


def box(ax, xy, w, h, text, color=C["blue"], text_color="white", fontsize=10, radius=0.03):
    patch = FancyBboxPatch(
        xy,
        w,
        h,
        boxstyle=f"round,pad=0.012,rounding_size={radius}",
        linewidth=1.2,
        edgecolor=color,
        facecolor=color,
    )
    ax.add_patch(patch)
    ax.text(
        xy[0] + w / 2,
        xy[1] + h / 2,
        text,
        ha="center",
        va="center",
        color=text_color,
        fontsize=fontsize,
        wrap=True,
    )
    return patch


def arrow(ax, start, end, color=C["dark"], lw=1.6, style="-|>", connection="arc3,rad=0"):
    arr = FancyArrowPatch(
        start,
        end,
        arrowstyle=style,
        mutation_scale=14,
        linewidth=lw,
        color=color,
        connectionstyle=connection,
    )
    ax.add_patch(arr)
    return arr


def canvas(title, subtitle=None, figsize=(12, 7.5)):
    fig, ax = plt.subplots(figsize=figsize)
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 1)
    ax.axis("off")
    ax.set_title(title, fontsize=15, fontweight="bold", color=C["dark"], pad=14)
    if subtitle:
        ax.text(0.5, 0.955, subtitle, ha="center", va="top", fontsize=9.5, color="#555555")
    return fig, ax


def footer(ax, text):
    ax.text(0.5, 0.025, text, ha="center", va="bottom", fontsize=9, color="#555555")


def save(fig, name):
    png = ASSETS / f"{name}.png"
    svg = SVG_DIR / f"{name}.svg"
    fig.savefig(png, dpi=200, bbox_inches="tight", facecolor="white")
    fig.savefig(svg, format="svg", bbox_inches="tight", facecolor="white")
    plt.close(fig)
    return png, svg


def diagram_flow():
    fig, ax = canvas("Flow Data Science: dari Pertanyaan ke Keputusan", "Satu arah, satu ukuran keberhasilan, satu keputusan di setiap tahap")
    steps = [
        ("1. Pertanyaan bisnis\nmetrik dan batasan", C["blue"]),
        ("2. Pahami data\nkamus, kualitas, missing", C["teal"]),
        ("3. Bersihkan data\nduplikat, tipe, outlier", C["green"]),
        ("4. EDA dan visualisasi\ninsight dan keputusan", C["purple"]),
        ("5. Feature engineering\nfitur aman dan relevan", C["orange"]),
        ("6. Baseline model\nskor CV jujur", C["red"]),
        ("7. Evaluasi dan error analysis\nbiaya kesalahan", C["blue"]),
        ("8. Keputusan dan monitoring\nship, iterasi, atau hentikan", C["green"]),
    ]
    xs = [0.05, 0.28, 0.51, 0.74]
    ys = [0.62, 0.62, 0.62, 0.62]
    coords = []
    for i, (text, color) in enumerate(steps[:4]):
        x, y = xs[i], ys[i]
        box(ax, (x, y), 0.20, 0.18, text, color, fontsize=9.2)
        coords.append((x, y))
    for i, (text, color) in enumerate(steps[4:]):
        x, y = xs[3 - i], 0.24
        box(ax, (x, y), 0.20, 0.18, text, color, fontsize=9.2)
        coords.append((x, y))
    for i in range(3):
        arrow(ax, (coords[i][0] + 0.20, coords[i][1] + 0.09), (coords[i + 1][0], coords[i + 1][1] + 0.09))
    arrow(ax, (coords[3][0] + 0.10, coords[3][1]), (coords[3][0] + 0.10, coords[4][1] + 0.18))
    for i in range(4, 7):
        arrow(ax, (coords[i][0], coords[i][1] + 0.09), (coords[i + 1][0] + 0.20, coords[i + 1][1] + 0.09))
    arrow(ax, (0.15, 0.24), (0.15, 0.62), color=C["orange"], connection="arc3,rad=0.35")
    ax.text(0.025, 0.43, "Ubah satu hal\nlalu uji lagi", fontsize=8.5, color=C["orange"], ha="center", va="center", rotation=90)
    footer(ax, "Insight: setiap panah adalah bukti. Tanpa keputusan di tahap 7, tahap 8 hanya tebak tebakan.")
    return save(fig, "01-flow-data-science")


def diagram_crisp():
    fig, ax = canvas("Siklus CRISP DM", "Enam fase yang bisa berulang, bukan garis lurus sekali jalan")
    phases = [
        ("Business\nUnderstanding", C["blue"]),
        ("Data\nUnderstanding", C["teal"]),
        ("Data\nPreparation", C["green"]),
        ("Modeling", C["purple"]),
        ("Evaluation", C["orange"]),
        ("Deployment", C["red"]),
    ]
    angles = np.linspace(90, 90 - 360, len(phases) + 1)[:-1]
    radius = 0.31
    coords = []
    for (label, color), angle in zip(phases, angles):
        rad = np.deg2rad(angle)
        x = 0.5 + radius * np.cos(rad) - 0.10
        y = 0.53 + radius * np.sin(rad) - 0.08
        box(ax, (x, y), 0.20, 0.16, label, color, fontsize=9.5)
        coords.append((x + 0.10, y + 0.08))
    for i in range(len(coords)):
        arrow(ax, coords[i], coords[(i + 1) % len(coords)], connection="arc3,rad=-0.22", lw=1.8)
    ax.text(0.5, 0.53, "Evaluasi\nmenentukan\niterasi", ha="center", va="center", fontsize=10, color=C["dark"])
    ax.text(0.5, 0.12, "Fase 6 bukan hanya server: bisa laporan, dashboard, atau keputusan bisnis", ha="center", fontsize=9.5, color="#555555")
    footer(ax, "Insight: kembali ke fase sebelumnya adalah keberhasilan proses, bukan kegagalan.")
    return save(fig, "02-crisp-dm")


def diagram_split():
    fig, ax = canvas("Train, Validation, dan Test", "Split sebelum preprocessing, test hanya disentuh di akhir")
    box(ax, (0.08, 0.55), 0.78, 0.22, "Data latih 80 persen: untuk fit dan CV\n5 fold StratifiedKFold, seed 42", C["blue"], fontsize=11)
    box(ax, (0.08, 0.28), 0.50, 0.14, "Test 20 persen\ndikunci sampai final", C["red"], fontsize=10)
    box(ax, (0.62, 0.28), 0.24, 0.14, "Validation\npilih model", C["green"], fontsize=9.5)
    arrow(ax, (0.30, 0.55), (0.30, 0.42), color=C["red"])
    arrow(ax, (0.74, 0.55), (0.74, 0.42), color=C["green"])
    ax.text(0.47, 0.68, "Pipeline di-fit hanya di data latih", fontsize=10, color="white", ha="center")
    ax.text(0.47, 0.72, "Train", fontsize=13, fontweight="bold", color="white", ha="center")
    ax.text(0.47, 0.72, "", ha="center")
    ax.text(0.47, 0.61, "Train", fontsize=13, fontweight="bold", color="white", ha="center")
    ax.text(0.47, 0.58, "", ha="center")
    ax.text(0.5, 0.16, "Aturan: jangan melihat test set untuk memilih model atau threshold.", ha="center", fontsize=10, color=C["dark"])
    footer(ax, "Insight: test set yang bocor membuat skor terlihat bagus tetapi gagal di produksi.")
    return save(fig, "03-train-validation-test")


def diagram_bias_variance():
    fig, ax = plt.subplots(figsize=(12, 7.5))
    ax.set_title("Bias Variance Tradeoff", fontsize=15, fontweight="bold", pad=12)
    x = np.linspace(0, 10, 200)
    bias2 = 0.9 / (1 + x * 0.5)
    variance = 0.05 * (x - 1) ** 2 + 0.05
    total = bias2 + variance + 0.12
    ax.plot(x, bias2, label="Bias kuadrat", color=C["blue"], lw=2.5)
    ax.plot(x, variance, label="Variance", color=C["red"], lw=2.5)
    ax.plot(x, total, label="Error total", color=C["dark"], lw=2.5)
    best = x[np.argmin(total)]
    ax.axvline(best, linestyle="--", color=C["green"])
    ax.text(best + 0.15, total.max() * 0.88, "Titik seimbang\nmodel cukup kompleks", color=C["green"], fontsize=9)
    ax.fill_between(x, 0, total, where=x < 2.2, color=C["orange"], alpha=0.15)
    ax.fill_between(x, 0, total, where=x > 7.0, color=C["red"], alpha=0.10)
    ax.text(0.7, total.max() * 0.45, "Underfitting\nterlalu sederhana", fontsize=9, color="#7A5C00")
    ax.text(7.2, total.max() * 0.45, "Overfitting\nterlalu kompleks", fontsize=9, color="#7A2020")
    ax.set_xlabel("Kompleksitas model")
    ax.set_ylabel("Kesalahan")
    ax.set_xticks(range(0, 11, 2))
    ax.set_ylim(0, 1.15)
    ax.legend(loc="upper center")
    ax.grid(alpha=0.25)
    fig.subplots_adjust(left=0.10, right=0.97, top=0.92, bottom=0.10)
    return save(fig, "04-bias-variance")


def diagram_confusion():
    fig, ax = canvas("Confusion Matrix: membaca empat jenis hasil", "Kelas positif adalah churn = 1")
    labels = [["TN\nbenar negatif", "FP\nfalse positive"], ["FN\nfalse negative", "TP\nbenar positif"]]
    colors = [[C["green"], C["orange"]], [C["red"], C["blue"]]]
    positions = [(0.17, 0.48), (0.55, 0.48), (0.17, 0.20), (0.55, 0.20)]
    for pos, label, color in zip(positions, labels, colors):
        pass
    coords = {
        "TN": (0.18, 0.50),
        "FP": (0.56, 0.50),
        "FN": (0.18, 0.22),
        "TP": (0.56, 0.22),
    }
    for key, pos in coords.items():
        idx = {"TN": (0, 0), "FP": (0, 1), "FN": (1, 0), "TP": (1, 1)}[key]
        box(ax, pos, 0.32, 0.22, labels[idx[0]][idx[1]], colors[idx[0]][idx[1]], fontsize=11)
    ax.text(0.18 + 0.32, 0.77, "Prediksi negatif", ha="center", fontsize=10)
    ax.text(0.56 + 0.32, 0.77, "Prediksi positif", ha="center", fontsize=10)
    ax.text(0.10, 0.61, "Aktual\nnegatif", ha="center", va="center", fontsize=10)
    ax.text(0.10, 0.33, "Aktual\npositif", ha="center", va="center", fontsize=10)
    ax.text(0.5, 0.11, "Precision = TP / (TP + FP)   |   Recall = TP / (TP + FN)", ha="center", fontsize=10, color=C["dark"])
    footer(ax, "Insight: biaya FP dan FN berbeda. Pilih threshold setelah menghitung biaya bisnis.")
    return save(fig, "05-confusion-matrix")


def diagram_roc_pr():
    fig, axes = plt.subplots(1, 2, figsize=(12, 6.8))
    fpr = np.linspace(0, 1, 100)
    tpr1 = np.sqrt(fpr)
    tpr2 = fpr ** 0.65
    axes[0].plot(fpr, tpr1, label="Model A AUC 0.86", color=C["blue"], lw=2.2)
    axes[0].plot(fpr, tpr2, label="Model B AUC 0.76", color=C["orange"], lw=2.2)
    axes[0].plot([0, 1], [0, 1], "--", color="gray", label="Acak 0.50")
    axes[0].set_title("Kurva ROC")
    axes[0].set_xlabel("False Positive Rate")
    axes[0].set_ylabel("True Positive Rate")
    axes[0].legend(loc="lower right")
    axes[0].grid(alpha=0.25)

    recall = np.linspace(0.01, 1, 100)
    prec1 = 0.85 - 0.55 * recall ** 2
    prec2 = 0.70 - 0.50 * recall ** 1.5
    axes[1].plot(recall, prec1, label="Model A AP 0.81", color=C["blue"], lw=2.2)
    axes[1].plot(recall, prec2, label="Model B AP 0.68", color=C["orange"], lw=2.2)
    axes[1].axhline(0.25, linestyle="--", color="gray", label="Baseline 0.25")
    axes[1].set_title("Kurva Precision Recall")
    axes[1].set_xlabel("Recall")
    axes[1].set_ylabel("Precision")
    axes[1].set_xlim(0, 1)
    axes[1].set_ylim(0, 1)
    axes[1].legend(loc="lower left")
    axes[1].grid(alpha=0.25)
    fig.suptitle("ROC dan PR: kapan memakai yang mana", fontsize=15, fontweight="bold")
    fig.text(0.5, 0.01, "Insight: untuk data imbalance, PR AUC lebih informatif karena fokus pada kelas positif.", ha="center", fontsize=9.5, color="#555555")
    fig.tight_layout(rect=[0, 0.04, 1, 0.95])
    return save(fig, "06-roc-pr")


def diagram_kmeans():
    fig, ax = plt.subplots(figsize=(12, 7.5))
    rng = np.random.default_rng(42)
    centers = np.array([[1.5, 2.0], [5.0, 5.0], [2.5, 7.5]])
    colors = [C["blue"], C["green"], C["red"]]
    for center, color in zip(centers, colors):
        points = center + rng.normal(scale=0.65, size=(45, 2))
        ax.scatter(points[:, 0], points[:, 1], color=color, alpha=0.55, s=28)
        ax.scatter(center[0], center[1], marker="X", s=180, color="black", edgecolor="white", linewidth=1.2)
    ax.set_title("K Means: anggota berkumpul di sekitar centroid", fontsize=15, fontweight="bold")
    ax.set_xlabel("Fitur 1 (sudah distandarisasi)")
    ax.set_ylabel("Fitur 2 (sudah distandarisasi)")
    ax.annotate("Centroid awal dipilih\ndari data atau acak", xy=(1.5, 2.0), xytext=(4.3, 1.3), arrowprops=dict(arrowstyle="->"), fontsize=9)
    ax.text(5.2, 7.9, "Langkah:\n1. pilih K centroid\n2. beri label ke centroid terdekat\n3. hitung ulang centroid\n4. ulangi sampai stabil", fontsize=9.5, bbox=dict(boxstyle="round", facecolor=C["light"], edgecolor=C["mid"]))
    ax.grid(alpha=0.2)
    fig.text(0.5, 0.01, "Insight: K Means sensitif terhadap skala fitur. Standarisasi dulu, lalu pilih K dengan elbow dan silhouette.", ha="center", fontsize=9.5, color="#555555")
    fig.tight_layout(rect=[0, 0.04, 1, 1])
    return save(fig, "07-kmeans")


def diagram_pca():
    fig, ax = plt.subplots(figsize=(12, 7.5))
    rng = np.random.default_rng(7)
    cov = [[3.0, 1.8], [1.8, 1.5]]
    pts = rng.multivariate_normal([0, 0], cov, size=160)
    ax.scatter(pts[:, 0], pts[:, 1], alpha=0.55, color=C["blue"], s=25, label="Data asli")
    vals, vecs = np.linalg.eigh(np.cov(pts.T))
    order = vals.argsort()[::-1]
    vals, vecs = vals[order], vecs[:, order]
    for i, color in enumerate([C["red"], C["green"]]):
        vec = vecs[:, i] * np.sqrt(vals[i]) * 2.2
        ax.annotate("", xy=vec, xytext=(0, 0), arrowprops=dict(arrowstyle="->", color=color, lw=3))
        ax.text(vec[0] * 1.08, vec[1] * 1.08, f"PC{i+1}", color=color, fontsize=11, fontweight="bold")
    ax.set_title("PCA: memutar sumbu ke arah varians terbesar", fontsize=15, fontweight="bold")
    ax.set_xlabel("Fitur 1")
    ax.set_ylabel("Fitur 2")
    ax.axhline(0, color="gray", lw=0.8)
    ax.axvline(0, color="gray", lw=0.8)
    ax.text(2.6, 2.4, "Insight: PC1 menjelaskan varians terbesar.\nProyeksi ke PC1 mempertahankan informasi\npaling banyak dengan satu dimensi.", fontsize=9.5, bbox=dict(boxstyle="round", facecolor=C["light"], edgecolor=C["mid"]))
    ax.grid(alpha=0.2)
    fig.text(0.5, 0.01, "Insight: PCA tidak memilih fitur penting; ia membuat kombinasi linear yang memaksimalkan varians.", ha="center", fontsize=9.5, color="#555555")
    fig.tight_layout(rect=[0, 0.04, 1, 1])
    return save(fig, "08-pca")


def diagram_nn():
    fig, ax = canvas("Neural Network: lapisan masukan, tersembunyi, keluaran", "Setiap garis adalah bobot yang diperbarui lewat backpropagation")
    layer_x = [0.16, 0.44, 0.72]
    counts = [3, 5, 2]
    nodes = []
    for x, count in zip(layer_x, counts):
        ys = np.linspace(0.66, 0.28, count)
        layer = []
        for y in ys:
            circle = Circle((x, y), 0.035, facecolor=C["blue"], edgecolor=C["dark"], linewidth=1)
            ax.add_patch(circle)
            layer.append((x, y))
        nodes.append(layer)
    for a in nodes[0]:
        for b in nodes[1]:
            ax.plot([a[0], b[0]], [a[1], b[1]], color="#9AA7B2", lw=0.8, alpha=0.7)
    for a in nodes[1]:
        for b in nodes[2]:
            ax.plot([a[0], b[0]], [a[1], b[1]], color="#9AA7B2", lw=0.8, alpha=0.7)
    ax.text(0.16, 0.83, "Masukan\nfitur", ha="center", fontsize=10)
    ax.text(0.44, 0.83, "Tersembunyi\naktivasi ReLU", ha="center", fontsize=10)
    ax.text(0.72, 0.83, "Keluaran\nsigmoid", ha="center", fontsize=10)
    ax.text(0.5, 0.17, "Forward: hitung prediksi  ->  Loss: ukur kesalahan  ->  Backward: hitung gradien  ->  Optimizer: update bobot", ha="center", fontsize=9.5, color=C["dark"])
    footer(ax, "Insight: MLP adalah fungsi kompleks yang dilatih dengan gradien. Overfitting dicegah dengan early stopping dan regularisasi.")
    return save(fig, "09-neural-network")


def diagram_rag():
    fig, ax = canvas("Alur RAG: Retrieval Augmented Generation", "Jawaban harus berbasis konteks dan punya sitasi")
    box(ax, (0.04, 0.63), 0.20, 0.14, "Dokumen FAQ\n30 pertanyaan", C["blue"], fontsize=10)
    box(ax, (0.28, 0.63), 0.20, 0.14, "Chunk dan\nTF IDF matrix", C["teal"], fontsize=10)
    box(ax, (0.52, 0.63), 0.20, 0.14, "Vector store\nindeks dokumen", C["green"], fontsize=10)
    box(ax, (0.04, 0.30), 0.20, 0.14, "Pertanyaan\npengguna", C["purple"], fontsize=10)
    box(ax, (0.28, 0.30), 0.20, 0.14, "Embedding\npertanyaan", C["purple"], fontsize=10)
    box(ax, (0.52, 0.30), 0.20, 0.14, "Top k retrieval\ncosine similarity", C["orange"], fontsize=10)
    box(ax, (0.76, 0.46), 0.20, 0.16, "Prompt template\nkonteks + pertanyaan", C["red"], fontsize=9.5)
    box(ax, (0.76, 0.22), 0.20, 0.14, "LLM atau generator\njawaban + sitasi", C["blue"], fontsize=9.5)
    arrow(ax, (0.24, 0.70), (0.28, 0.70))
    arrow(ax, (0.48, 0.70), (0.52, 0.70))
    arrow(ax, (0.24, 0.37), (0.28, 0.37))
    arrow(ax, (0.48, 0.37), (0.52, 0.37))
    arrow(ax, (0.62, 0.63), (0.62, 0.44))
    arrow(ax, (0.72, 0.37), (0.76, 0.50))
    arrow(ax, (0.86, 0.46), (0.86, 0.36))
    ax.text(0.5, 0.13, "Evaluasi: hit rate at k, MRR, jawaban hanya dari konteks, guardrail tolak pertanyaan di luar topik", ha="center", fontsize=9.5, color=C["dark"])
    footer(ax, "Insight: kualitas RAG lebih ditentukan retrieval yang tepat daripada ukuran model bahasa.")
    return save(fig, "10-rag-flow")


def diagram_ara():
    fig, ax = canvas("Timeline ARA ITS 8.0", "19 Desember 2026 sampai 23 Januari 2027")
    milestones = [
        ("19-25 Des\nSetup dan EDA", C["blue"]),
        ("26 Des-1 Jan\nML fondasi dan CV", C["teal"]),
        ("2-3 Jan\nSimulasi dan template", C["green"]),
        ("4-11 Jan\nLomba 8 hari", C["orange"]),
        ("12-23 Jan\nFinal dan presentasi", C["red"]),
    ]
    y = 0.5
    ax.plot([0.08, 0.92], [y, y], color=C["dark"], lw=3)
    for i, (label, color) in enumerate(milestones):
        x = 0.12 + i * 0.19
        ax.scatter([x], [y], s=220, color=color, zorder=3, edgecolor="white", linewidth=2)
        ax.text(x, y + 0.14, label, ha="center", va="bottom", fontsize=9.2)
        ax.text(x, y - 0.16, f"W{i}", ha="center", va="top", fontsize=10, fontweight="bold", color=color)
    ax.text(0.5, 0.18, "Komposisi: Kaggle 60 persen (publik 15, privat 45) + Notebook 40 persen (EDA 15, processing 15, model 10)", ha="center", fontsize=9.5, color=C["dark"])
    ax.text(0.5, 0.11, "Final 65 persen komunikasi. Submit 5 kali per hari, pilih 3 final. Jangan pakai AutoML atau LLM untuk prediksi.", ha="center", fontsize=9.5, color=C["dark"])
    footer(ax, "Insight: kejar notebook Run All dan validasi CV, bukan public leaderboard yang hanya 30 persen data.")
    return save(fig, "11-ara-timeline")


def diagram_notebook():
    fig, ax = canvas("Arsitektur Notebook: markdown dan code bekerja bersama", "Setiap code cell punya tujuan, analogi, tabel penjelasan, dan insight")
    box(ax, (0.04, 0.62), 0.28, 0.17, "Markdown\njudul, tujuan, prasyarat,\nkamus istilah, analogi", C["blue"], fontsize=9.5)
    box(ax, (0.36, 0.62), 0.28, 0.17, "Code cell\nkode bernomor + Tujuan\n+ tabel penjelasan baris", C["green"], fontsize=9.5)
    box(ax, (0.68, 0.62), 0.28, 0.17, "Output\nangka, tabel, grafik\ndengan caption dan insight", C["teal"], fontsize=9.5)
    box(ax, (0.20, 0.28), 0.28, 0.15, "Latihan\nkonsep, kode, studi kasus,\nrefleksi", C["purple"], fontsize=9.5)
    box(ax, (0.52, 0.28), 0.28, 0.15, "Ringkasan dan checklist\nkeputusan, error log, commit", C["orange"], fontsize=9.5)
    arrow(ax, (0.32, 0.70), (0.36, 0.70))
    arrow(ax, (0.64, 0.70), (0.68, 0.70))
    arrow(ax, (0.50, 0.62), (0.36, 0.43), connection="arc3,rad=0.2")
    arrow(ax, (0.48, 0.36), (0.52, 0.36))
    ax.text(0.5, 0.13, "Struktur wajib: judul, tujuan, prasyarat, estimasi waktu, kamus, analogi, diagram, cell bernomor, latihan, ringkasan, checklist", ha="center", fontsize=9.3, color=C["dark"])
    footer(ax, "Insight: notebook yang bisa dibaca orang lain adalah portofolio, bukan sekadar catatan pribadi.")
    return save(fig, "12-notebook-architecture")


def diagram_cv_pipeline():
    fig, ax = canvas(
        "Pipeline Computer Vision 12 Tahap",
        "Enhancement dan augmentasi ada di tengah: kualitas input menentukan batas atas model",
        figsize=(13, 8),
    )
    stages = [
        ("0. Framing\nmetrik dan biaya", C["blue"]),
        ("1. Akuisisi dan\nanotasi", C["teal"]),
        ("2. Loader\nshape, warna, EXIF", C["teal"]),
        ("3. Enhancement\ngamma, CLAHE, denoise", C["green"]),
        ("4. Augmentasi\nflip, rotasi, noise", C["green"]),
        ("5. Fitur klasik\nHOG, PCA, warna", C["orange"]),
        ("6. CNN dan\ntransfer learning", C["purple"]),
        ("7. Deteksi\nIoU, NMS, mAP", C["purple"]),
        ("8. Segmentasi\nU-Net, Dice", C["purple"]),
        ("9. Evaluasi\nerror analysis", C["red"]),
        ("10. Optimasi dan\ndeployment", C["red"]),
        ("11. Monitoring\ndrift dan privasi", C["dark"]),
    ]
    cols, rows = 4, 3
    w, h = 0.205, 0.155
    xs = [0.04, 0.28, 0.52, 0.76]
    ys = [0.68, 0.42, 0.16]
    coords = []
    for idx, (text, color) in enumerate(stages):
        r, c = divmod(idx, cols)
        x = xs[c] if r % 2 == 0 else xs[cols - 1 - c]
        y = ys[r]
        box(ax, (x, y), w, h, text, color, fontsize=8.4)
        coords.append((x, y))
    for idx in range(len(stages) - 1):
        x1, y1 = coords[idx]
        x2, y2 = coords[idx + 1]
        if idx % cols == cols - 1:
            arrow(ax, (x1 + w / 2, y1), (x2 + w / 2, y2 + h), color=C["dark"], lw=1.3)
        elif (idx // cols) % 2 == 0:
            arrow(ax, (x1 + w, y1 + h / 2), (x2, y2 + h / 2), color=C["dark"], lw=1.3)
        else:
            arrow(ax, (x1, y1 + h / 2), (x2 + w, y2 + h / 2), color=C["dark"], lw=1.3)
    ax.text(
        0.5,
        0.87,
        "Tahap 3 dan 4 adalah kunci: enhancement menyeragamkan sinyal, augmentasi membuat model tahan variasi",
        ha="center",
        fontsize=9.5,
        color="#444444",
    )
    footer(ax, "Insight: jangan menilai enhancement dari tampilan saja; ukur dengan ablation di validasi.")
    return save(fig, "13-cv-pipeline")


def diagram_nlp_pipeline():
    fig, ax = canvas(
        "Pipeline NLP 11 Tahap",
        "Dari teks mentah sampai model siap produksi; normalisasi dan tokenisasi harus sama di latih dan inferensi",
        figsize=(13, 8),
    )
    stages = [
        ("0. Tugas\ndan metrik", C["blue"]),
        ("1. Akuisisi\ndan split", C["teal"]),
        ("2. Normalisasi\nteks", C["green"]),
        ("3. Tokenisasi\nword/subword", C["green"]),
        ("4. Linguistik\nstopword/stem", C["green"]),
        ("5. Fitur\nBoW/TF-IDF/embed", C["orange"]),
        ("6. Model klasik\nCV dan threshold", C["orange"]),
        ("7. Model sekuens\nCNN/RNN/MLP", C["purple"]),
        ("8. Fine tune\ntransformer", C["purple"]),
        ("9. Generation\ndan evaluasi", C["red"]),
        ("10. Deployment\ndan monitoring", C["dark"]),
    ]
    cols = 4
    w, h = 0.205, 0.16
    xs = [0.04, 0.28, 0.52, 0.76]
    ys = [0.66, 0.40, 0.14]
    coords = []
    for idx, (text, color) in enumerate(stages):
        r, c = divmod(idx, cols)
        if r == 2:
            x = xs[c]
        else:
            x = xs[c] if r % 2 == 0 else xs[cols - 1 - c]
        y = ys[r]
        box(ax, (x, y), w, h, text, color, fontsize=8.5)
        coords.append((x, y))
    for idx in range(len(stages) - 1):
        x1, y1 = coords[idx]
        x2, y2 = coords[idx + 1]
        if idx == 3:
            arrow(ax, (x1 + w / 2, y1), (x2 + w / 2, y2 + h), color=C["dark"], lw=1.3)
        elif idx == 7:
            arrow(ax, (x1 + w / 2, y1), (x2 + w / 2, y2 + h), color=C["dark"], lw=1.3)
        elif idx // cols == 0 or idx // cols == 2:
            arrow(ax, (x1 + w, y1 + h / 2), (x2, y2 + h / 2), color=C["dark"], lw=1.3)
        else:
            arrow(ax, (x1, y1 + h / 2), (x2 + w, y2 + h / 2), color=C["dark"], lw=1.3)
    ax.text(0.5, 0.87, "Teks mentah disimpan; cleaning adalah fungsi berversi yang dipakai di train dan inference", ha="center", fontsize=9.5, color="#444444")
    footer(ax, "Insight: TF-IDF plus Logistic Regression adalah baseline wajib sebelum transformer.")
    return save(fig, "14-nlp-pipeline")


def diagram_llm_lifecycle():
    fig, ax = canvas(
        "Siklus Hidup LLM, RAG, dan Agent 13 Tahap",
        "Token sampai produksi; evaluasi retrieval dan groundedness adalah bagian wajib",
        figsize=(13, 8),
    )
    top = [
        ("0. Tujuan\ndan metrik", C["blue"]),
        ("1. Tokenizer\ndan data", C["teal"]),
        ("2. Arsitektur\ntransformer", C["teal"]),
        ("3. Pretraining", C["green"]),
        ("4. SFT / LoRA", C["green"]),
        ("5. Alignment\nDPO/RLHF", C["green"]),
    ]
    rag = [
        ("6. Evaluasi\nmodel", C["orange"]),
        ("7. Ingestion\ndan chunking", C["orange"]),
        ("8. Embedding\ndan index", C["orange"]),
        ("9. Retrieval\ndan rerank", C["purple"]),
        ("10. Generation\ndan guardrail", C["purple"]),
        ("11. Agent dan\ntool calling", C["red"]),
        ("12. Serving,\nkeamanan, monitoring", C["dark"]),
    ]
    w, h = 0.145, 0.16
    xs_top = [0.025, 0.185, 0.345, 0.505, 0.665, 0.825]
    y_top = 0.66
    coords = []
    for x, (text, color) in zip(xs_top, top):
        box(ax, (x, y_top), w, h, text, color, fontsize=7.8)
        coords.append((x, y_top))
    for i in range(len(top) - 1):
        x1, _ = coords[i]
        x2, _ = coords[i + 1]
        arrow(ax, (x1 + w, y_top + h / 2), (x2, y_top + h / 2), lw=1.3)
    xs_rag = [0.02, 0.155, 0.29, 0.425, 0.56, 0.695, 0.83]
    y_rag = 0.34
    for i, (x, (text, color)) in enumerate(zip(xs_rag, rag)):
        box(ax, (x, y_rag), 0.13, 0.16, text, color, fontsize=7.1)
        if i > 0:
            arrow(ax, (xs_rag[i - 1] + 0.13, y_rag + h / 2), (x, y_rag + h / 2), lw=1.1)
    arrow(ax, (0.90, y_top), (0.90, y_rag + h), color=C["dark"], lw=1.5)
    ax.text(0.5, 0.88, "RAG: chunking determines retrieval; retrieval determines answer; guardrail keeps it grounded", ha="center", fontsize=9.2, color="#444444")
    ax.text(0.5, 0.22, "Tahap 7-10 adalah RAG pipeline. Tahap 11 agent menambah tool, budget, dan audit.", ha="center", fontsize=9.5, color=C["dark"])
    ax.text(0.5, 0.14, "Prompt injection, PII, dan biaya token dimonitor di tahap 12.", ha="center", fontsize=9.2, color="#555555")
    footer(ax, "Insight: mengetahui jawaban yang benar saja tidak cukup; buktikan retrieval dan sitasinya benar.")
    return save(fig, "15-llm-lifecycle")


README = """# Aset Diagram

Folder ini berisi 15 diagram penjelas dalam format PNG 200 dpi dan SVG. Semua diagram dibuat ulang oleh `scripts/build_visuals.py`.

## Daftar Diagram

| No | File | Judul | Cara membaca | Insight dan keputusan | Notebook yang memakai |
|---:|---|---|---|---|---|
| 1 | `01-flow-data-science.png` | Flow Data Science | ikuti panah dari pertanyaan bisnis sampai monitoring | setiap tahap harus menghasilkan keputusan | 00, 05, 16 |
| 2 | `02-crisp-dm.png` | Siklus CRISP DM | mulai dari Business Understanding lalu ikuti lingkaran | evaluasi boleh mengembalikan ke fase sebelumnya | 00, 08 |
| 3 | `03-train-validation-test.png` | Train Validation Test | data latih dipakai fit dan CV, test dikunci | preprocessing harus di-fit di data latih saja | 08, 09, 10, 16 |
| 4 | `04-bias-variance.png` | Bias Variance | lihat titik terendah kurva error total | model terlalu sederhana underfit, terlalu kompleks overfit | 08, 10, 15 |
| 5 | `05-confusion-matrix.png` | Confusion Matrix | baca empat kotak TN FP FN TP | biaya FP dan FN berbeda, threshold dipilih dengan biaya | 10, 11, 16 |
| 6 | `06-roc-pr.png` | ROC dan PR | bandingkan dua kurva kiri dan kanan | data imbalance lebih cocok PR AUC | 10, 14, 16 |
| 7 | `07-kmeans.png` | K Means | lihat titik berkumpul di centroid | standarisasi fitur dan pilih K dengan silhouette | 12 |
| 8 | `08-pca.png` | PCA | lihat arah panah varians PC1 dan PC2 | PC1 mempertahankan varians terbesar | 12 |
| 9 | `09-neural-network.png` | Neural Network | ikuti forward, loss, backward, update | MLP perlu early stopping dan regularisasi | 15, optional 03 |
| 10 | `10-rag-flow.png` | Alur RAG | ikuti dokumen ke vector store lalu pertanyaan ke retrieval | kualitas RAG ditentukan retrieval | 18 |
| 11 | `11-ara-timeline.png` | Timeline ARA | baca milestone W0 sampai W4 | fokus CV dan notebook Run All, bukan public leaderboard | 16, 17 |
| 12 | `12-notebook-architecture.png` | Arsitektur Notebook | lihat hubungan markdown, code, output, latihan, ringkasan | notebook harus bisa dibaca orang lain | semua notebook |
| 13 | `13-cv-pipeline.png` | Pipeline CV 12 Tahap | ikuti tahap 0 sampai 11; perhatikan enhancement dan augmentasi | enhancement diukur dengan ablation, augmentasi hanya train | 19, optional 06 |
| 14 | `14-nlp-pipeline.png` | Pipeline NLP 11 Tahap | ikuti teks mentah sampai deployment | normalisasi dan tokenisasi harus konsisten | 20 |
| 15 | `15-llm-lifecycle.png` | Siklus LLM 13 Tahap | ikuti tokenizer, transformer, SFT, evaluasi, RAG, agent | evaluasi retrieval dan groundedness wajib | 21 |

## Format

* PNG 200 dpi untuk dokumen dan presentasi.
* SVG untuk kualitas vektor tanpa pecah.
* Semua file dihasilkan dari `scripts/build_visuals.py`; jangan diedit manual.

## Cara Membuat Ulang

```bash
python scripts/build_visuals.py
```

## Cara Memakai di Notebook

```python
from IPython.display import Image, display
from src.paths import ASSETS
display(Image(filename=str(ASSETS / "01-flow-data-science.png")))
```
"""


def main():
    builders = [
        diagram_flow,
        diagram_crisp,
        diagram_split,
        diagram_bias_variance,
        diagram_confusion,
        diagram_roc_pr,
        diagram_kmeans,
        diagram_pca,
        diagram_nn,
        diagram_rag,
        diagram_ara,
        diagram_notebook,
        diagram_cv_pipeline,
        diagram_nlp_pipeline,
        diagram_llm_lifecycle,
    ]
    for builder in builders:
        png, svg = builder()
        print(f"OK {png.name} ({png.stat().st_size} bytes), {svg.name} ({svg.stat().st_size} bytes)")
    (ASSETS / "README.md").write_text(README, encoding="utf-8")
    print("OK docs/assets/README.md")


if __name__ == "__main__":
    main()
