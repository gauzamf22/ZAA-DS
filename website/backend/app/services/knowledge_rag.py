"""Indeks Hybrid Adaptive RAG (BM25 + Trigram Fuzzy RRF + Synonym Expansion + Windowing) untuk AI Tutor ZAA'DS."""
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

STOPWORDS = {
    "yang", "dan", "di", "ke", "dari", "ini", "itu", "apa", "apakah", "kenapa", "mengapa",
    "bagaimana", "gimana", "gmna", "cara", "bisa", "untuk", "buat", "dengan", "pada", "adalah",
    "ada", "atau", "juga", "sudah", "udah", "belum", "akan", "lagi", "saja", "aja", "dong",
    "sih", "nih", "tuh", "deh", "kok", "lah", "kan", "ya", "yah", "iya", "iyo", "nggak",
    "enggak", "gak", "ga", "tidak", "tak", "bukan", "saya", "aku", "kamu", "anda", "koe",
    "kita", "kami", "mereka", "dia", "nya", "kalau", "kalo", "misal", "misalnya", "jika",
    "bila", "saat", "ketika", "karena", "karna", "sehingga", "tapi", "tetapi", "namun",
    "jadi", "biar", "agar", "mau", "ingin", "pengen", "coba", "tolong", "bantu", "jelaskan",
    "jelasin", "kasih", "tahu", "tau", "halo", "hai", "hei", "yowis", "oke", "ok", "sip",
    "siap", "makasih", "terima", "mantap", "wkwk", "haha", "hmm", "hmmm", "oalah", "oh",
    "loh", "lho", "banget", "sekali", "lebih", "paling", "sangat", "seperti", "kayak",
    "kaya", "sama", "tentang", "soal", "mengenai", "dalam", "oleh", "sebagai", "tersebut",
    "semua", "setiap", "beberapa", "banyak", "sedikit", "lain", "beda", "bedanya", "perbedaan",
    "bikin", "buatkan", "contoh", "sederhana", "singkat", "lengkap",
    "the", "is", "are", "was", "were", "be", "been", "being", "have", "has", "had",
    "do", "does", "did", "will", "would", "shall", "should", "can", "could", "may", "might",
    "to", "of", "in", "for", "on", "with", "at", "by", "from", "as", "into", "about",
    "how", "what", "why", "when", "where", "who", "which", "this", "that", "these", "those",
    "it", "its", "my", "your", "our", "we", "you", "me", "hi", "hello", "hey", "thanks", "thank",
    "page", "dashboard", "kasus", "workspace", "halaman", "menu", "klik",
}

SMALLTALK_EXACT = {
    "halo", "hai", "hei", "hi", "hello", "hey", "p", "tes", "test", "testing", "ping",
    "yowis", "yo", "ya", "yah", "iya", "iyo", "oke", "ok", "okay", "okey", "sip", "siap",
    "mantap", "mantul", "keren", "bagus", "nice", "good", "cool", "great",
    "makasih", "terimakasih", "terima kasih", "thanks", "thank you", "thx", "ty", "suwun", "matur nuwun",
    "wkwk", "wkwkwk", "haha", "hahaha", "hehe", "hmm", "hmmm", "oh", "oalah", "oo", "ooo",
    "gas", "gass", "lanjut", "next", "paham", "ngerti", "mengerti", "jelas", "aman",
    "apa kabar", "pagi", "selamat pagi", "siang", "selamat siang", "sore", "selamat sore",
    "malam", "selamat malam", "siapa kamu", "kamu siapa", "bisa apa", "kamu bisa apa",
}

DOMAIN_SYNONYMS: dict[str, list[str]] = {
    "presisi": ["precision", "klasifikasi", "f1"],
    "recall": ["sensitivity", "klasifikasi", "f1"],
    "akurasi": ["accuracy", "klasifikasi", "imbalanced"],
    "bocor": ["leakage", "pipeline", "split"],
    "leakage": ["data_leakage", "pipeline", "cross_validation"],
    "overfit": ["overfitting", "regularisasi", "dropout", "cv"],
    "underfit": ["underfitting", "bias", "variance"],
    "cnn": ["conv2d", "pytorch", "convolution", "citra"],
    "gambar": ["citra", "opencv", "pcd", "cv2"],
    "citra": ["pcd", "opencv", "enhancement", "histogram"],
    "rag": ["bm25", "retrieval", "reranking", "embedding", "chunk"],
    "llm": ["transformer", "lora", "prompt", "attention"],
    "lora": ["peft", "fine_tuning", "qlora", "llm"],
    "gbdt": ["xgboost", "lightgbm", "catboost", "tabular"],
    "boosting": ["xgboost", "lightgbm", "catboost"],
    "sql": ["sqlite", "duckdb", "select", "join", "window"],
    "gabung": ["join", "merge", "concat"],
    "normalisasi": ["1nf", "2nf", "3nf", "bcnf", "scaling"],
    "klaster": ["clustering", "kmeans", "dbscan", "silhouette"],
    "clustering": ["kmeans", "dbscan", "unsupervised"],
    "regresi": ["regression", "rmse", "rmsle", "mae", "linear"],
    "klasifikasi": ["classification", "f1", "roc", "auc", "logloss"],
    "drift": ["psi", "mlops", "monitoring"],
    "gdgoc": ["academic_hacker", "centor", "strep", "triage"],
    "satria": ["bdc", "ewaste", "dinov3", "ica"],
}

TECH_HINT_RE = re.compile(
    r"\b(python|pandas|numpy|polars|duckdb|sql|sqlite|mysql|postgres|sklearn|scikit|xgboost|"
    r"lightgbm|catboost|optuna|shap|pytorch|torch|keras|tensorflow|cnn|rnn|lstm|transformer|"
    r"attention|bert|llm|rag|lora|qlora|bm25|faiss|embedding|opencv|cv2|pcd|citra|gambar|"
    r"histogram|sobel|canny|kmeans|dbscan|pca|tsne|umap|svm|knn|random forest|decision tree|"
    r"regresi|regression|klasifikasi|classification|clustering|klaster|overfit|overfitting|"
    r"underfit|underfitting|leakage|cross validation|kfold|f1|precision|presisi|recall|roc|"
    r"auc|rmse|rmsle|mae|mse|logloss|entropy|gini|gradient|backprop|dropout|batchnorm|"
    r"softmax|sigmoid|relu|adam|sgd|docker|fastapi|onnx|mlops|drift|psi|parquet|csv|json|"
    r"dataframe|groupby|join|window|cte|subquery|erd|bcnf|1nf|2nf|3nf|normalisasi|statistika|"
    r"probabilitas|bayes|anova|pvalue|hipotesis|korelasi|distribusi|gaussian|normal|matrix|"
    r"matriks|vektor|eigen|svd|error|traceback|exception|bug|kode|code|fungsi|function|loop|"
    r"list|dict|class|api|scrape|scraping|kaggle|gdgoc|omahti|satria|arkavidia|gemastik|"
    r"matplotlib|seaborn|plotly)\b",
    re.IGNORECASE,
)

CODE_INTENT_RE = re.compile(
    r"\b(cara bikin|cara buat|buatkan|tulis kode|contoh kode|kode python|query sql|script|"
    r"implementasi|coding|ngoding|snippet|syntax|sintaks|code|write a|how to code)\b",
    re.IGNORECASE,
)

DEBUG_INTENT_RE = re.compile(
    r"\b(error|traceback|exception|bug|gagal|kenapa error|perbaiki|fix|typeerror|valueerror|"
    r"keyerror|indexerror|syntaxerror|attributeerror|nameerror|importerror|modulenotfounderror|"
    r"nan|memoryerror)\b",
    re.IGNORECASE,
)

CONTEXT_REF_RE = re.compile(
    r"\b(kode ini|error ini|cell ini|sel ini|notebook ini|dataset ini|query ini|tabel ini|"
    r"halaman ini|di sini|di atas|baris ini|baris ke|traceback|perbaiki|fix error|"
    r"kenapa error|kenapa gagal)\b",
    re.IGNORECASE,
)

FOLLOWUP_REF_RE = re.compile(
    r"\b(contohnya|contoh kodenya|kodenya|rumusnya|maksudnya|jelasin lagi|lebih detail|"
    r"bedanya apa|terus gimana|lalu bagaimana|kalau di python|di sql gimana)\b",
    re.IGNORECASE,
)


def _make_trigrams(text: str) -> set[str]:
    clean = re.sub(r"[^a-z0-9]+", " ", text.lower()).strip()
    if len(clean) < 3:
        return set()
    return {clean[i : i + 3] for i in range(len(clean) - 2) if "  " not in clean[i : i + 3]}


def is_conversational_query(raw_query: str) -> bool:
    clean = re.sub(r"[^a-z0-9\s]", " ", raw_query.lower())
    clean = re.sub(r"\s+", " ", clean).strip()
    if not clean:
        return True
    if clean in SMALLTALK_EXACT:
        return True
    if TECH_HINT_RE.search(clean):
        return False
    words = clean.split()
    if len(words) <= 3:
        meaningful = [w for w in words if len(w) > 2 and w not in STOPWORDS]
        if not meaningful:
            return True
        if any(w in SMALLTALK_EXACT for w in words):
            return True
    return False


def classify_intent(raw_query: str, mode: str) -> str:
    if is_conversational_query(raw_query):
        return "chitchat"
    if mode == "debug" or DEBUG_INTENT_RE.search(raw_query):
        return "debug"
    if mode == "code" or CODE_INTENT_RE.search(raw_query):
        return "code_request"
    return "concept"


def should_blend_active_context(raw_query: str, mode: str) -> bool:
    if mode == "debug":
        return True
    return bool(CONTEXT_REF_RE.search(raw_query))


def build_effective_rag_query(
    messages: list[dict[str, str]],
    mode: str,
    active_context: dict[str, Any] | None = None,
) -> tuple[str, str]:
    user_turns = [m.get("content", "").strip() for m in messages if m.get("role") == "user" and m.get("content", "").strip()]
    last_user = user_turns[-1] if user_turns else ""
    prev_user = user_turns[-2] if len(user_turns) >= 2 else ""
    intent = classify_intent(last_user, mode)
    if intent == "chitchat":
        return "", intent

    parts = [last_user]
    if prev_user and (FOLLOWUP_REF_RE.search(last_user) or len(last_user.split()) <= 4):
        parts.append(prev_user[:180])
    if active_context and should_blend_active_context(last_user, mode):
        ctx_bits = [
            str(active_context[k])[:180]
            for k in ("cell_error", "cell_code", "sql_query", "notebook", "algorithm")
            if active_context.get(k)
        ]
        if ctx_bits:
            parts.append(" ".join(ctx_bits))
    return " ".join(parts), intent


def tokenize(text: str, drop_stopwords: bool = False) -> list[str]:
    toks = [w for w in TOKEN_RE.findall(text.lower()) if len(w) > 1]
    if drop_stopwords:
        return [w for w in toks if w not in STOPWORDS]
    return toks


def _expand_terms(terms: list[str]) -> tuple[list[str], list[str]]:
    primary = list(dict.fromkeys(terms))
    extra: list[str] = []
    for t in primary:
        for s in DOMAIN_SYNONYMS.get(t, []):
            if s not in primary and s not in extra:
                extra.append(s)
    return primary, extra[:8]


def _extract_best_window(text: str, terms: list[str], window_size: int = 540) -> str:
    clean = re.sub(r"\s+", " ", text).strip()
    if len(clean) <= window_size:
        return clean
    lower = clean.lower()
    best_pos = 0
    best_score = -1
    for start in range(0, len(clean), 90):
        sl = lower[start : start + window_size]
        sc = sum(1 for t in terms if t in sl)
        if sc > best_score:
            best_score = sc
            best_pos = start
    snippet = clean[best_pos : best_pos + window_size].strip()
    prefix = "..." if best_pos > 0 else ""
    suffix = "..." if best_pos + window_size < len(clean) else ""
    return f"{prefix}{snippet}{suffix}"


def _json_catalog_to_prose(data: Any) -> list[tuple[str, str]]:
    """Konversi JSON katalog terstruktur menjadi prosa rapi bebas sintaks JSON mentah."""
    entries: list[tuple[str, str]] = []
    items: list[Any] = []
    if isinstance(data, list):
        items = data
    elif isinstance(data, dict):
        for k in ("algorithms", "formulas", "guides", "phases", "tracks", "items", "modules"):
            if isinstance(data.get(k), list):
                items.extend(data[k])
        if not items:
            items = [data]

    for idx, item in enumerate(items):
        if not isinstance(item, dict):
            continue
        title = str(item.get("name") or item.get("title") or item.get("label") or f"Materi {idx + 1}").strip()
        parts: list[str] = [title]
        for field in ("category", "level", "summary", "definition", "analogy", "intuition", "when_to_use", "description", "formula_plain", "pitfalls"):
            val = item.get(field)
            if isinstance(val, str) and val.strip():
                parts.append(val.strip())
            elif isinstance(val, list):
                joined = "; ".join(str(x).strip() for x in val if isinstance(x, str) and x.strip())
                if joined:
                    parts.append(joined)
        prose = "\n".join(parts)
        if len(prose) >= 30:
            entries.append((title, prose))
    return entries


@dataclass
class KnowledgeChunk:
    chunk_id: str
    title: str
    source_type: str
    url: str
    text: str
    title_lower: str
    text_lower: str
    title_terms: set[str]
    tf: Counter[str]
    length: int
    trigrams: set[str]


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
        title_terms = set(tokenize(title, drop_stopwords=True))
        title_lower = title.lower()
        for part_idx, start in enumerate(range(0, len(clean), max_chars)):
            snippet = clean[start : start + max_chars]
            toks = tokenize(title + " " + snippet, drop_stopwords=False)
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
                    title_lower=title_lower,
                    text_lower=snippet.lower(),
                    title_terms=title_terms,
                    tf=tf,
                    length=len(toks),
                    trigrams=_make_trigrams(title + " " + snippet[:500]),
                )
            )
            for term in tf:
                self.df[term] += 1

    def build(self) -> None:
        if self._built:
            return
        self.chunks.clear()
        self.df.clear()

        readme = SOURCE_ROOT / "README.md"
        if readme.exists():
            self._add_text("readme", "README Utama", "docs", "/docs/README", readme.read_text(encoding="utf-8"))

        kur = SOURCE_ROOT / "kurikulum"
        if kur.exists():
            for md in sorted(kur.glob("bulan-*.md")):
                self._add_text(md.stem, f"Kurikulum {md.stem}", "kurikulum", "/kurikulum", md.read_text(encoding="utf-8"))
            for md in sorted(kur.glob("minggu-*/README.md")):
                slug = md.parent.name
                self._add_text(slug, f"Pertemuan {slug}", "kurikulum", f"/kurikulum/{slug}", md.read_text(encoding="utf-8"))

        docs_dir = SOURCE_ROOT / "docs"
        if docs_dir.exists():
            for md in sorted(docs_dir.rglob("*.md")):
                rel = md.relative_to(docs_dir).as_posix().replace(".md", "")
                if md.name == "handbook.md" or rel.startswith("github-wiki/"):
                    continue
                self._add_text(f"doc-{rel}", f"Dokumen {rel}", "docs", f"/docs/{rel}", md.read_text(encoding="utf-8"))

        sql_dir = SOURCE_ROOT / "sql"
        if sql_dir.exists():
            for f in sorted(sql_dir.glob("*")):
                if f.is_file():
                    self._add_text(f"sql-{f.name}", f"SQL {f.name}", "sql", "/sql", f.read_text(encoding="utf-8"))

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

        src_dir = SOURCE_ROOT / "src"
        if src_dir.exists():
            for py in sorted(src_dir.glob("*.py")):
                self._add_text(f"src-{py.name}", f"Helper src/{py.name}", "code", "/docs/02-struktur-proyek-dan-notebook", py.read_text(encoding="utf-8"))

        for fname, label, url in [
            ("algorithms-catalog.json", "Ensiklopedia Algoritma", "/algoritma"),
            ("mlops-guides.json", "Pusat MLOps dan Hugging Face", "/mlops"),
            ("bigdata-guides.json", "Pusat Big Data dan GPU", "/bigdata"),
            ("ai-ml-mastery.json", "AI dan ML Mastery", "/ai-ml-mastery"),
        ]:
            p = SHARED_DIR / fname
            if p.exists():
                try:
                    parsed = json.loads(p.read_text(encoding="utf-8"))
                    for idx, (item_title, prose) in enumerate(_json_catalog_to_prose(parsed)):
                        self._add_text(f"{fname}-{idx}", f"{label}: {item_title}", "guide", url, prose, max_chars=1400)
                except Exception:
                    pass

        self.avgdl = sum(c.length for c in self.chunks) / max(len(self.chunks), 1)
        self._built = True

    def search(self, query: str, top_k: int = 6, strict_rag: bool = False, intent: str = "concept") -> list[dict[str, Any]]:
        if not self._built:
            self.build()
        if strict_rag and (intent == "chitchat" or not query.strip()):
            return []

        raw_terms = tokenize(query, drop_stopwords=True)
        if not raw_terms:
            return []
        primary, expanded = _expand_terms(raw_terms)
        all_terms = primary + expanded
        clean_phrase = " ".join(primary)
        q_trigrams = _make_trigrams(clean_phrase)

        n_docs = len(self.chunks)
        k1, b = 1.5, 0.75
        min_primary = (2 if len(primary) >= 3 else 1) if strict_rag else 1
        min_bm25 = (4.8 if len(primary) >= 2 else 3.8) if strict_rag else 0.1

        bm25_list: list[tuple[int, float]] = []
        fuzzy_list: list[tuple[int, float]] = []

        for idx, c in enumerate(self.chunks):
            bm25 = 0.0
            primary_hits = 0
            for w in primary:
                f = c.tf.get(w, 0)
                if f == 0:
                    continue
                primary_hits += 1
                df = self.df.get(w, 0)
                idf = math.log(1.0 + (n_docs - df + 0.5) / (df + 0.5))
                ts = idf * (f * (k1 + 1.0)) / (f + k1 * (1.0 - b + b * c.length / self.avgdl))
                if w in c.title_terms:
                    ts *= 2.5
                bm25 += ts
            for w in expanded:
                f = c.tf.get(w, 0)
                if f == 0:
                    continue
                df = self.df.get(w, 0)
                idf = math.log(1.0 + (n_docs - df + 0.5) / (df + 0.5))
                bm25 += 0.35 * idf * (f * (k1 + 1.0)) / (f + k1 * (1.0 - b + b * c.length / self.avgdl))

            if primary_hits < min_primary:
                continue
            if len(clean_phrase) >= 5 and (clean_phrase in c.title_lower or clean_phrase in c.text_lower):
                bm25 += 2.8
            if bm25 < min_bm25:
                continue

            if intent == "code_request" and c.source_type in ("notebook", "sql", "code"):
                bm25 *= 1.18
            elif intent == "concept" and c.source_type in ("docs", "kurikulum", "guide"):
                bm25 *= 1.12

            bm25_list.append((idx, bm25))
            if q_trigrams:
                inter = len(q_trigrams & c.trigrams)
                if inter > 0:
                    fuzzy_list.append((idx, inter / len(q_trigrams)))

        if not bm25_list:
            return []

        bm25_list.sort(key=lambda x: x[1], reverse=True)
        fuzzy_list.sort(key=lambda x: x[1], reverse=True)

        bm25_scores: dict[int, float] = {}
        rrf: dict[int, float] = {}
        rrf_k = 40.0
        for rank, (idx, sc) in enumerate(bm25_list[:30], start=1):
            bm25_scores[idx] = sc
            rrf[idx] = rrf.get(idx, 0.0) + 1.0 / (rrf_k + rank)
        for rank, (idx, _) in enumerate(fuzzy_list[:30], start=1):
            if idx in bm25_scores:
                rrf[idx] = rrf.get(idx, 0.0) + 0.55 / (rrf_k + rank)

        fused = sorted(rrf.items(), key=lambda x: x[1], reverse=True)
        picked: list[dict[str, Any]] = []
        seen_urls: set[str] = set()
        for idx, _ in fused:
            c = self.chunks[idx]
            if strict_rag and c.url in seen_urls:
                continue
            seen_urls.add(c.url)
            picked.append(
                {
                    "chunk_id": c.chunk_id,
                    "title": c.title,
                    "source_type": c.source_type,
                    "url": c.url,
                    "score": round(bm25_scores[idx], 3),
                    "excerpt": _extract_best_window(c.text, all_terms, 540),
                }
            )
            if len(picked) >= top_k:
                break
        return picked


knowledge_index = LocalKnowledgeIndex()
