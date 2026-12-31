import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const SERVER_CACHE = new Map<string, string>();
const MAX_CACHE = 4000;

const PROTECTED_TERMS = [
  "ZAA'DS",
  "ZAA DS",
  "Submission Gauza",
  "GDGoC UGM",
  "OmahTI",
  "Satria Data",
  "Arkavidia",
  "GEMASTIK",
  "JOINTS",
  "Big Scale 1.5M",
  "Larp It Till You Learn It",
  "Pyodide",
  "DuckDB",
  "SQLite",
  "Polars",
  "Parquet",
  "ZSTD",
  "LightGBM",
  "XGBoost",
  "CatBoost",
  "Scikit Learn",
  "PyTorch",
  "Optuna",
  "TreeSHAP",
  "KaTeX",
  "Mermaid",
  "FastAPI",
  "Railway",
  "Vercel",
  "PostgreSQL",
  "Cloudflare",
];

function maskProtected(text: string): { masked: string; tokens: Array<[string, string]> } {
  let masked = text;
  const tokens: Array<[string, string]> = [];
  PROTECTED_TERMS.forEach((term, idx) => {
    if (masked.includes(term)) {
      const placeholder = `ZXQ${idx}QXZ`;
      masked = masked.split(term).join(placeholder);
      tokens.push([placeholder, term]);
    }
  });
  return { masked, tokens };
}

function unmaskProtected(text: string, tokens: Array<[string, string]>): string {
  let out = text;
  for (const [placeholder, term] of tokens) {
    out = out.split(placeholder).join(term);
  }
  return out;
}

function cacheSet(key: string, val: string): void {
  if (SERVER_CACHE.size >= MAX_CACHE) {
    const firstKey = SERVER_CACHE.keys().next().value;
    if (firstKey !== undefined) SERVER_CACHE.delete(firstKey);
  }
  SERVER_CACHE.set(key, val);
}

async function translateRawGtx(text: string): Promise<string | null> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=id&tl=en&dt=t&q=${encodeURIComponent(text)}`;
  const res = await fetch(url, {
    method: "GET",
    headers: { "User-Agent": "Mozilla/5.0" },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = (await res.json()) as unknown;
  if (!Array.isArray(data) || !Array.isArray(data[0])) return null;
  const parts: string[] = [];
  for (const seg of data[0]) {
    if (Array.isArray(seg) && typeof seg[0] === "string") {
      parts.push(seg[0]);
    }
  }
  return parts.join("");
}

async function translateChunk(items: string[]): Promise<string[]> {
  if (items.length === 0) return [];
  const maskedItems = items.map((s) => maskProtected(s));

  if (items.length === 1) {
    const tr = await translateRawGtx(maskedItems[0].masked);
    const finalStr = tr ? unmaskProtected(tr, maskedItems[0].tokens) : items[0];
    return [finalStr];
  }

  const SEP = "\n[[[ZAA_SEP]]]\n";
  const joined = maskedItems.map((m) => m.masked).join(SEP);
  const trJoined = await translateRawGtx(joined);

  if (trJoined) {
    const split = trJoined.split(/\s*\[\[\[ZAA_SEP\]\]\]\s*/);
    if (split.length === items.length) {
      return split.map((part, i) => unmaskProtected(part.trim(), maskedItems[i].tokens));
    }
  }

  // Fallback per item jika delimiter berubah pada salah satu kalimat
  const results = await Promise.all(
    maskedItems.map(async (m, i) => {
      try {
        const tr = await translateRawGtx(m.masked);
        return tr ? unmaskProtected(tr.trim(), m.tokens) : items[i];
      } catch {
        return items[i];
      }
    })
  );
  return results;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { texts?: unknown };
    if (!Array.isArray(body?.texts)) {
      return NextResponse.json({ error: "Field 'texts' harus berupa array string." }, { status: 400 });
    }

    const input = body.texts
      .slice(0, 80)
      .map((t) => (typeof t === "string" ? t.slice(0, 1800) : ""));

    const out = new Array<string>(input.length);
    const uncachedIndices: number[] = [];
    const uncachedStrings: string[] = [];

    for (let i = 0; i < input.length; i += 1) {
      const s = input[i];
      const trimmed = s.trim();
      if (!trimmed) {
        out[i] = s;
        continue;
      }
      const cached = SERVER_CACHE.get(trimmed);
      if (cached !== undefined) {
        out[i] = s.replace(trimmed, cached);
      } else {
        uncachedIndices.push(i);
        uncachedStrings.push(trimmed);
      }
    }

    // Bagi ke dalam batch <= 2.600 karakter agar URL GET tetap aman dan cepat
    let cursor = 0;
    while (cursor < uncachedStrings.length) {
      const batchStrings: string[] = [];
      const batchIdx: number[] = [];
      let charLen = 0;
      while (cursor < uncachedStrings.length && batchStrings.length < 24) {
        const cand = uncachedStrings[cursor];
        if (batchStrings.length > 0 && charLen + cand.length > 2600) break;
        batchStrings.push(cand);
        batchIdx.push(uncachedIndices[cursor]);
        charLen += cand.length + 16;
        cursor += 1;
      }

      try {
        const translated = await translateChunk(batchStrings);
        for (let k = 0; k < batchStrings.length; k += 1) {
          const origTrimmed = batchStrings[k];
          const trText = translated[k] || origTrimmed;
          cacheSet(origTrimmed, trText);
          const targetIdx = batchIdx[k];
          out[targetIdx] = input[targetIdx].replace(origTrimmed, trText);
        }
      } catch {
        for (let k = 0; k < batchStrings.length; k += 1) {
          const targetIdx = batchIdx[k];
          out[targetIdx] = input[targetIdx];
        }
      }
    }

    return NextResponse.json(
      { translations: out },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Translation failed" },
      { status: 500 }
    );
  }
}
