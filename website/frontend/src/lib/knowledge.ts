import fs from "node:fs";
import path from "node:path";

export type QueryIntent = "chitchat" | "code_request" | "debug" | "concept";

export interface KnowledgeHit {
  chunk_id: string;
  title: string;
  source_type: string;
  url: string;
  score: number;
  excerpt: string;
}

interface RawChunk {
  id: string;
  title: string;
  type: string;
  url: string;
  text: string;
}

interface IndexedChunk {
  raw: RawChunk;
  titleLower: string;
  textLower: string;
  titleTerms: Set<string>;
  tf: Map<string, number>;
  length: number;
  trigrams: Set<string>;
}

const STOPWORDS = new Set([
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
  "bikin", "buatkan", "contoh", "sederhana", "singkat", "lengkap", "dong",
  "the", "is", "are", "was", "were", "be", "been", "being", "have", "has", "had",
  "do", "does", "did", "will", "would", "shall", "should", "can", "could", "may", "might",
  "to", "of", "in", "for", "on", "with", "at", "by", "from", "as", "into", "about",
  "how", "what", "why", "when", "where", "who", "which", "this", "that", "these", "those",
  "it", "its", "my", "your", "our", "we", "you", "me", "hi", "hello", "hey", "thanks", "thank",
  "page", "dashboard", "kasus", "workspace", "halaman", "menu", "klik",
]);

const SMALLTALK_EXACT = new Set([
  "halo", "hai", "hei", "hi", "hello", "hey", "p", "tes", "test", "testing", "ping",
  "yowis", "yo", "ya", "yah", "iya", "iyo", "oke", "ok", "okay", "okey", "sip", "siap",
  "mantap", "mantul", "keren", "bagus", "nice", "good", "cool", "great",
  "makasih", "terimakasih", "terima kasih", "thanks", "thank you", "thx", "ty", "suwun", "matur nuwun",
  "wkwk", "wkwkwk", "haha", "hahaha", "hehe", "hmm", "hmmm", "oh", "oalah", "oo", "ooo",
  "gas", "gass", "lanjut", "next", "paham", "ngerti", "mengerti", "jelas", "aman",
  "apa kabar", "pagi", "selamat pagi", "siang", "selamat siang", "sore", "selamat sore",
  "malam", "selamat malam", "siapa kamu", "kamu siapa", "bisa apa", "kamu bisa apa",
]);

const DOMAIN_SYNONYMS: Record<string, string[]> = {
  presisi: ["precision", "klasifikasi", "f1"],
  recall: ["sensitivity", "klasifikasi", "f1"],
  akurasi: ["accuracy", "klasifikasi", "imbalanced"],
  bocor: ["leakage", "pipeline", "split"],
  leakage: ["data_leakage", "pipeline", "cross_validation"],
  overfit: ["overfitting", "regularisasi", "dropout", "cv"],
  underfit: ["underfitting", "bias", "variance"],
  cnn: ["conv2d", "pytorch", "convolution", "citra"],
  gambar: ["citra", "opencv", "pcd", "cv2"],
  citra: ["pcd", "opencv", "enhancement", "histogram"],
  rag: ["bm25", "retrieval", "reranking", "embedding", "chunk"],
  llm: ["transformer", "lora", "prompt", "attention"],
  lora: ["peft", "fine_tuning", "qlora", "llm"],
  gbdt: ["xgboost", "lightgbm", "catboost", "tabular"],
  boosting: ["xgboost", "lightgbm", "catboost"],
  sql: ["sqlite", "duckdb", "select", "join", "window"],
  gabung: ["join", "merge", "concat"],
  normalisasi: ["1nf", "2nf", "3nf", "bcnf", "scaling"],
  klaster: ["clustering", "kmeans", "dbscan", "silhouette"],
  clustering: ["kmeans", "dbscan", "unsupervised"],
  regresi: ["regression", "rmse", "rmsle", "mae", "linear"],
  klasifikasi: ["classification", "f1", "roc", "auc", "logloss"],
  drift: ["psi", "mlops", "monitoring"],
  gdgoc: ["academic_hacker", "centor", "strep", "triage"],
  satria: ["bdc", "ewaste", "dinov3", "ica"],
};

const TECH_HINT_RE =
  /\b(python|pandas|numpy|polars|duckdb|sql|sqlite|mysql|postgres|sklearn|scikit|xgboost|lightgbm|catboost|optuna|shap|pytorch|torch|keras|tensorflow|cnn|rnn|lstm|transformer|attention|bert|llm|rag|lora|qlora|bm25|faiss|embedding|opencv|cv2|pcd|citra|gambar|histogram|sobel|canny|kmeans|dbscan|pca|tsne|umap|svm|knn|random forest|decision tree|regresi|regression|klasifikasi|classification|clustering|klaster|overfit|overfitting|underfit|underfitting|leakage|cross validation|kfold|f1|precision|presisi|recall|roc|auc|rmse|rmsle|mae|mse|logloss|entropy|gini|gradient|backprop|dropout|batchnorm|softmax|sigmoid|relu|adam|sgd|docker|fastapi|onnx|mlops|drift|psi|parquet|csv|json|dataframe|groupby|join|window|cte|subquery|erd|bcnf|1nf|2nf|3nf|normalisasi|statistika|probabilitas|bayes|anova|pvalue|hipotesis|korelasi|distribusi|gaussian|normal|matrix|matriks|vektor|eigen|svd|error|traceback|exception|bug|kode|code|fungsi|function|loop|list|dict|class|api|scrape|scraping|kaggle|gdgoc|omahti|satria|arkavidia|gemastik|matplotlib|seaborn|plotly)\b/i;

const CODE_INTENT_RE =
  /\b(cara bikin|cara buat|buatkan|tulis kode|contoh kode|kode python|query sql|script|implementasi|coding|ngoding|snippet|syntax|sintaks|code|write a|how to code)\b/i;

const DEBUG_INTENT_RE =
  /\b(error|traceback|exception|bug|gagal|kenapa error|perbaiki|fix|typeerror|valueerror|keyerror|indexerror|syntaxerror|attributeerror|nameerror|importerror|modulenotfounderror|nan|memoryerror)\b/i;

const CONTEXT_REF_RE =
  /\b(kode ini|error ini|cell ini|sel ini|notebook ini|dataset ini|query ini|tabel ini|halaman ini|di sini|di atas|baris ini|baris ke|traceback|perbaiki|fix error|kenapa error|kenapa gagal)\b/i;

const FOLLOWUP_REF_RE =
  /\b(contohnya|contoh kodenya|kodenya|rumusnya|maksudnya|jelasin lagi|lebih detail|bedanya apa|terus gimana|lalu bagaimana|kalau di python|di sql gimana)\b/i;

let cachedDocs: IndexedChunk[] | null = null;
let cachedDf: Map<string, number> | null = null;
let cachedAvgdl = 100;

function makeTrigrams(text: string): Set<string> {
  const clean = text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const out = new Set<string>();
  if (clean.length < 3) return out;
  for (let i = 0; i <= clean.length - 3; i++) {
    const tri = clean.slice(i, i + 3);
    if (!tri.includes("  ")) out.add(tri);
  }
  return out;
}

export function isConversationalQuery(rawQuery: string): boolean {
  const clean = rawQuery
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return true;
  if (SMALLTALK_EXACT.has(clean)) return true;
  if (TECH_HINT_RE.test(clean)) return false;

  const words = clean.split(" ").filter(Boolean);
  if (words.length <= 3) {
    const meaningful = words.filter((w) => w.length > 2 && !STOPWORDS.has(w));
    if (meaningful.length === 0) return true;
    if (words.some((w) => SMALLTALK_EXACT.has(w))) return true;
  }
  return false;
}

export function classifyIntent(rawQuery: string, mode: string): QueryIntent {
  if (isConversationalQuery(rawQuery)) return "chitchat";
  if (mode === "debug" || DEBUG_INTENT_RE.test(rawQuery)) return "debug";
  if (mode === "code" || CODE_INTENT_RE.test(rawQuery)) return "code_request";
  return "concept";
}

export function shouldBlendActiveContext(rawQuery: string, mode: string): boolean {
  if (mode === "debug") return true;
  return CONTEXT_REF_RE.test(rawQuery);
}

export function buildEffectiveRagQuery(
  messages: Array<{ role: string; content: string }>,
  mode: string,
  activeContext?: Record<string, unknown>
): { query: string; intent: QueryIntent } {
  const userTurns = messages.filter((m) => m.role === "user").map((m) => m.content.trim()).filter(Boolean);
  const lastUser = userTurns[userTurns.length - 1] || "";
  const prevUser = userTurns.length >= 2 ? userTurns[userTurns.length - 2] : "";
  const intent = classifyIntent(lastUser, mode);
  if (intent === "chitchat") return { query: "", intent };

  const parts = [lastUser];
  // Resolusi multi turn: jika pesan terakhir adalah lanjutan singkat ("contoh kodenya?", "rumusnya?")
  if (prevUser && (FOLLOWUP_REF_RE.test(lastUser) || lastUser.split(/\s+/).length <= 4)) {
    parts.push(prevUser.slice(0, 180));
  }
  // Hanya campurkan konteks kode/error layar bila pengguna memang menanyakan halaman/kode/error yang terbuka
  if (activeContext && shouldBlendActiveContext(lastUser, mode)) {
    const ctxBits = [
      activeContext.cell_error,
      activeContext.cell_code,
      activeContext.sql_query,
      activeContext.notebook,
      activeContext.algorithm,
    ]
      .filter(Boolean)
      .map((v) => String(v).slice(0, 180));
    if (ctxBits.length > 0) parts.push(ctxBits.join(" "));
  }
  return { query: parts.join(" "), intent };
}

function tokenize(s: string, dropStopwords = false): string[] {
  const raw = (s.toLowerCase().match(/[a-z0-9_]+/g) || []).filter((w) => w.length > 1);
  if (!dropStopwords) return raw;
  return raw.filter((w) => !STOPWORDS.has(w));
}

function expandTerms(terms: string[]): { primary: string[]; expanded: string[] } {
  const primary = Array.from(new Set(terms));
  const extra: string[] = [];
  for (const t of primary) {
    const syns = DOMAIN_SYNONYMS[t];
    if (syns) {
      for (const s of syns) {
        if (!primary.includes(s) && !extra.includes(s)) extra.push(s);
      }
    }
  }
  return { primary, expanded: extra.slice(0, 8) };
}

function extractBestWindow(text: string, terms: string[], windowSize = 540): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= windowSize) return clean;
  const lower = clean.toLowerCase();
  let bestPos = 0;
  let bestScore = -1;
  const step = 90;
  for (let start = 0; start < clean.length; start += step) {
    const slice = lower.slice(start, start + windowSize);
    let sc = 0;
    for (const t of terms) {
      if (slice.includes(t)) sc += 1;
    }
    if (sc > bestScore) {
      bestScore = sc;
      bestPos = start;
    }
  }
  const snippet = clean.slice(bestPos, bestPos + windowSize).trim();
  return (bestPos > 0 ? "..." : "") + snippet + (bestPos + windowSize < clean.length ? "..." : "");
}

function loadIndex() {
  if (cachedDocs && cachedDf) return;
  const idxPath = path.join(process.cwd(), "content", "knowledge-index.json");
  if (!fs.existsSync(idxPath)) {
    cachedDocs = [];
    cachedDf = new Map();
    return;
  }
  const parsed = JSON.parse(fs.readFileSync(idxPath, "utf-8")) as { chunks: RawChunk[] };
  cachedDocs = [];
  cachedDf = new Map();
  let totalLen = 0;
  for (const ch of parsed.chunks || []) {
    const toks = tokenize(`${ch.title} ${ch.text}`, false);
    const tf = new Map<string, number>();
    for (const w of toks) tf.set(w, (tf.get(w) || 0) + 1);
    totalLen += toks.length;
    for (const w of tf.keys()) {
      cachedDf.set(w, (cachedDf.get(w) || 0) + 1);
    }
    cachedDocs.push({
      raw: ch,
      titleLower: ch.title.toLowerCase(),
      textLower: ch.text.toLowerCase(),
      titleTerms: new Set(tokenize(ch.title, true)),
      tf,
      length: toks.length,
      trigrams: makeTrigrams(`${ch.title} ${ch.text.slice(0, 500)}`),
    });
  }
  cachedAvgdl = totalLen / Math.max(cachedDocs.length, 1);
}

export function searchLocalKnowledge(
  query: string,
  topK = 6,
  strictRag = false,
  intent: QueryIntent = "concept"
): KnowledgeHit[] {
  loadIndex();
  if (!cachedDocs || !cachedDf || cachedDocs.length === 0) return [];
  if (strictRag && (intent === "chitchat" || !query.trim())) return [];

  const rawTerms = tokenize(query, true);
  if (rawTerms.length === 0) return [];
  const { primary, expanded } = expandTerms(rawTerms);
  const allTerms = [...primary, ...expanded];
  const cleanPhrase = primary.join(" ");
  const qTrigrams = makeTrigrams(cleanPhrase);

  const N = cachedDocs.length;
  const k1 = 1.5;
  const b = 0.75;
  const minPrimaryMatch = strictRag ? (primary.length >= 3 ? 2 : 1) : 1;
  const minBm25 = strictRag ? (primary.length >= 2 ? 4.8 : 3.8) : 0.1;

  const bm25List: Array<{ idx: number; score: number }> = [];
  const fuzzyList: Array<{ idx: number; score: number }> = [];

  for (let i = 0; i < cachedDocs.length; i++) {
    const doc = cachedDocs[i];
    if (strictRag && doc.raw.id.includes("github-wiki/")) continue;

    let bm25 = 0;
    let primaryHits = 0;
    for (const w of primary) {
      const f = doc.tf.get(w) || 0;
      if (!f) continue;
      primaryHits += 1;
      const df = cachedDf.get(w) || 1;
      const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
      let ts = (idf * (f * (k1 + 1))) / (f + k1 * (1 - b + (b * doc.length) / cachedAvgdl));
      if (doc.titleTerms.has(w)) ts *= 2.5;
      bm25 += ts;
    }
    for (const w of expanded) {
      const f = doc.tf.get(w) || 0;
      if (!f) continue;
      const df = cachedDf.get(w) || 1;
      const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
      bm25 += 0.35 * ((idf * (f * (k1 + 1))) / (f + k1 * (1 - b + (b * doc.length) / cachedAvgdl)));
    }

    if (primaryHits < minPrimaryMatch) continue;
    if (cleanPhrase.length >= 5 && (doc.titleLower.includes(cleanPhrase) || doc.textLower.includes(cleanPhrase))) {
      bm25 += 2.8;
    }
    if (bm25 < minBm25) continue;

    // Intent-aware source type boost
    if (intent === "code_request" && (doc.raw.type === "notebook" || doc.raw.type === "sql" || doc.raw.type === "code")) {
      bm25 *= 1.18;
    } else if (intent === "concept" && (doc.raw.type === "docs" || doc.raw.type === "kurikulum" || doc.raw.type === "guide")) {
      bm25 *= 1.12;
    }

    bm25List.push({ idx: i, score: bm25 });

    // Character trigram fuzzy overlap for typo/morphology resilience
    if (qTrigrams.size > 0) {
      let inter = 0;
      for (const tg of qTrigrams) {
        if (doc.trigrams.has(tg)) inter += 1;
      }
      if (inter > 0) {
        fuzzyList.push({ idx: i, score: inter / qTrigrams.size });
      }
    }
  }

  if (bm25List.length === 0) return [];

  bm25List.sort((a, b) => b.score - a.score);
  fuzzyList.sort((a, b) => b.score - a.score);

  const bm25ScoreMap = new Map<number, number>();
  const rrfScores = new Map<number, number>();
  const RRF_K = 40;

  bm25List.slice(0, 30).forEach((item, rank) => {
    bm25ScoreMap.set(item.idx, item.score);
    rrfScores.set(item.idx, (rrfScores.get(item.idx) || 0) + 1 / (RRF_K + rank + 1));
  });
  fuzzyList.slice(0, 30).forEach((item, rank) => {
    if (bm25ScoreMap.has(item.idx)) {
      rrfScores.set(item.idx, (rrfScores.get(item.idx) || 0) + 0.55 / (RRF_K + rank + 1));
    }
  });

  const fused = Array.from(rrfScores.entries()).sort((a, b) => b[1] - a[1]);

  // Diversity deduplication: maksimal 1 chunk per URL unik agar konteks tidak repetitif
  const picked: KnowledgeHit[] = [];
  const seenUrls = new Set<string>();
  for (const [docIdx] of fused) {
    const doc = cachedDocs[docIdx];
    if (strictRag && seenUrls.has(doc.raw.url)) continue;
    seenUrls.add(doc.raw.url);
    const rawScore = bm25ScoreMap.get(docIdx) || 0;
    picked.push({
      chunk_id: doc.raw.id,
      title: doc.raw.title,
      source_type: doc.raw.type,
      url: doc.raw.url,
      score: Math.round(rawScore * 1000) / 1000,
      excerpt: extractBestWindow(doc.raw.text, allTerms, 540),
    });
    if (picked.length >= topK) break;
  }

  return picked;
}
