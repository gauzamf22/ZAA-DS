"""Build handbook markdown dan PDF dari docs dengan Pandoc atau reportlab."""
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
PDF_PATH = DOCS / "pdf" / "Belajar_Data_Science_1_Tahun.pdf"
HANDBOOK = DOCS / "handbook.md"


def build_handbook():
    parts = []
    parts.append("# Belajar Data Science, Machine Learning, dan AI: Handbook 1 Tahun\n")
    parts.append("Handbook ini adalah gabungan dokumen inti repo belajar-data-science. Dibangun ulang oleh `scripts/build_pdf.py`.\n")

    # Galeri 15 diagram agar PDF memuat gambar dari docs/assets.
    parts.append("\n# Galeri Diagram Penjelas\n")
    asset_captions = [
        ("01-flow-data-science.png", "Flow Data Science: dari pertanyaan bisnis ke keputusan."),
        ("02-crisp-dm.png", "Siklus CRISP DM dengan enam fase."),
        ("03-train-validation-test.png", "Pembagian train, validation, dan test."),
        ("04-bias-variance.png", "Tradeoff bias dan variance."),
        ("05-confusion-matrix.png", "Confusion matrix empat sel."),
        ("06-roc-pr.png", "Kurva ROC dan Precision Recall."),
        ("07-kmeans.png", "K Means dan centroid."),
        ("08-pca.png", "PCA dan arah varians terbesar."),
        ("09-neural-network.png", "Neural network berlapis."),
        ("10-rag-flow.png", "Alur RAG dari dokumen ke jawaban."),
        ("11-ara-timeline.png", "Timeline ARA ITS 8.0."),
        ("12-notebook-architecture.png", "Arsitektur notebook belajar."),
        ("13-cv-pipeline.png", "Pipeline computer vision 12 tahap dari enhancement sampai monitoring."),
        ("14-nlp-pipeline.png", "Pipeline NLP 11 tahap dari teks mentah sampai deployment."),
        ("15-llm-lifecycle.png", "Siklus hidup LLM 13 tahap termasuk RAG, agent, dan keamanan."),
    ]
    for filename, caption in asset_captions:
        parts.append(f"\n![{caption}](assets/{filename}){{width=90%}}\n")

    def add_file(rel, heading_level=1):
        path = DOCS / rel
        if not path.exists():
            return
        text = path.read_text(encoding="utf-8")
        text = text.replace("\n# ", f"\n{'#' * heading_level} ")
        if text.startswith("# "):
            text = "#" * heading_level + text[1:]
        parts.append(f"\n\n{text}\n")

    add_file("README.md", 1)
    core = [
        "00-peta-belajar-1-tahun.md",
        "01-setup-lokal-windows.md",
        "02-struktur-proyek-dan-notebook.md",
        "03-flow-data-science-crisp-dm.md",
        "04-strategi-ara-its-8.md",
        "05-glosarium-analogi.md",
        "06-cheatsheet.md",
        "07-roadmap-lanjutan-ai-modern.md",
        "08-publish-github-kaggle.md",
        "09-troubleshooting.md",
        "10-learning-log-template.md",
        "11-referensi-repo.md",
        "13-project-ideas.md",
        "14-interview-prep.md",
    ]
    for rel in core:
        add_file(rel, 1)

    parts.append("\n\n# Deep Dive Materi Tambahan\n")
    deep_index = DOCS / "12-materi-tambahan" / "00-index.md"
    if deep_index.exists():
        parts.append(deep_index.read_text(encoding="utf-8"))
    deep_files = sorted((DOCS / "12-materi-tambahan").glob("[0-9][0-9]-*.md"))
    for path in deep_files:
        if path.name == "00-index.md":
            continue
        text = path.read_text(encoding="utf-8")
        text = text.replace("\n# ", "\n## ")
        if text.startswith("# "):
            text = "#" + text[1:]
        parts.append(f"\n\n{text}\n")

    # Ringkasan kurikulum bulanan
    parts.append("\n\n# Ringkasan Kurikulum\n")
    for path in sorted((ROOT / "kurikulum").glob("bulan-*.md")):
        text = path.read_text(encoding="utf-8")
        text = text.replace("\n# ", "\n## ")
        if text.startswith("# "):
            text = "#" + text[1:]
        parts.append(f"\n\n{text}\n")

    handbook = "".join(parts)
    HANDBOOK.write_text(handbook, encoding="utf-8")
    print("OK handbook:", HANDBOOK, len(handbook), "karakter")
    return handbook


def try_pandoc(engine):
    pandoc = shutil.which("pandoc")
    if not pandoc:
        return False, "pandoc tidak ditemukan"
    cmd = [
        pandoc,
        str(HANDBOOK),
        "-o",
        str(PDF_PATH),
        f"--pdf-engine={engine}",
        "--resource-path=docs",
        "--toc",
        "--toc-depth=2",
        "--number-sections",
        "-V",
        "geometry:margin=2cm",
        "-V",
        "fontsize=10pt",
        "-V",
        "lang=id",
    ]
    print("RUN", " ".join(cmd))
    try:
        proc = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, timeout=600)
    except Exception as exc:
        return False, f"{type(exc).__name__}: {exc}"
    if proc.returncode == 0 and PDF_PATH.exists() and PDF_PATH.stat().st_size > 100_000:
        print(f"OK PDF via {engine}: {PDF_PATH} ({PDF_PATH.stat().st_size} bytes)")
        return True, ""
    tail = (proc.stderr or proc.stdout or "")[-1500:]
    print(f"FAIL {engine}:", tail)
    return False, tail


def build_reportlab(handbook_text):
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import getSampleStyleSheet
    from reportlab.lib.units import cm
    from reportlab.platypus import Image, PageBreak, Paragraph, SimpleDocTemplate, Spacer

    styles = getSampleStyleSheet()
    styles["BodyText"].fontSize = 9.5
    styles["BodyText"].leading = 13
    styles["Heading1"].fontSize = 18
    styles["Heading2"].fontSize = 14
    styles["Heading3"].fontSize = 11.5

    doc = SimpleDocTemplate(
        str(PDF_PATH),
        pagesize=A4,
        leftMargin=2 * cm,
        rightMargin=2 * cm,
        topMargin=2 * cm,
        bottomMargin=2 * cm,
        title="Belajar Data Science dan Machine Learning Lengkap",
        author="Belajar Data Science",
    )
    story = []
    pdf_assets = DOCS / "assets"
    # masukkan semua gambar lebih dulu agar PDF pasti memuat gambar
    for png in sorted(pdf_assets.glob("*.png")):
        story.append(Paragraph(f"Diagram: {png.stem}", styles["Heading3"]))
        try:
            story.append(Image(str(png), width=16 * cm, height=10 * cm, kind="proportional"))
        except Exception:
            pass
        story.append(Spacer(1, 8))
        story.append(PageBreak())

    in_code = False
    for raw in handbook_text.splitlines():
        line = raw.rstrip()
        if line.startswith("```"):
            in_code = not in_code
            story.append(Spacer(1, 4))
            continue
        if not line.strip():
            story.append(Spacer(1, 4))
            continue
        safe = line.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        if in_code:
            story.append(Paragraph(f"<font face='Courier' size='8'>{safe}</font>", styles["BodyText"]))
        elif line.startswith("# "):
            story.append(Paragraph(safe[2:], styles["Heading1"]))
        elif line.startswith("## "):
            story.append(Paragraph(safe[3:], styles["Heading2"]))
        elif line.startswith("### "):
            story.append(Paragraph(safe[4:], styles["Heading3"]))
        else:
            story.append(Paragraph(safe, styles["BodyText"]))
    doc.build(story)
    print("OK PDF via reportlab:", PDF_PATH, PDF_PATH.stat().st_size, "bytes")


def main():
    PDF_PATH.parent.mkdir(parents=True, exist_ok=True)
    handbook = build_handbook()
    ok, _ = try_pandoc("xelatex")
    if not ok:
        ok, _ = try_pandoc("pdflatex")
    if not ok:
        print("WARN Pandoc gagal; fallback reportlab")
        build_reportlab(handbook)
    if not PDF_PATH.exists() or PDF_PATH.stat().st_size <= 100_000:
        print("FAIL PDF tidak memenuhi ukuran minimum")
        raise SystemExit(1)
    print("OK PDF final:", PDF_PATH, PDF_PATH.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
