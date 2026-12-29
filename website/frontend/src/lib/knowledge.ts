import fs from "node:fs";
import path from "node:path";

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

let cachedChunks: RawChunk[] | null = null;
let cachedDf: Map<string, number> | null = null;
let cachedAvgdl = 100;

function tokenize(s: string): string[] {
  return (s.toLowerCase().match(/[a-z0-9_]+/g) || []).filter((w) => w.length > 1);
}

function loadIndex() {
  if (cachedChunks && cachedDf) return;
  const idxPath = path.join(process.cwd(), "content", "knowledge-index.json");
  if (!fs.existsSync(idxPath)) {
    cachedChunks = [];
    cachedDf = new Map();
    return;
  }
  const parsed = JSON.parse(fs.readFileSync(idxPath, "utf-8")) as { chunks: RawChunk[] };
  cachedChunks = parsed.chunks || [];
  cachedDf = new Map();
  let totalLen = 0;
  for (const ch of cachedChunks) {
    const toks = tokenize(`${ch.title} ${ch.text}`);
    totalLen += toks.length;
    const uniq = new Set(toks);
    for (const w of uniq) {
      cachedDf.set(w, (cachedDf.get(w) || 0) + 1);
    }
  }
  cachedAvgdl = totalLen / Math.max(cachedChunks.length, 1);
}

export function searchLocalKnowledge(query: string, topK = 6): KnowledgeHit[] {
  loadIndex();
  if (!cachedChunks || !cachedDf || cachedChunks.length === 0) return [];
  const qTerms = tokenize(query);
  if (qTerms.length === 0) return [];

  const N = cachedChunks.length;
  const k1 = 1.5;
  const b = 0.75;
  const scored: Array<{ score: number; ch: RawChunk }> = [];

  for (const ch of cachedChunks) {
    const toks = tokenize(`${ch.title} ${ch.text}`);
    const tf = new Map<string, number>();
    for (const w of toks) tf.set(w, (tf.get(w) || 0) + 1);
    let s = 0;
    for (const w of qTerms) {
      const f = tf.get(w) || 0;
      if (!f) continue;
      const df = cachedDf.get(w) || 1;
      const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
      s += (idf * (f * (k1 + 1))) / (f + k1 * (1 - b + (b * toks.length) / cachedAvgdl));
    }
    if (s > 0) scored.push({ score: s, ch });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK).map(({ score, ch }) => ({
    chunk_id: ch.id,
    title: ch.title,
    source_type: ch.type,
    url: ch.url,
    score: Math.round(score * 1000) / 1000,
    excerpt: ch.text.slice(0, 650),
  }));
}
