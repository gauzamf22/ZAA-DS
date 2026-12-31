"use client";

import { useState } from "react";
import Link from "next/link";
import { Database, Download, Eye, Search, Table } from "lucide-react";
import { getBackendUrl } from "@/lib/backend-client";
import { CodeBlock } from "./CodeBlock";

export interface DatasetEntry {
  id: string;
  group: string;
  kaggle_slug?: string;
  title: string;
  path: string;
  format: string;
  level: string;
  domain: string;
  target: string;
  rows?: number;
  cols?: number;
  size_kb?: number;
  size_mb?: number;
  sql_db?: string | null;
  sql_table?: string | null;
  description: string;
}

interface ProfileResponse {
  total_rows: number;
  total_cols: number;
  columns: string[];
  profile: Array<{
    name: string;
    dtype: string;
    missing: number;
    missing_pct: number;
    unique: number;
    min?: number;
    mean?: number;
    max?: number;
    top_values?: string[];
  }>;
  preview: Array<Array<string | number | boolean | null>>;
  python_snippet: string;
}

export function DatasetHub({ datasets }: { datasets: DatasetEntry[] }) {
  const [group, setGroup] = useState<string>("Semua");
  const [level, setLevel] = useState<string>("Semua");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<DatasetEntry | null>(datasets[0] || null);
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState("");

  const groups = ["Semua", ...Array.from(new Set(datasets.map((d) => d.group)))];

  const filtered = datasets.filter((d) => {
    const okGroup = group === "Semua" || d.group === group;
    const okLevel = level === "Semua" || d.level === level;
    const q = query.trim().toLowerCase();
    const okQ =
      !q ||
      d.title.toLowerCase().includes(q) ||
      d.domain.toLowerCase().includes(q) ||
      d.description.toLowerCase().includes(q);
    return okGroup && okLevel && okQ;
  });

  const parseCsvInBrowser = (csvText: string, ds: DatasetEntry): ProfileResponse => {
    const parseLine = (line: string): string[] => {
      const cells: string[] = [];
      let cur = "";
      let inQuotes = false;
      for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (ch === '"') {
          if (inQuotes && line[i + 1] === '"') {
            cur += '"';
            i += 1;
          } else {
            inQuotes = !inQuotes;
          }
        } else if (ch === "," && !inQuotes) {
          cells.push(cur);
          cur = "";
        } else {
          cur += ch;
        }
      }
      cells.push(cur);
      return cells;
    };

    const rawLines = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
    const columns = rawLines.length > 0 ? parseLine(rawLines[0]) : [];
    const dataLines = rawLines.slice(1);
    const sampleLimit = Math.min(dataLines.length, 2000);
    const parsedRows = dataLines.slice(0, sampleLimit).map((l) => parseLine(l));

    const profile = columns.map((col, ci) => {
      let missing = 0;
      const uniq = new Set<string>();
      const nums: number[] = [];
      const freq = new Map<string, number>();
      for (const r of parsedRows) {
        const raw = (r[ci] ?? "").trim();
        if (!raw || raw.toLowerCase() === "nan" || raw.toLowerCase() === "null") {
          missing += 1;
          continue;
        }
        uniq.add(raw);
        freq.set(raw, (freq.get(raw) || 0) + 1);
        const n = Number(raw);
        if (!Number.isNaN(n)) nums.push(n);
      }
      const isNum = nums.length > 0 && nums.length >= (sampleLimit - missing) * 0.85;
      const base = {
        name: col,
        dtype: isNum ? "float64/int64" : "string",
        missing,
        missing_pct: sampleLimit > 0 ? Number(((missing / sampleLimit) * 100).toFixed(1)) : 0,
        unique: uniq.size,
      };
      if (isNum) {
        const min = Math.min(...nums);
        const max = Math.max(...nums);
        const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
        return { ...base, min: Number(min.toFixed(2)), mean: Number(mean.toFixed(2)), max: Number(max.toFixed(2)) };
      }
      const top = [...freq.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([k]) => k);
      return { ...base, top_values: top };
    });

    const preview = parsedRows.slice(0, 25).map((r) => columns.map((_, ci) => (r[ci] === "" ? null : r[ci] ?? null)));
    return {
      total_rows: dataLines.length,
      total_cols: columns.length,
      columns,
      profile,
      preview,
      python_snippet: `import pandas as pd\ndf = pd.read_csv(ROOT / '${ds.path}')\ndf.head()`,
    };
  };

  const inspectDataset = async (ds: DatasetEntry) => {
    setSelected(ds);
    setProfile(null);
    setErrMsg("");
    setLoading(true);
    try {
      try {
        const controller = new AbortController();
        const t = setTimeout(() => controller.abort(), 1600);
        const res = await fetch(`${getBackendUrl()}/api/datasets/${ds.id}/profile?limit=25`, { signal: controller.signal });
        clearTimeout(t);
        if (res.ok) {
          setProfile(await res.json());
          return;
        }
      } catch {
        // lanjut ke profiler browser
      }

      // Fallback profiler langsung di browser untuk seluruh dataset CSV di Vercel
      if (ds.format !== "parquet") {
        try {
          const csvRes = await fetch(`/ds-runtime/${ds.path}`);
          if (csvRes.ok) {
            const text = await csvRes.text();
            setProfile(parseCsvInBrowser(text, ds));
            return;
          }
        } catch {
          // abaikan
        }
      }

      setErrMsg(
        ds.format === "parquet"
          ? "Dataset Big Data Parquet (1,74 juta baris) aktif saat Docker backend lokal menyala (docker compose up)."
          : "Pratinjau dataset sementara tidak tersedia. Kamu tetap bisa mengunduh file CSV lewat tombol Unduh di atas."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold sm:text-2xl">Dataset Hub ZAA&apos;DS ({datasets.length} Dataset Pemula sampai Lanjut)</h1>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
            Koleksi lengkap dataset Pemula, Menengah, Lanjut, kompetisi nasional (Satria Data, Arkavidia, JOINTS, GEMASTIK), 106 gambar PCD, Kaggle API, dan Big Data Parquet 1,74 juta baris.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari dataset atau domain..."
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pl-9 pr-3 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        {["Semua", "Pemula", "Menengah", "Lanjut"].map((lv) => (
          <button
            key={lv}
            type="button"
            onClick={() => setLevel(lv)}
            className={`rounded-lg border px-3 py-1 font-semibold cursor-pointer ${
              level === lv
                ? "border-amber-600 bg-amber-600 text-white"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-amber-600"
            }`}
          >
            Level: {lv}
          </button>
        ))}
        <span className="mx-1 self-center text-[var(--border-subtle)]">|</span>
        {groups.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGroup(g)}
            className={`rounded-full border px-3 py-1 font-semibold cursor-pointer ${
              group === g
                ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-5">
          {filtered.map((ds) => (
            <div
              key={ds.id}
              onClick={() => void inspectDataset(ds)}
              className={`rounded-xl border p-4 transition cursor-pointer ${
                selected?.id === ds.id
                  ? "border-[var(--accent)] bg-[var(--bg-surface)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/60"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="rounded bg-[var(--accent)]/12 px-2 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
                  {ds.group}
                </span>
                <span className="font-mono text-[11px] uppercase text-[var(--text-secondary)]">
                  {ds.format} {ds.rows ? `| ${ds.rows.toLocaleString()} baris` : ""}
                </span>
              </div>
              <h3 className="mt-1.5 text-sm font-bold">{ds.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{ds.description}</p>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="font-mono text-[var(--text-secondary)]">Target: {ds.target}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent)]">
                  <Eye className="h-3.5 w-3.5" />
                  <span>Inspeksi</span>
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-7">
          {selected && (
            <div className="sticky top-20 space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
                <div>
                  <h2 className="text-lg font-bold">{selected.title}</h2>
                  <p className="font-mono text-xs text-[var(--text-secondary)]">
                    {selected.path} {selected.kaggle_slug ? `| Kaggle: ${selected.kaggle_slug}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  {selected.format !== "parquet" && (
                    <a
                      href={`/ds-runtime/${selected.path}`}
                      download
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 font-semibold hover:bg-[var(--bg-subtle)]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Unduh</span>
                    </a>
                  )}
                  {selected.sql_db && (
                    <Link
                      href="/sql"
                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 font-semibold text-white"
                    >
                      <Database className="h-3.5 w-3.5" />
                      <span>Query di SQL Studio</span>
                    </Link>
                  )}
                </div>
              </div>

              <CodeBlock
                language="python"
                code={
                  profile?.python_snippet ||
                  (selected.format === "parquet"
                    ? `import duckdb\ndf = duckdb.sql("SELECT * FROM read_parquet('${selected.path}') LIMIT 50000").df()\ndf.info()`
                    : `import pandas as pd\ndf = pd.read_csv(ROOT / '${selected.path}')\ndf.head()`)
                }
              />

              {loading && <p className="text-xs text-[var(--text-secondary)]">Menghitung profil kolom dan pratinjau tabel...</p>}
              {errMsg && <p className="rounded-lg bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">{errMsg}</p>}

              {profile && (
                <>
                  <div>
                    <h3 className="mb-2 text-sm font-bold">
                      Profil Kolom ({profile.total_rows.toLocaleString()} baris, {profile.total_cols} kolom)
                    </h3>
                    <div className="max-h-64 overflow-y-auto rounded-lg border border-[var(--border-subtle)]">
                      <table className="w-full text-left text-xs">
                        <thead className="sticky top-0 bg-[var(--bg-subtle)] font-mono">
                          <tr>
                            <th className="p-2">Kolom</th>
                            <th className="p-2">Tipe</th>
                            <th className="p-2">Missing</th>
                            <th className="p-2">Unik</th>
                            <th className="p-2">Ringkasan</th>
                          </tr>
                        </thead>
                        <tbody>
                          {profile.profile.map((c) => (
                            <tr key={c.name} className="border-t border-[var(--border-subtle)]">
                              <td className="p-2 font-mono font-semibold">{c.name}</td>
                              <td className="p-2 font-mono text-[var(--text-secondary)]">{c.dtype}</td>
                              <td className="p-2 font-mono">
                                <span className={c.missing > 0 ? "text-amber-600 font-semibold" : "text-emerald-600"}>
                                  {c.missing_pct}%
                                </span>
                              </td>
                              <td className="p-2 font-mono">{c.unique}</td>
                              <td className="p-2 font-mono text-[11px] text-[var(--text-secondary)]">
                                {c.mean !== undefined
                                  ? `min=${c.min} mean=${c.mean} max=${c.max}`
                                  : (c.top_values || []).join(", ")}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2 inline-flex items-center gap-1.5 text-sm font-bold">
                      <Table className="h-4 w-4 text-[var(--accent)]" />
                      <span>Pratinjau 25 Baris Pertama</span>
                    </h3>
                    <div className="df-output max-h-72 overflow-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                      <table>
                        <thead>
                          <tr>
                            {profile.columns.map((c) => (
                              <th key={c}>{c}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {profile.preview.map((row, ri) => (
                            <tr key={ri}>
                              {row.map((cell, ci) => (
                                <td key={ci}>{cell === null ? "NaN" : String(cell).slice(0, 48)}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
