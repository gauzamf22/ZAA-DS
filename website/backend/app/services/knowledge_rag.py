"""Indeks BM25 lokal penuh atas 100 persen materi belajar-data-science untuk RAG AI Tutor."""
from __future__ import annotations

import json
import math
import re
from collections import Counter
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from app.config import SHARED_DIR, SOURCE_ROOT

TOKEN_RE = re.compile(r"[a-z0-9_]+")


def tokenize(text: str) -> list[str]:
    return TOKEN_RE.findall(text.lower())


@dataclass
class KnowledgeChunk:
    chunk_id: str
    title: str
    source_type: str
    url: str
    text: str
    tf: Counter[str]
    length: int


class LocalKnowledgeIndex:
    def __init__(self) -> None:
        self.chunks: list[KnowledgeChunk] = []
        self.df: Counter[str] = Counter()
        self.avgdl: float = 1.0
        self._built = False

    def _add_text(self, chunk_id: str, title: str, source_type: str, url: str, text: str, max_chars: int = 1200) -> None:
        clean = re.sub(r"\n{3,}", "\n\n", text).strip()
        if not clean:
            return
        for part_idx, start in enumerate(range(0, len(clean), max_chars)):
            snippet = clean[start : start + max_chars]
            toks = tokenize(title + " " + snippet)
            if len(toks) < 5:
                continue
            tf = Counter(toks)
            self.chunks.append(
                KnowledgeChunk(
                    chunk_id=f"{chunk_id}#{part_idx}",
                    title=title,
                    source_type=source_type,
                    url=url,
                    text=snippet,
                    tf=tf,
                    length=len(toks),
                )
            )
            for term in tf:
                self.df[term] += 1

    def build(self) -> None:
        if self._built:
            return
        self.chunks.clear()
        self.df.clear()

        # 1. README utama
        readme = SOURCE_ROOT / "README.md"
        if readme.exists():
            self._add_text("readme", "README Utama", "docs", "/docs/README", readme.read_text(encoding="utf-8"))

        # 2. Kurikulum 57 minggu & 15 bulan
        kur = SOURCE_ROOT / "kurikulum"
        if kur.exists():
            for md in sorted(kur.glob("bulan-*.md")):
                self._add_text(md.stem, f"Kurikulum {md.stem}", "kurikulum", "/kurikulum", md.read_text(encoding="utf-8"))
            for md in sorted(kur.glob("minggu-*/README.md")):
                slug = md.parent.name
                self._add_text(slug, f"Pertemuan {slug}", "kurikulum", f"/kurikulum/{slug}", md.read_text(encoding="utf-8"))

        # 3. Docs inti & 15 deep dive
        docs_dir = SOURCE_ROOT / "docs"
        if docs_dir.exists():
            for md in sorted(docs_dir.rglob("*.md")):
                if md.name == "handbook.md":
                    continue
                rel = md.relative_to(docs_dir).as_posix().replace(".md", "")
                self._add_text(f"doc-{rel}", f"Dokumen {rel}", "docs", f"/docs/{rel}", md.read_text(encoding="utf-8"))

        # 4. SQL schema & queries
        sql_dir = SOURCE_ROOT / "sql"
        if sql_dir.exists():
            for f in sorted(sql_dir.glob("*")):
                if f.is_file():
                    self._add_text(f"sql-{f.name}", f"SQL {f.name}", "sql", "/sql", f.read_text(encoding="utf-8"))

        # 5. Seluruh 28 notebook asli + 7 notebook advanced
        for nb_root, prefix in [(SOURCE_ROOT / "notebooks", "notebooks"), (SHARED_DIR / "advanced-notebooks", "advanced")]:
            if not nb_root.exists():
                continue
            for nb_path in sorted(nb_root.rglob("*.ipynb")):
                rel = nb_path.relative_to(nb_root).as_posix()
                try:
                    nb = json.loads(nb_path.read_text(encoding="utf-8"))
                except Exception:
                    continue
                combined = []
                for c in nb.get("cells", []):
                    src = "".join(c.get("source", []))
                    if src.strip():
                        combined.append(src)
                slug = f"{prefix}/{rel}".replace(".ipynb", "")
                self._add_text(f"nb-{slug}", f"Notebook {rel}", "notebook", f"/notebook/{slug}", "\n\n".join(combined), max_chars=1500)

        # 6. Modul src/
        src_dir = SOURCE_ROOT / "src"
        if src_dir.exists():
            for py in sorted(src_dir.glob("*.py")):
                self._add_text(f"src-{py.name}", f"Helper src/{py.name}", "code", "/docs/02-struktur-proyek-dan-notebook", py.read_text(encoding="utf-8"))

        # 7. Katalog Algoritma, MLOps, Big Data, dan AI/ML Mastery
        for fname, label, url in [
            ("algorithms-catalog.json", "Ensiklopedia Algoritma", "/algoritma"),
            ("mlops-guides.json", "Pusat MLOps dan Hugging Face", "/mlops"),
            ("bigdata-guides.json", "Pusat Big Data dan GPU", "/bigdata"),
            ("ai-ml-mastery.json", "AI dan ML Full Maxing", "/ai-ml-mastery"),
        ]:
            p = SHARED_DIR / fname
            if p.exists():
                self._add_text(fname, label, "guide", url, p.read_text(encoding="utf-8"), max_chars=1500)

        self.avgdl = sum(c.length for c in self.chunks) / max(len(self.chunks), 1)
        self._built = True

    def search(self, query: str, top_k: int = 6) -> list[dict[str, Any]]:
        if not self._built:
            self.build()
        q_terms = tokenize(query)
        if not q_terms:
            return []
        n_docs = len(self.chunks)
        k1, b = 1.5, 0.75
        scored = []
        for c in self.chunks:
            score = 0.0
            for w in q_terms:
                f = c.tf.get(w, 0)
                if f == 0:
                    continue
                df = self.df.get(w, 0)
                idf = math.log(1.0 + (n_docs - df + 0.5) / (df + 0.5))
                score += idf * (f * (k1 + 1.0)) / (f + k1 * (1.0 - b + b * c.length / self.avgdl))
            if score > 0:
                scored.append((score, c))
        scored.sort(key=lambda x: x[0], reverse=True)
        return [
            {
                "chunk_id": c.chunk_id,
                "title": c.title,
                "source_type": c.source_type,
                "url": c.url,
                "score": round(s, 3),
                "excerpt": c.text[:700],
            }
            for s, c in scored[:top_k]
        ]


knowledge_index = LocalKnowledgeIndex()
