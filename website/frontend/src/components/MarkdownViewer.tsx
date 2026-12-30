"use client";

import { useEffect, useId, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { CodeBlock } from "./CodeBlock";

function MermaidDiagram({ chart }: { chart: string }) {
  const uid = useId().replace(/:/g, "");
  const [svg, setSvg] = useState<string>("");
  const [err, setErr] = useState<string>("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const mermaid = (await import("mermaid")).default;
        const isDark = document.documentElement.classList.contains("dark");
        mermaid.initialize({
          startOnLoad: false,
          theme: isDark ? "dark" : "neutral",
          securityLevel: "strict",
        });
        const { svg: out } = await mermaid.render(`mmd_${uid}`, chart);
        if (active) {
          setSvg(out);
          setErr("");
        }
      } catch (e) {
        if (active) setErr(e instanceof Error ? e.message : "Diagram gagal dirender");
      }
    })();
    return () => {
      active = false;
    };
  }, [chart, uid]);

  if (err) {
    return (
      <pre className="my-3 overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 font-mono text-xs">
        {chart}
      </pre>
    );
  }
  return (
    <div
      className="mermaid-wrap my-4 flex justify-center overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

function resolveImgSrc(src?: string | Blob): string {
  if (!src || typeof src !== "string") return "";
  if (src.startsWith("http") || src.startsWith("/") || src.startsWith("data:")) return src;
  const clean = src.replace(/^\.\.?\//, "").replace(/^docs\/assets\//, "").replace(/^assets\//, "");
  if (clean.endsWith(".png") || clean.endsWith(".svg")) {
    return `/ds-runtime/docs/assets/${clean}`;
  }
  return src;
}

export function MarkdownViewer({
  content,
  onInsertCode,
}: {
  content: string;
  onInsertCode?: (code: string, lang: string) => void;
}) {
  return (
    <div className="ds-prose min-w-0 max-w-full">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          code({ className, children, ...props }) {
            const match = /language-([\w-]+)/.exec(className || "");
            const raw = String(children).replace(/\n$/, "");
            const isBlock = Boolean(match) || raw.includes("\n");
            if (!isBlock) {
              return (
                <code className={className} {...props}>
                  {children}
                </code>
              );
            }
            const lang = match ? match[1] : "text";
            if (lang === "mermaid") {
              return <MermaidDiagram chart={raw} />;
            }
            return <CodeBlock code={raw} language={lang} onInsert={onInsertCode} />;
          },
          img({ src, alt }) {
            const resolved = resolveImgSrc(src);
            if (!resolved) return null;
            return (
              <figure className="my-4">
                <img src={resolved} alt={alt || "Diagram materi"} loading="lazy" />
                {alt && <figcaption className="mt-1 text-xs text-[var(--text-secondary)]">{alt}</figcaption>}
              </figure>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
