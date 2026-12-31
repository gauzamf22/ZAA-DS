"use client";

import { useState } from "react";
import { ExternalLink, FolderGit2, Search, Star } from "lucide-react";

export interface GitHubRepoEntry {
  order: number;
  slug: string;
  name: string;
  url: string;
  platform?: "GitHub" | "Hugging Face" | "Kaggle";
  category: string;
  level: string;
  notebook_mapping: string;
  reason: string;
  source_group: string;
  cloned_locally: boolean;
  stars: number | null;
  language: string;
  description: string;
}

export function ReferensiClient({ repos }: { repos: GitHubRepoEntry[] }) {
  const [platform, setPlatform] = useState("Semua");
  const [group, setGroup] = useState("Semua");
  const [level, setLevel] = useState("Semua");
  const [q, setQ] = useState("");

  const platforms = ["Semua", "GitHub", "Hugging Face", "Kaggle"];
  const categories = ["Semua", ...Array.from(new Set(repos.map((r) => r.category)))];
  const filtered = repos.filter((r) => {
    const itemPlatform = r.platform || "GitHub";
    const okP = platform === "Semua" || itemPlatform === platform;
    const okG = group === "Semua" || r.category === group;
    const okL = level === "Semua" || r.level === level;
    const term = q.trim().toLowerCase();
    const okQ =
      !term ||
      r.slug.toLowerCase().includes(term) ||
      r.reason.toLowerCase().includes(term) ||
      r.description.toLowerCase().includes(term) ||
      itemPlatform.toLowerCase().includes(term);
    return okP && okG && okL && okQ;
  });

  const countByPlatform = (p: string) =>
    p === "Semua" ? repos.length : repos.filter((r) => (r.platform || "GitHub") === p).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">100+++ Referensi Open Source ({repos.length} Item: GitHub, Scraping, HF & Kaggle)</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Koleksi 100+++ repositori GitHub dunia, pustaka scraping web &amp; GitHub (Scrapy, Playwright, Crawl4AI, Firecrawl, PyGithub, Gitingest), lomba Indonesia, Hugging Face, dan Kaggle.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari repo, Kaggle, HF, atau lomba..."
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pl-9 pr-3 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        {platforms.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPlatform(p)}
            className={`rounded-lg border px-3 py-1.5 font-semibold cursor-pointer ${
              platform === p
                ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)]"
            }`}
          >
            {p} ({countByPlatform(p)})
          </button>
        ))}
        <span className="mx-1 self-center text-[var(--border-subtle)]">|</span>
        {["Semua", "Pemula", "Menengah", "Lanjut"].map((lv) => (
          <button
            key={lv}
            type="button"
            onClick={() => setLevel(lv)}
            className={`rounded-lg border px-3 py-1.5 font-semibold cursor-pointer ${
              level === lv ? "border-amber-600 bg-amber-600 text-white" : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            }`}
          >
            Level: {lv}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5 text-xs">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setGroup(c)}
            className={`rounded-full border px-3 py-1 font-medium cursor-pointer ${
              group === c ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((r) => {
          const itemPlatform = r.platform || "GitHub";
          return (
            <a
              key={r.slug}
              href={r.url}
              target="_blank"
              rel="noreferrer"
              className="group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition hover:border-[var(--accent)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="rounded bg-[var(--accent)]/12 px-2 py-0.5 font-mono font-semibold text-[var(--accent)]">
                    #{r.order} | {itemPlatform} | {r.level}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[var(--text-secondary)]">
                    {r.stars !== null ? (
                      <>
                        <Star className="h-3 w-3 text-amber-500" />
                        <span>{r.stars.toLocaleString()}</span>
                      </>
                    ) : (
                      <span>{r.language}</span>
                    )}
                  </span>
                </div>
                <h3 className="mt-2 flex items-center gap-1.5 font-mono text-sm font-bold group-hover:text-[var(--accent)]">
                  <FolderGit2 className="h-4 w-4 shrink-0" />
                  <span className="truncate">{r.slug}</span>
                </h3>
                <p className="mt-1 text-xs font-medium text-[var(--text-primary)]">{r.reason}</p>
                {r.description && <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">{r.description}</p>}
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2 text-[11px] text-[var(--text-secondary)]">
                <span>{r.category}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent)]">
                  <span>{itemPlatform}</span>
                  <ExternalLink className="h-3 w-3" />
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}
