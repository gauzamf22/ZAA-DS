"""Build ZAA'DS Handbook (Markdown + Publication-Grade PDF) dengan sampul editorial, daftar isi klikable, syntax highlight, dan 15 diagram."""
from __future__ import annotations

import base64
import html
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
PDF_PATH = DOCS / "pdf" / "Belajar_Data_Science_1_Tahun.pdf"
RUNTIME_PDF_PATH = ROOT / "website" / "frontend" / "public" / "ds-runtime" / "docs" / "pdf" / "Belajar_Data_Science_1_Tahun.pdf"
HANDBOOK = DOCS / "handbook.md"
LOGO_SVG_PATH = ROOT / "website" / "frontend" / "public" / "logo-zaads.svg"

ASSET_CAPTIONS = [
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
    ("11-ara-timeline.png", "Timeline Lomba Data Science."),
    ("12-notebook-architecture.png", "Arsitektur notebook belajar."),
    ("13-cv-pipeline.png", "Pipeline computer vision 12 tahap dari enhancement sampai monitoring."),
    ("14-nlp-pipeline.png", "Pipeline NLP 11 tahap dari teks mentah sampai deployment."),
    ("15-llm-lifecycle.png", "Siklus hidup LLM 13 tahap termasuk RAG, agent, dan keamanan."),
]

CORE_FILES = [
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


def _extract_title(md_text: str, fallback: str) -> str:
    for ln in md_text.splitlines():
        s = ln.strip()
        if s.startswith("# "):
            return s[2:].strip()
    return fallback


def _strip_first_h1(md_text: str) -> str:
    lines = md_text.splitlines()
    for i, ln in enumerate(lines):
        if ln.strip().startswith("# "):
            return "\n".join(lines[:i] + lines[i + 1 :]).strip()
    return md_text.strip()


def _clean_brand(text: str) -> str:
    text = re.sub(r"\bARA\s+ITS\s+8\.0\b", "Lomba DS", text, flags=re.IGNORECASE)
    text = re.sub(r"\bARA\s+ITS\b", "Lomba DS", text, flags=re.IGNORECASE)
    text = re.sub(r"\bAlur\s+ARA\b", "Alur Lomba", text)
    return text


def collect_chapters() -> list[dict[str, str]]:
    chapters: list[dict[str, str]] = []
    chap_num = 0

    def push_md(section_label: str, path: Path) -> None:
        nonlocal chap_num
        if not path.exists():
            return
        raw = _clean_brand(path.read_text(encoding="utf-8"))
        chap_num += 1
        title = _extract_title(raw, path.stem.replace("-", " ").title())
        body = _strip_first_h1(raw)
        chapters.append(
            {
                "id": f"chap-{chap_num:02d}",
                "num": f"{chap_num:02d}",
                "section": section_label,
                "title": title,
                "md": body,
            }
        )

    push_md("Pendahuluan", DOCS / "README.md")
    for rel in CORE_FILES:
        push_md("Bagian I · Dokumen Inti", DOCS / rel)

    deep_dir = DOCS / "12-materi-tambahan"
    if (deep_dir / "00-index.md").exists():
        push_md("Bagian II · Deep Dive", deep_dir / "00-index.md")
    for path in sorted(deep_dir.glob("[0-9][0-9]-*.md")):
        if path.name == "00-index.md":
            continue
        push_md("Bagian II · Deep Dive", path)

    for path in sorted((ROOT / "kurikulum").glob("bulan-*.md")):
        push_md("Bagian III · Ringkasan Bulanan", path)

    return chapters


def write_combined_handbook_md(chapters: list[dict[str, str]]) -> str:
    parts = [
        "# ZAA'DS Handbook: Belajar Data Science, Machine Learning, dan AI (1 Tahun)\n\n",
        "Handbook resmi ZAA'DS (From Beginner to Advanced). Dibangun otomatis oleh `scripts/build_pdf.py`.\n\n",
        "## Galeri 15 Diagram Penjelas\n",
    ]
    for fn, cap in ASSET_CAPTIONS:
        parts.append(f"\n![{cap}](assets/{fn})\n")
    for ch in chapters:
        parts.append(f"\n\n# Bab {ch['num']}: {ch['title']}\n\n{ch['md']}\n")
    combined = "".join(parts)
    HANDBOOK.write_text(combined, encoding="utf-8")
    print("OK handbook.md:", HANDBOOK, len(combined), "karakter")
    return combined


def _img_data_uri(img_path: Path) -> str:
    if not img_path.exists():
        return ""
    mime = "image/svg+xml" if img_path.suffix.lower() == ".svg" else "image/png"
    b64 = base64.b64encode(img_path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{b64}"


def render_html_book(chapters: list[dict[str, str]]) -> str:
    import markdown
    from pygments.formatters import HtmlFormatter

    pyg_css = HtmlFormatter(style="monokai").get_style_defs(".codehilite")
    md_converter = markdown.Markdown(
        extensions=["fenced_code", "tables", "codehilite", "nl2br", "sane_lists"],
        extension_configs={
            "codehilite": {"guess_lang": False, "noclasses": False, "pygments_style": "monokai"}
        },
    )

    logo_uri = _img_data_uri(LOGO_SVG_PATH)

    # Bangun Daftar Isi berstruktur per bagian
    toc_groups: dict[str, list[dict[str, str]]] = {}
    for ch in chapters:
        toc_groups.setdefault(ch["section"], []).append(ch)

    toc_html_parts = []
    for sec, items in toc_groups.items():
        rows = "".join(
            f'<a class="toc-item" href="#{c["id"]}"><span class="toc-num">{c["num"]}</span>'
            f'<span class="toc-title">{html.escape(c["title"])}</span></a>'
            for c in items
        )
        toc_html_parts.append(f'<div class="toc-group"><div class="toc-group-title">{html.escape(sec)}</div>{rows}</div>')

    # Galeri 15 Diagram (2 diagram per halaman agar besar, jernih, dan tidak terpotong)
    diagram_cards = []
    for idx, (fn, cap) in enumerate(ASSET_CAPTIONS, 1):
        uri = _img_data_uri(DOCS / "assets" / fn)
        if not uri:
            continue
        diagram_cards.append(
            f'<figure class="diagram-card">'
            f'<div class="diagram-head"><span class="badge">DIAGRAM {idx:02d}</span><span>{html.escape(cap)}</span></div>'
            f'<div class="diagram-img-wrap"><img src="{uri}" alt="{html.escape(cap)}" /></div>'
            f"</figure>"
        )

    # Render semua bab Markdown -> HTML
    chapters_html = []
    for ch in chapters:
        md_converter.reset()
        body_html = md_converter.convert(ch["md"])
        # Ganti referensi gambar relatif assets/... menjadi inline data URI
        def _inline_rel_img(m: re.Match[str]) -> str:
            src = m.group(1)
            cand = (DOCS / src.lstrip("./")).resolve()
            if cand.exists() and cand.is_file():
                return f'src="{_img_data_uri(cand)}"'
            return m.group(0)

        body_html = re.sub(r'src="((?:\.\./)?assets/[^"]+)"', _inline_rel_img, body_html)

        chapters_html.append(
            f'<section id="{ch["id"]}" class="chapter">'
            f'<div class="chapter-header">'
            f'<div class="chapter-eyebrow">{html.escape(ch["section"])} · BAB {ch["num"]}</div>'
            f'<h1>{html.escape(ch["title"])}</h1>'
            f"</div>"
            f'<div class="chapter-body">{body_html}</div>'
            f"</section>"
        )

    return f"""<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8" />
<title>ZAA'DS Handbook: From Beginner to Advanced</title>
<style>
@page {{
  size: A4;
  margin: 19mm 17mm 19mm 17mm;
}}
@page cover {{
  size: A4;
  margin: 0;
}}
* {{
  box-sizing: border-box;
}}
body {{
  margin: 0;
  font-family: "Segoe UI", "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
  color: #18181b;
  font-size: 9.8pt;
  line-height: 1.62;
  background: #ffffff;
}}

/* === COVER PAGE FULL BLEED === */
.cover-page {{
  page: cover;
  page-break-after: always;
  width: 210mm;
  height: 297mm;
  background: linear-gradient(155deg, #0c1016 0%, #111922 52%, #152b22 100%);
  color: #f4f4f5;
  position: relative;
  overflow: hidden;
  padding: 26mm 22mm 22mm 26mm;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}}
.cover-spine {{
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 9mm;
  background: linear-gradient(180deg, #2f7d57 0%, #1d543a 60%, #123625 100%);
}}
.cover-glow {{
  position: absolute;
  right: -35mm;
  top: -35mm;
  width: 130mm;
  height: 130mm;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(47,125,87,0.34) 0%, rgba(47,125,87,0) 70%);
}}
.cover-top {{
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
}}
.cover-brand {{
  display: flex;
  align-items: center;
  gap: 10px;
}}
.cover-brand img {{
  width: 44px;
  height: 44px;
  border-radius: 10px;
}}
.cover-brand-text {{
  font-weight: 800;
  font-size: 16pt;
  letter-spacing: -0.02em;
}}
.cover-edition {{
  border: 1px solid rgba(122,211,164,0.45);
  background: rgba(47,125,87,0.22);
  color: #8be0b3;
  padding: 5px 12px;
  border-radius: 999px;
  font-family: "Consolas", monospace;
  font-size: 8.5pt;
  font-weight: 700;
  letter-spacing: 0.08em;
}}
.cover-main {{
  position: relative;
  z-index: 2;
  margin-top: 12mm;
}}
.cover-kicker {{
  font-family: "Consolas", monospace;
  color: #6fd19e;
  font-size: 10pt;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}}
.cover-title {{
  margin: 10px 0 0;
  font-size: 34pt;
  line-height: 1.12;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #ffffff;
}}
.cover-sub {{
  margin: 14px 0 0;
  font-size: 12.5pt;
  line-height: 1.55;
  color: #cbd5e1;
  max-width: 145mm;
}}
.cover-divider {{
  margin-top: 18px;
  width: 48mm;
  height: 3.5px;
  border-radius: 999px;
  background: #2f7d57;
}}
.cover-topics {{
  margin-top: 18px;
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  max-width: 150mm;
}}
.cover-pill {{
  font-family: "Consolas", monospace;
  font-size: 8.5pt;
  padding: 4px 10px;
  border-radius: 6px;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.12);
  color: #e2e8f0;
}}
.cover-bottom {{
  position: relative;
  z-index: 2;
}}
.cover-stats {{
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin-bottom: 18px;
}}
.cover-stat {{
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 10px;
  padding: 10px 12px;
}}
.cover-stat-v {{
  font-family: "Consolas", monospace;
  font-size: 16pt;
  font-weight: 800;
  color: #6fd19e;
}}
.cover-stat-l {{
  font-size: 8.5pt;
  color: #94a3b8;
  margin-top: 2px;
}}
.cover-meta {{
  border-top: 1px solid rgba(255,255,255,0.14);
  padding-top: 12px;
  display: flex;
  justify-content: space-between;
  font-family: "Consolas", monospace;
  font-size: 8.5pt;
  color: #94a3b8;
}}

/* === DAFTAR ISI === */
.toc-page {{
  page-break-after: always;
}}
.toc-heading {{
  font-size: 20pt;
  font-weight: 800;
  color: #0f172a;
  margin: 0 0 4px;
  letter-spacing: -0.02em;
}}
.toc-sub {{
  font-size: 9.5pt;
  color: #52525b;
  margin: 0 0 14px;
  padding-bottom: 10px;
  border-bottom: 2px solid #2f7d57;
}}
.toc-columns {{
  column-count: 2;
  column-gap: 18px;
}}
.toc-group {{
  break-inside: avoid;
  margin-bottom: 12px;
}}
.toc-group-title {{
  font-family: "Consolas", monospace;
  font-size: 8pt;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #2f7d57;
  margin-bottom: 5px;
}}
.toc-item {{
  display: flex;
  align-items: baseline;
  gap: 7px;
  padding: 3.5px 0;
  border-bottom: 1px dashed #e4e4e7;
  text-decoration: none;
  color: #18181b;
  font-size: 8.7pt;
}}
.toc-num {{
  font-family: "Consolas", monospace;
  font-weight: 700;
  color: #2f7d57;
  font-size: 8pt;
  flex-shrink: 0;
}}
.toc-title {{
  line-height: 1.35;
}}

/* === GALERI DIAGRAM === */
.diagrams-section {{
  page-break-after: always;
}}
.diagram-card {{
  margin: 0 0 14px;
  border: 1px solid #e4e4e7;
  border-radius: 10px;
  overflow: hidden;
  break-inside: avoid;
  background: #ffffff;
}}
.diagram-head {{
  background: #f4f7f5;
  border-bottom: 1px solid #e4e4e7;
  padding: 7px 12px;
  font-size: 9pt;
  font-weight: 700;
  color: #18181b;
  display: flex;
  align-items: center;
  gap: 8px;
}}
.badge {{
  background: #2f7d57;
  color: #ffffff;
  font-family: "Consolas", monospace;
  font-size: 7.5pt;
  padding: 2px 7px;
  border-radius: 4px;
}}
.diagram-img-wrap {{
  padding: 10px;
  text-align: center;
  background: #ffffff;
}}
.diagram-img-wrap img {{
  max-width: 100%;
  max-height: 98mm;
  object-fit: contain;
}}

/* === BAB KONTEN === */
.chapter {{
  page-break-before: always;
}}
.chapter-header {{
  border-bottom: 2px solid #2f7d57;
  padding-bottom: 8px;
  margin-bottom: 14px;
}}
.chapter-eyebrow {{
  font-family: "Consolas", monospace;
  font-size: 8pt;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #2f7d57;
}}
.chapter-header h1 {{
  margin: 4px 0 0;
  font-size: 17.5pt;
  line-height: 1.25;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: -0.02em;
}}
.chapter-body h2 {{
  font-size: 12.5pt;
  font-weight: 700;
  color: #14532d;
  margin: 16px 0 7px;
  padding-bottom: 3px;
  border-bottom: 1px solid #e4e4e7;
  break-after: avoid;
}}
.chapter-body h3 {{
  font-size: 10.8pt;
  font-weight: 700;
  color: #1e293b;
  margin: 12px 0 5px;
  break-after: avoid;
}}
.chapter-body p {{
  margin: 0 0 8px;
  text-align: left;
}}
.chapter-body ul, .chapter-body ol {{
  margin: 0 0 9px;
  padding-left: 18px;
}}
.chapter-body li {{
  margin-bottom: 3.5px;
}}
.chapter-body blockquote {{
  margin: 10px 0;
  padding: 9px 13px;
  border-left: 3.5px solid #2f7d57;
  background: #f2f8f5;
  border-radius: 0 8px 8px 0;
  color: #1f2937;
}}
.chapter-body code {{
  font-family: "Consolas", "Cascadia Code", monospace;
  font-size: 8.5pt;
  background: #f1f5f9;
  color: #0f5132;
  padding: 1px 4px;
  border-radius: 4px;
}}
.chapter-body pre, .codehilite {{
  background: #141923 !important;
  color: #e2e8f0 !important;
  border-radius: 8px;
  padding: 9px 11px;
  margin: 9px 0 11px;
  overflow-x: hidden;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: "Consolas", monospace;
  font-size: 8pt;
  line-height: 1.48;
  border: 1px solid #263140;
  break-inside: avoid;
}}
.chapter-body pre code, .codehilite code {{
  background: transparent !important;
  color: inherit !important;
  padding: 0;
  font-size: 8pt;
}}
.chapter-body table {{
  width: 100%;
  border-collapse: collapse;
  margin: 10px 0 13px;
  font-size: 8.4pt;
  break-inside: auto;
}}
.chapter-body thead {{
  display: table-header-group;
}}
.chapter-body tr {{
  break-inside: avoid;
}}
.chapter-body th {{
  background: #1f5c42;
  color: #ffffff;
  font-weight: 700;
  text-align: left;
  padding: 6px 8px;
  border: 1px solid #1f5c42;
}}
.chapter-body td {{
  padding: 5.5px 8px;
  border: 1px solid #e2e8f0;
  vertical-align: top;
}}
.chapter-body tbody tr:nth-child(even) td {{
  background: #f8faf9;
}}
.chapter-body img {{
  max-width: 100%;
  height: auto;
  border-radius: 6px;
  margin: 8px 0;
}}
{pyg_css}
</style>
</head>
<body>

<div class="cover-page">
  <div class="cover-spine"></div>
  <div class="cover-glow"></div>

  <div class="cover-top">
    <div class="cover-brand">
      {f'<img src="{logo_uri}" alt="ZAA DS" />' if logo_uri else ''}
      <span class="cover-brand-text">ZAA&apos;DS</span>
    </div>
    <span class="cover-edition">EDISI 2026 · OPEN SOURCE MIT</span>
  </div>

  <div class="cover-main">
    <div class="cover-kicker">Official Curriculum Handbook · From Beginner to Advanced</div>
    <h1 class="cover-title">Belajar Data Science,<br/>Machine Learning &amp; AI<br/>Lengkap 1 Tahun</h1>
    <p class="cover-sub">
      Panduan terpadu dari nol Python dan SQL sampai Tabular Grandmaster, Big Data DuckDB/Polars, Pengolahan Citra Digital (PCD), Computer Vision, Deep Learning PyTorch, LLM/RAG, dan MLOps Produksi.
    </p>
    <div class="cover-divider"></div>
    <div class="cover-topics">
      <span class="cover-pill">Python &amp; Pandas</span>
      <span class="cover-pill">SQLite &amp; DuckDB</span>
      <span class="cover-pill">XGBoost · LightGBM · CatBoost</span>
      <span class="cover-pill">Tabular Deep Learning</span>
      <span class="cover-pill">PCD &amp; Computer Vision</span>
      <span class="cover-pill">PyTorch · Transformer · RAG</span>
      <span class="cover-pill">FastAPI · Docker · MLOps</span>
    </div>
  </div>

  <div class="cover-bottom">
    <div class="cover-stats">
      <div class="cover-stat"><div class="cover-stat-v">57</div><div class="cover-stat-l">Minggu Kurikulum</div></div>
      <div class="cover-stat"><div class="cover-stat-v">38</div><div class="cover-stat-l">Notebook Praktik</div></div>
      <div class="cover-stat"><div class="cover-stat-v">15</div><div class="cover-stat-l">Bab Deep Dive</div></div>
      <div class="cover-stat"><div class="cover-stat-v">15</div><div class="cover-stat-l">Diagram Arsitektur</div></div>
    </div>
    <div class="cover-meta">
      <span>Web Workbench: https://zaa-ds.vercel.app</span>
      <span>GitHub: github.com/gauzamf22/ZAA-DS</span>
    </div>
  </div>
</div>

<div class="toc-page">
  <h1 class="toc-heading">Daftar Isi Handbook</h1>
  <p class="toc-sub">ZAA&apos;DS · From Beginner to Advanced · {len(chapters)} Bab Lengkap + Galeri 15 Diagram Konsep</p>
  <div class="toc-columns">
    {''.join(toc_html_parts)}
  </div>
</div>

<section id="galeri-diagram" class="diagrams-section">
  <div class="chapter-header">
    <div class="chapter-eyebrow">Visual Referensi · 15 Diagram Resolusi Tinggi</div>
    <h1>Galeri 15 Diagram Konsep &amp; Arsitektur</h1>
  </div>
  {''.join(diagram_cards)}
</section>

{''.join(chapters_html)}

</body>
</html>"""


def find_browser() -> str | None:
    candidates = [
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        shutil.which("chrome") or "",
        shutil.which("msedge") or "",
        shutil.which("chromium") or "",
    ]
    for c in candidates:
        if c and Path(c).exists():
            return c
    return None


def stamp_headers_and_optimize_pdf(raw_pdf: Path, final_pdf: Path) -> None:
    import pymupdf

    doc = pymupdf.open(str(raw_pdf))
    total = len(doc)
    doc.set_metadata(
        {
            "title": "ZAA'DS Handbook: Belajar Data Science, Machine Learning & AI Lengkap (1 Tahun)",
            "author": "ZAA'DS Open Source (Muhammad Gauza Faliha)",
            "subject": "Data Science, SQL, Big Data, Tabular ML, PCD, Computer Vision, Deep Learning, LLM & MLOps",
            "keywords": "ZAA'DS, Data Science, Python, SQL, Machine Learning, Deep Learning, MLOps",
        }
    )

    for idx in range(1, total):
        page = doc[idx]
        rect = page.rect
        # Garis & Running Header tipis di bagian atas (mulai halaman 2, melewati Cover)
        page.draw_line(
            pymupdf.Point(48, 34),
            pymupdf.Point(rect.width - 48, 34),
            color=(0.86, 0.88, 0.87),
            width=0.6,
        )
        page.insert_text(
            pymupdf.Point(48, 28),
            "ZAA'DS HANDBOOK  |  FROM BEGINNER TO ADVANCED",
            fontsize=7.2,
            fontname="helv",
            color=(0.18, 0.49, 0.34),
        )
        page.insert_text(
            pymupdf.Point(rect.width - 135, 28),
            "zaa-ds.vercel.app",
            fontsize=7.2,
            fontname="helv",
            color=(0.45, 0.48, 0.52),
        )
        # Running Footer dengan nomor halaman bersih
        page.draw_line(
            pymupdf.Point(48, rect.height - 34),
            pymupdf.Point(rect.width - 48, rect.height - 34),
            color=(0.86, 0.88, 0.87),
            width=0.6,
        )
        page.insert_text(
            pymupdf.Point(48, rect.height - 22),
            "Open Source MIT  |  github.com/gauzamf22/ZAA-DS",
            fontsize=7.2,
            fontname="helv",
            color=(0.45, 0.48, 0.52),
        )
        page.insert_text(
            pymupdf.Point(rect.width - 102, rect.height - 22),
            f"Halaman {idx + 1} / {total}",
            fontsize=7.6,
            fontname="helv",
            color=(0.18, 0.49, 0.34),
        )

    final_pdf.parent.mkdir(parents=True, exist_ok=True)
    doc.save(str(final_pdf), garbage=4, deflate=True, clean=True)
    doc.close()
    print(f"OK PDF editorial ZAA'DS: {final_pdf} ({total} halaman, {final_pdf.stat().st_size:,} bytes)")


def build_via_chrome(chapters: list[dict[str, str]]) -> bool:
    browser = find_browser()
    if not browser:
        print("WARN Chrome/Edge tidak ditemukan.")
        return False

    html_doc = render_html_book(chapters)
    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        html_file = tmp_dir / "zaads_handbook.html"
        raw_pdf = tmp_dir / "zaads_raw.pdf"
        html_file.write_text(html_doc, encoding="utf-8")

        cmd = [
            browser,
            "--headless=new",
            "--disable-gpu",
            "--no-sandbox",
            "--no-pdf-header-footer",
            f"--print-to-pdf={raw_pdf}",
            html_file.as_uri(),
        ]
        print("RUN Chrome PDF render...")
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=180)
        if proc.returncode != 0 or not raw_pdf.exists() or raw_pdf.stat().st_size < 100_000:
            print("FAIL Chrome:", (proc.stderr or proc.stdout or "")[-600:])
            return False

        stamp_headers_and_optimize_pdf(raw_pdf, PDF_PATH)
        return True


def main() -> None:
    PDF_PATH.parent.mkdir(parents=True, exist_ok=True)
    chapters = collect_chapters()
    write_combined_handbook_md(chapters)

    if not build_via_chrome(chapters):
        raise SystemExit("Gagal membangun PDF editorial via Chrome.")

    # Sinkronkan otomatis ke runtime frontend agar tautan Unduh PDF langsung terbaru
    if RUNTIME_PDF_PATH.parent.exists():
        shutil.copy2(PDF_PATH, RUNTIME_PDF_PATH)
        print("OK synced runtime PDF:", RUNTIME_PDF_PATH)


if __name__ == "__main__":
    main()
