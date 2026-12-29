"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { python } from "@codemirror/lang-python";
import { sql } from "@codemirror/lang-sql";
import { oneDark } from "@codemirror/theme-one-dark";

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
}

export function CodeCellEditor({
  value,
  onChange,
  language = "python",
  minHeight = "96px",
  onRunShortcut,
}: CodeCellEditorProps) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const sync = () => setIsDark(document.documentElement.classList.contains("dark"));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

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
        extensions={[language === "sql" ? sql() : python()]}
        theme={isDark ? oneDark : "light"}
        minHeight={minHeight}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLine: true,
          bracketMatching: true,
          autocompletion: true,
          foldGutter: false,
        }}
      />
    </div>
  );
}
