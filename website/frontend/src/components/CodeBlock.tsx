"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";

interface CodeBlockProps {
  code: string;
  language?: string;
  onInsert?: (code: string, lang: string) => void;
  insertLabel?: string;
}

export function CodeBlock({ code, language = "python", onInsert, insertLabel }: CodeBlockProps) {
  const [html, setHtml] = useState<string>("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { codeToHtml } = await import("shiki");
        const lang = (language || "text").toLowerCase();
        const supported = ["python", "sql", "bash", "sh", "json", "yaml", "dockerfile", "typescript", "javascript", "markdown", "text"];
        const safeLang = supported.includes(lang) ? lang : "text";
        const rendered = await codeToHtml(code.trimEnd(), {
          lang: safeLang,
          themes: {
            light: "github-light",
            dark: "one-dark-pro",
          },
        });
        if (!cancelled) setHtml(rendered);
      } catch {
        if (!cancelled) setHtml("");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [code, language]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // abaikan
    }
  };

  return (
    <div className="my-3 min-w-0 max-w-full overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs">
        <span className="font-mono font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
          {language || "kode"}
        </span>
        <div className="flex items-center gap-2">
          {onInsert && (
            <button
              type="button"
              onClick={() => onInsert(code, language)}
              className="rounded bg-[var(--accent)] px-2 py-0.5 font-medium text-white hover:opacity-90 cursor-pointer"
            >
              {insertLabel || "Sisipkan ke Editor"}
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? "Disalin" : "Salin"}</span>
          </button>
        </div>
      </div>
      {html ? (
        <div className="shiki-wrap text-sm" dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
          <code>{code}</code>
        </pre>
      )}
    </div>
  );
}
