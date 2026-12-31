"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { acceptCompletion, autocompletion, completionStatus } from "@codemirror/autocomplete";
import { linter, lintGutter } from "@codemirror/lint";
import { python } from "@codemirror/lang-python";
import { sql } from "@codemirror/lang-sql";
import { oneDark } from "@codemirror/theme-one-dark";
import { Prec } from "@codemirror/state";
import { keymap } from "@codemirror/view";
import { AlertTriangle, CheckCircle2, Sparkles, XCircle } from "lucide-react";
import {
  createCustomCompletionSource,
  lintCodeDiagnostics,
  predictNextLineSuggestion,
} from "@/lib/code-intelligence";

const ReactCodeMirror = dynamic(() => import("@uiw/react-codemirror"), {
  ssr: false,
  loading: () => (
    <div className="h-24 animate-pulse rounded-md bg-[var(--bg-subtle)] p-3 font-mono text-xs text-[var(--text-secondary)]">
      Memuat editor kode berwarna...
    </div>
  ),
});

interface CodeCellEditorProps {
  value: string;
  onChange: (val: string) => void;
  language?: "python" | "sql";
  minHeight?: string;
  onRunShortcut?: () => void;
  sqlTables?: Array<{ name: string; columns: Array<{ name: string; type?: string }> }>;
  showDiagnosticsBar?: boolean;
}

export function CodeCellEditor({
  value,
  onChange,
  language = "python",
  minHeight = "96px",
  onRunShortcut,
  sqlTables,
  showDiagnosticsBar = true,
}: CodeCellEditorProps) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const sync = () => setIsDark(document.documentElement.classList.contains("dark"));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  const diagnostics = useMemo(() => lintCodeDiagnostics(value, language), [value, language]);
  const nextSuggestion = useMemo(() => predictNextLineSuggestion(value, language), [value, language]);

  const applySuggestion = () => {
    if (!nextSuggestion) return;
    const lines = value.split(/\r?\n/);
    const last = lines[lines.length - 1] ?? "";
    if (!last.trim()) {
      lines[lines.length - 1] = nextSuggestion;
    } else {
      const indent = last.slice(0, last.length - last.trimStart().length);
      lines[lines.length - 1] = `${indent}${nextSuggestion}`;
    }
    onChange(lines.join("\n"));
  };

  const extensions = useMemo(() => {
    const langExt = language === "sql" ? sql() : python();
    const compExt = autocompletion({
      override: [createCustomCompletionSource(language, sqlTables)],
      activateOnTyping: true,
      maxRenderedOptions: 10,
    });
    const lintExt = linter(
      (view) => lintCodeDiagnostics(view.state.doc.toString(), language).cmDiagnostics,
      { delay: 220 }
    );
    const tabKeymap = Prec.highest(
      keymap.of([
        {
          key: "Tab",
          run: (view) => {
            if (completionStatus(view.state) === "active") {
              return acceptCompletion(view);
            }
            const docStr = view.state.doc.toString();
            const sel = view.state.selection.main;
            // Jika kursor berada di akhir dokumen dan ada prediksi baris berikutnya, tekan Tab langsung sisipkan!
            if (sel.empty && sel.head === docStr.length) {
              const suggestion = predictNextLineSuggestion(docStr, language);
              if (suggestion) {
                const line = view.state.doc.lineAt(sel.head);
                const indent = line.text.slice(0, line.text.length - line.text.trimStart().length);
                const insertText = line.text.trim() ? `${indent}${suggestion}` : suggestion;
                view.dispatch({
                  changes: { from: line.from, to: line.to, insert: insertText },
                  selection: { anchor: line.from + insertText.length },
                });
                return true;
              }
            }
            return false;
          },
        },
      ])
    );
    return [langExt, compExt, lintGutter(), lintExt, tabKeymap];
  }, [language, sqlTables]);

  const errorItems = diagnostics.summary.filter((d) => d.severity === "error");
  const warningItems = diagnostics.summary.filter((d) => d.severity === "warning");

  return (
    <div
      onKeyDown={(e) => {
        if (e.shiftKey && e.key === "Enter" && onRunShortcut) {
          e.preventDefault();
          onRunShortcut();
        }
      }}
      className="min-w-0 max-w-full overflow-hidden rounded-md border border-[var(--border-subtle)] text-[13px]"
    >
      <ReactCodeMirror
        value={value}
        onChange={onChange}
        extensions={extensions}
        theme={isDark ? oneDark : "light"}
        minHeight={minHeight}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLine: true,
          bracketMatching: true,
          autocompletion: false,
          foldGutter: false,
        }}
      />

      {showDiagnosticsBar && (value.trim().length > 0 || nextSuggestion) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[11px]">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {errorItems.length > 0 ? (
              <span className="inline-flex items-center gap-1 rounded bg-rose-500/12 px-1.5 py-0.5 font-semibold text-rose-600 dark:text-rose-400">
                <XCircle className="h-3 w-3 shrink-0" />
                <span>
                  {errorItems.length} Error · B{errorItems[0].line}: {errorItems[0].message}
                </span>
              </span>
            ) : warningItems.length > 0 ? (
              <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 font-semibold text-amber-700 dark:text-amber-300">
                <AlertTriangle className="h-3 w-3 shrink-0" />
                <span>
                  {warningItems.length} Perhatian · B{warningItems[0].line}: {warningItems[0].message}
                </span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-3 w-3 shrink-0" />
                <span>Sintaks rapi</span>
              </span>
            )}
          </div>

          {nextSuggestion && (
            <button
              type="button"
              onClick={applySuggestion}
              title="Tekan Tab di akhir kode atau klik untuk menerima saran baris berikutnya"
              className="inline-flex max-w-full items-center gap-1.5 truncate rounded border border-[var(--accent)]/35 bg-[var(--accent)]/10 px-2 py-0.5 font-mono text-[10px] text-[var(--accent)] hover:bg-[var(--accent)]/20 cursor-pointer"
            >
              <Sparkles className="h-3 w-3 shrink-0" />
              <span className="truncate">Tab -&gt; {nextSuggestion.split("\n")[0]}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
