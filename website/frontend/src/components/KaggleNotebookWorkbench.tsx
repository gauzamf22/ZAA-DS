"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Bot,
  ChevronDown,
  ChevronRight,
  Copy,
  CopyPlus,
  Database,
  Download,
  Eraser,
  Eye,
  Image as ImageIcon,
  ListTree,
  Play,
  PlayCircle,
  Plus,
  Redo2,
  RefreshCw,
  RotateCcw,
  Save,
  Square,
  Trash2,
  Undo2,
  Upload,
  Variable,
} from "lucide-react";
import type { QuizQuestion } from "@/lib/content";
import { getBackendUrl, getWsUrl, probeBackendHealth, reportBackendFailure } from "@/lib/backend-client";
import { buildPythonImageLoaderSnippet, type CompressedImageRecord } from "@/lib/image-upload";
import { runPyodideCell, type CellOutput } from "@/lib/pyodide-runner";
import { CodeCellEditor } from "./CodeCellEditor";
import { CellOutputRenderer } from "./CellOutputRenderer";
import { MarkdownViewer } from "./MarkdownViewer";
import { QuizWidget } from "./QuizWidget";
import { AiAssistantPanel } from "./AiAssistantPanel";
import { openFloatingAiWithPrompt } from "./FloatingAiTutor";

interface NbCell {
  id: string;
  cell_type: "code" | "markdown";
  source: string;
  outputs: CellOutput[];
  execution_count: number | null;
  elapsed_ms?: number;
  running?: boolean;
  editingMd?: boolean;
  outputCollapsed?: boolean;
}

interface RawNotebook {
  cells?: Array<{
    id?: string;
    cell_type: string;
    source: string | string[];
    outputs?: CellOutput[];
    execution_count?: number | null;
  }>;
  metadata?: Record<string, unknown>;
}

interface DatasetQuickItem {
  id: string;
  title: string;
  path: string;
  format: string;
}

interface WorkspaceImageItem {
  path: string;
  record: CompressedImageRecord;
}

interface KaggleNotebookWorkbenchProps {
  relPath: string;
  title: string;
  initialNotebook: RawNotebook;
  quizQuestions: QuizQuestion[];
  datasets: DatasetQuickItem[];
  workspaceMode?: boolean;
  workspaceFilePath?: string;
  workspaceImages?: WorkspaceImageItem[];
  onUploadImageToWorkspace?: (files: FileList | File[]) => Promise<WorkspaceImageItem[]>;
  onSaveNotebook?: (nbJson: string, opts?: { silent?: boolean; filePath?: string }) => void;
}

function normalizeCells(raw: RawNotebook): NbCell[] {
  return (raw.cells || []).map((c, idx) => ({
    id: c.id || `cell-${idx}-${Math.random().toString(36).slice(2, 7)}`,
    cell_type: c.cell_type === "code" ? "code" : "markdown",
    source: Array.isArray(c.source) ? c.source.join("") : c.source || "",
    outputs: Array.isArray(c.outputs) ? c.outputs : [],
    execution_count: c.execution_count ?? null,
    editingMd: false,
  }));
}

export function KaggleNotebookWorkbench({
  relPath,
  title,
  initialNotebook,
  quizQuestions,
  datasets,
  workspaceMode = false,
  workspaceFilePath,
  workspaceImages = [],
  onUploadImageToWorkspace,
  onSaveNotebook,
}: KaggleNotebookWorkbenchProps) {
  const [cells, setCells] = useState<NbCell[]>(() => normalizeCells(initialNotebook));
  const [undoStack, setUndoStack] = useState<NbCell[][]>([]);
  const [redoStack, setRedoStack] = useState<NbCell[][]>([]);
  const [activeCellId, setActiveCellId] = useState<string>("");
  const [engineMode, setEngineMode] = useState<"fastapi-local" | "browser-wasm">("browser-wasm");
  const [statusBanner, setStatusBanner] = useState<string>("Mengecek kernel...");
  const [isModified, setIsModified] = useState(false);
  const [rightTab, setRightTab] = useState<"ai" | "vars" | "data">("ai");
  const [wsDrawer, setWsDrawer] = useState<null | "vars" | "data" | "images" | "outline">(null);
  const [showRightPanel, setShowRightPanel] = useState<boolean>(!workspaceMode);
  const [variables, setVariables] = useState<Array<{ name: string; type: string; shape: string; preview: string }>>([]);
  const [aiTrigger, setAiTrigger] = useState<{ text: string; mode?: "guide" | "code" | "debug"; nonce: number } | null>(null);
  const [saveFeedback, setSaveFeedback] = useState("");
  const [mdSplitPreview, setMdSplitPreview] = useState(true);
  const mdImageInputRef = useRef<HTMLInputElement>(null);
  const mdUploadTargetCellRef = useRef<string>("");
  const wsRef = useRef<WebSocket | null>(null);
  const cellsRef = useRef<NbCell[]>(cells);
  const onSaveRef = useRef(onSaveNotebook);
  const didMountRef = useRef(false);
  const dirtyRef = useRef(false);
  const lsKey = `nb_copy_${relPath}`;

  const workspaceImageLookup: Record<string, string> = {};
  for (const img of workspaceImages) {
    workspaceImageLookup[img.path] = img.record.data_url;
    const base = img.path.split("/").pop() || img.path;
    if (!workspaceImageLookup[base]) workspaceImageLookup[base] = img.record.data_url;
  }

  const outlineItems = cells.flatMap((c) => {
    if (c.cell_type !== "markdown") return [];
    const lines = c.source.split(/\r?\n/);
    const found: Array<{ cellId: string; level: number; text: string }> = [];
    for (const ln of lines) {
      const m = ln.match(/^\s{0,3}(#{1,4})\s*(.+?)\s*$/);
      if (m && m[2]) {
        found.push({ cellId: c.id, level: m[1].length, text: m[2].replace(/#+$/, "").trim() });
      }
    }
    return found;
  });

  useEffect(() => {
    cellsRef.current = cells;
  }, [cells]);

  useEffect(() => {
    onSaveRef.current = onSaveNotebook;
  }, [onSaveNotebook]);

  const serializeCellsToIpynb = useCallback(
    (list: NbCell[]) => ({
      cells: list.map((c) => ({
        id: c.id,
        cell_type: c.cell_type,
        metadata: {},
        source: c.source.split("\n").map((line, i, arr) => (i < arr.length - 1 ? line + "\n" : line)),
        ...(c.cell_type === "code" ? { execution_count: c.execution_count, outputs: c.outputs } : {}),
      })),
      metadata: initialNotebook.metadata || {
        kernelspec: { display_name: "Python 3", language: "python", name: "python3" },
      },
      nbformat: 4,
      nbformat_minor: 5,
    }),
    [initialNotebook.metadata]
  );

  // Autosave 350ms + flush saat berpindah halaman / unmount agar edit notebook tidak pernah hilang
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    dirtyRef.current = true;
    const timer = setTimeout(() => {
      const nbJson = JSON.stringify(serializeCellsToIpynb(cellsRef.current), null, 2);
      if (onSaveRef.current) {
        onSaveRef.current(nbJson, { silent: true, filePath: workspaceFilePath });
      } else {
        try {
          window.localStorage.setItem(lsKey, nbJson);
        } catch {
          // abaikan
        }
      }
      dirtyRef.current = false;
    }, 350);
    return () => clearTimeout(timer);
  }, [cells, lsKey, serializeCellsToIpynb, workspaceFilePath]);

  useEffect(() => {
    const flushNow = () => {
      if (!dirtyRef.current) return;
      const nbJson = JSON.stringify(serializeCellsToIpynb(cellsRef.current), null, 2);
      if (onSaveRef.current) {
        onSaveRef.current(nbJson, { silent: true, filePath: workspaceFilePath });
      } else {
        try {
          window.localStorage.setItem(lsKey, nbJson);
        } catch {
          // abaikan
        }
      }
      dirtyRef.current = false;
    };
    window.addEventListener("pagehide", flushNow);
    return () => {
      window.removeEventListener("pagehide", flushNow);
      flushNow();
    };
  }, [lsKey, serializeCellsToIpynb, workspaceFilePath]);

  const cloneCells = (list: NbCell[]): NbCell[] => list.map((c) => ({ ...c, outputs: [...c.outputs] }));

  const commitCellsChange = (updater: (prev: NbCell[]) => NbCell[]) => {
    setCells((prev) => {
      const next = updater(prev);
      setUndoStack((st) => [...st.slice(-29), cloneCells(prev)]);
      setRedoStack([]);
      return next;
    });
    setIsModified(true);
  };

  const handleUndoCells = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setRedoStack((st) => [...st.slice(-29), cloneCells(cells)]);
    setUndoStack((st) => st.slice(0, -1));
    setCells(previous);
    setSaveFeedback("Undo diterapkan");
    setTimeout(() => setSaveFeedback(""), 1600);
  };

  const handleRedoCells = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((st) => [...st.slice(-29), cloneCells(cells)]);
    setRedoStack((st) => st.slice(0, -1));
    setCells(next);
    setSaveFeedback("Redo diterapkan");
    setTimeout(() => setSaveFeedback(""), 1600);
  };

  // Muat salinan tersimpan (backend atau localStorage) & cek health
  useEffect(() => {
    let active = true;
    (async () => {
      const h = await probeBackendHealth(6500);
      if (!active) return;
      const cloudProvider = /railway\.app/i.test(h.backendUrl || "")
        ? "Railway Cloud"
        : /onrender\.com/i.test(h.backendUrl || "")
        ? "Render Cloud"
        : /hf\.space/i.test(h.backendUrl || "")
        ? "HF Spaces Cloud"
        : "Server Cloud";
      setEngineMode(h.ok ? "fastapi-local" : "browser-wasm");
      setStatusBanner(
        h.ok
          ? h.mode === "fastapi-cloud"
            ? `Kernel Python 3.13 ${cloudProvider}${h.ram_total_gb ? ` (${h.ram_total_gb} GB RAM)` : ""} Siap · WASM Standby On`
            : h.gpu?.available
            ? `Kernel Python 3.13 Prewarmed + ${h.gpu.name} Siap · WASM Standby On`
            : "Kernel Python 3.13 Docker Lokal Siap · WASM Standby On"
          : h.mode === "waking-cloud"
          ? `Membangunkan ${cloudProvider} · Cadangan Pyodide WASM Aktif`
          : "Mode Browser Pyodide WASM Aktif"
      );

      if (onSaveNotebook) {
        // Mode Workspace pribadi: pakai initialNotebook dari store pribadi pengguna
        return;
      }

      if (h.ok) {
        try {
          const r = await fetch(`${getBackendUrl()}/api/notebooks/${relPath}`);
          if (r.ok) {
            const payload = await r.json();
            if (payload.is_modified && payload.notebook) {
              setCells(normalizeCells(payload.notebook));
              setIsModified(true);
            }
          }
        } catch {
          // gunakan initialNotebook
        }
      } else {
        const localSaved = window.localStorage.getItem(lsKey);
        if (localSaved) {
          try {
            setCells(normalizeCells(JSON.parse(localSaved)));
            setIsModified(true);
          } catch {
            // abaikan
          }
        }
      }
    })();
    return () => {
      active = false;
      wsRef.current?.close();
    };
  }, [relPath, lsKey, onSaveNotebook]);

  const refreshVariables = useCallback(async () => {
    if (engineMode !== "fastapi-local") return;
    try {
      const res = await fetch(`${getBackendUrl()}/api/kernel/variables/${encodeURIComponent(relPath)}`);
      if (res.ok) {
        const data = await res.json();
        setVariables(data.variables || []);
      }
    } catch {
      // abaikan
    }
  }, [engineMode, relPath]);

  const runCellViaWs = (cellId: string, code: string): Promise<void> =>
    new Promise((resolve) => {
      const ws = new WebSocket(getWsUrl(`/api/kernel/ws/${encodeURIComponent(relPath)}`));
      let settled = false;
      const done = () => {
        if (!settled) {
          settled = true;
          ws.close();
          resolve();
        }
      };

      ws.onopen = () => {
        ws.send(JSON.stringify({ action: "execute", cell_id: cellId, code }));
      };
      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          if (msg.type === "output" && msg.output) {
            setCells((prev) =>
              prev.map((c) => (c.id === cellId ? { ...c, outputs: [...c.outputs, msg.output] } : c))
            );
          } else if (msg.type === "done") {
            setCells((prev) =>
              prev.map((c) =>
                c.id === cellId
                  ? {
                      ...c,
                      running: false,
                      execution_count: msg.execution_count ?? c.execution_count,
                      elapsed_ms: msg.elapsed_ms,
                    }
                  : c
              )
            );
            void refreshVariables();
            done();
          }
        } catch {
          // abaikan
        }
      };
      ws.onerror = async () => {
        // Fallback HTTP REST dengan failover ke node Railway lain / Docker Lokal, lalu baru Pyodide WASM jika semua offline
        const failedBase = getBackendUrl();
        try {
          let resp = await fetch(`${failedBase}/api/kernel/execute`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ session_id: relPath, code }),
          });
          if (!resp.ok) {
            reportBackendFailure(failedBase, 20_000);
            const nextHealth = await probeBackendHealth(5500);
            if (!nextHealth.ok) throw new Error(`HTTP ${resp.status}`);
            resp = await fetch(`${nextHealth.backendUrl}/api/kernel/execute`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ session_id: relPath, code }),
            });
            if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
          }
          const data = await resp.json();
          setCells((prev) =>
            prev.map((c) =>
              c.id === cellId
                ? {
                    ...c,
                    running: false,
                    outputs: data.outputs || [],
                    execution_count: data.execution_count,
                    elapsed_ms: data.elapsed_ms,
                  }
                : c
            )
          );
          void refreshVariables();
        } catch {
          reportBackendFailure(failedBase, 20_000);
          const recheck = await probeBackendHealth(5000);
          if (recheck.ok) {
            try {
              const resp2 = await fetch(`${recheck.backendUrl}/api/kernel/execute`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ session_id: relPath, code }),
              });
              if (resp2.ok) {
                const data2 = await resp2.json();
                setCells((prev) =>
                  prev.map((c) =>
                    c.id === cellId
                      ? {
                          ...c,
                          running: false,
                          outputs: data2.outputs || [],
                          execution_count: data2.execution_count,
                          elapsed_ms: data2.elapsed_ms,
                        }
                      : c
                  )
                );
                void refreshVariables();
                done();
                return;
              }
            } catch {
              // lanjut ke cadangan instan Browser Pyodide WASM
            }
          }
          setEngineMode("browser-wasm");
          setStatusBanner("Railway & Docker Offline: Cadangan Browser Pyodide WASM Aktif");
          try {
            const pyRes = await runPyodideCell(code, (msg) => setStatusBanner(msg));
            setCells((prev) =>
              prev.map((c) =>
                c.id === cellId
                  ? {
                      ...c,
                      running: false,
                      outputs: pyRes.outputs,
                      execution_count: pyRes.execution_count,
                      elapsed_ms: pyRes.elapsed_ms,
                    }
                  : c
              )
            );
          } catch (pyErr) {
            setCells((prev) =>
              prev.map((c) =>
                c.id === cellId
                  ? {
                      ...c,
                      running: false,
                      outputs: [{ output_type: "error", ename: "PyodideError", evalue: String(pyErr), traceback: [] }],
                    }
                  : c
              )
            );
          }
        }
        done();
      };
      ws.onclose = done;
    });

  const executeCell = async (cellId: string) => {
    const target = cells.find((c) => c.id === cellId);
    if (!target || target.cell_type !== "code") return;

    setActiveCellId(cellId);
    setCells((prev) => prev.map((c) => (c.id === cellId ? { ...c, running: true, outputs: [] } : c)));

    if (engineMode === "fastapi-local") {
      await runCellViaWs(cellId, target.source);
    } else {
      try {
        const res = await runPyodideCell(target.source, (msg) => setStatusBanner(msg));
        setCells((prev) =>
          prev.map((c) =>
            c.id === cellId
              ? {
                  ...c,
                  running: false,
                  outputs: res.outputs,
                  execution_count: res.execution_count,
                  elapsed_ms: res.elapsed_ms,
                }
              : c
          )
        );
      } catch (err) {
        setCells((prev) =>
          prev.map((c) =>
            c.id === cellId
              ? {
                  ...c,
                  running: false,
                  outputs: [{ output_type: "error", ename: "PyodideError", evalue: String(err), traceback: [] }],
                }
              : c
          )
        );
      }
    }
  };

  const runAllCells = async () => {
    for (const c of cells) {
      if (c.cell_type === "code") {
        await executeCell(c.id);
      }
    }
  };

  const buildIpynbPayload = () => serializeCellsToIpynb(cells);

  const handleSave = async () => {
    const nbObj = buildIpynbPayload();
    const nbJson = JSON.stringify(nbObj, null, 2);
    dirtyRef.current = false;
    if (onSaveNotebook) {
      onSaveNotebook(nbJson, { silent: false, filePath: workspaceFilePath });
      setIsModified(false);
      setSaveFeedback("Tersimpan");
      setTimeout(() => setSaveFeedback(""), 2000);
      return;
    }
    window.localStorage.setItem(lsKey, nbJson);
    if (engineMode === "fastapi-local") {
      try {
        await fetch(`${getBackendUrl()}/api/notebooks/${relPath}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ notebook: nbObj }),
        });
      } catch {
        // tetap tersimpan di localStorage
      }
    }
    setIsModified(true);
    setSaveFeedback("Tersimpan");
    setTimeout(() => setSaveFeedback(""), 2000);
  };

  const handleReset = async () => {
    window.localStorage.removeItem(lsKey);
    if (engineMode === "fastapi-local") {
      try {
        await fetch(`${getBackendUrl()}/api/notebooks/${relPath}`, { method: "DELETE" });
      } catch {
        // abaikan
      }
    }
    setCells(normalizeCells(initialNotebook));
    setIsModified(false);
    setSaveFeedback("Kembali ke asli");
    setTimeout(() => setSaveFeedback(""), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([JSON.stringify(buildIpynbPayload(), null, 1)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = relPath.split("/").pop() || "notebook.ipynb";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRestartKernel = async () => {
    if (engineMode === "fastapi-local") {
      setStatusBanner("Merestart kernel...");
      try {
        await fetch(`${getBackendUrl()}/api/kernel/restart`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ session_id: relPath }),
        });
      } catch {
        setEngineMode("browser-wasm");
      }
      setVariables([]);
      setStatusBanner("Kernel bersih siap dipakai.");
    }
    setCells((prev) => prev.map((c) => ({ ...c, execution_count: null, outputs: [] })));
  };

  const handleInterrupt = async () => {
    if (engineMode === "fastapi-local") {
      try {
        await fetch(`${getBackendUrl()}/api/kernel/interrupt`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ session_id: relPath }),
        });
      } catch {
        // abaikan jika backend sudah tidak aktif
      }
    }
  };

  const addCell = (type: "code" | "markdown", initialCode = "", afterId?: string) => {
    const newCell: NbCell = {
      id: `cell-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      cell_type: type,
      source: initialCode,
      outputs: [],
      execution_count: null,
      editingMd: type === "markdown",
    };
    commitCellsChange((prev) => {
      if (!afterId) return [...prev, newCell];
      const idx = prev.findIndex((c) => c.id === afterId);
      if (idx < 0) return [...prev, newCell];
      const copy = [...prev];
      copy.splice(idx + 1, 0, newCell);
      return copy;
    });
    setActiveCellId(newCell.id);
  };

  const moveCell = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= cells.length) return;
    commitCellsChange((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const deleteCell = (id: string) => {
    commitCellsChange((prev) => prev.filter((c) => c.id !== id));
    setSaveFeedback("Sel dihapus (klik Undo jika batal)");
    setTimeout(() => setSaveFeedback(""), 2400);
  };

  const duplicateCell = (idx: number) => {
    const src = cells[idx];
    if (!src) return;
    const copyCell: NbCell = {
      ...src,
      id: `cell-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      outputs: [],
      execution_count: null,
      running: false,
    };
    commitCellsChange((prev) => {
      const next = [...prev];
      next.splice(idx + 1, 0, copyCell);
      return next;
    });
    setActiveCellId(copyCell.id);
    setSaveFeedback("Sel diduplikasi");
    setTimeout(() => setSaveFeedback(""), 1600);
  };

  const clearAllOutputs = () => {
    commitCellsChange((prev) =>
      prev.map((c) => (c.cell_type === "code" ? { ...c, outputs: [], execution_count: null, elapsed_ms: undefined } : c))
    );
    setSaveFeedback("Semua output dibersihkan");
    setTimeout(() => setSaveFeedback(""), 1800);
  };

  const appendMarkdownToken = (cellId: string, snippet: string) => {
    setCells((prev) =>
      prev.map((c) => {
        if (c.id !== cellId) return c;
        const sep = c.source && !c.source.endsWith("\n") && snippet.startsWith("\n") ? "" : c.source && !c.source.endsWith("\n") && /^(#|[-*>]|\d+\.|```|\$\$)/.test(snippet) ? "\n" : "";
        return { ...c, source: `${c.source}${sep}${snippet}` };
      })
    );
    setIsModified(true);
  };

  const handleMdImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const targetCellId = mdUploadTargetCellRef.current;
    if (onUploadImageToWorkspace) {
      const uploaded = await onUploadImageToWorkspace(files);
      if (uploaded.length > 0) {
        const mdLines = uploaded.map((u) => `\n![${u.path}](${u.path})`).join("\n");
        if (targetCellId) {
          appendMarkdownToken(targetCellId, mdLines);
        } else {
          addCell("markdown", `### Gambar Eksperimen\n${mdLines.trim()}`, activeCellId);
        }
        setSaveFeedback(`${uploaded.length} gambar disisipkan`);
        setTimeout(() => setSaveFeedback(""), 2200);
      }
      return;
    }
    // Fallback lokal jika tidak dalam workspaceMode
    const file = files[0];
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      if (!dataUrl) return;
      if (targetCellId) {
        appendMarkdownToken(targetCellId, `\n![${file.name}](${dataUrl})`);
      }
    };
    reader.readAsDataURL(file);
  };

  const activeCell = cells.find((c) => c.id === activeCellId) || cells.find((c) => c.cell_type === "code");
  const lastErrorObj = activeCell?.outputs.find((o) => o.output_type === "error");

  return (
    <div className="space-y-4">
      <input
        ref={mdImageInputRef}
        type="file"
        multiple
        accept="image/*,.png,.jpg,.jpeg,.webp,.gif,.bmp"
        className="hidden"
        onChange={(e) => {
          void handleMdImageUpload(e.target.files);
          e.target.value = "";
        }}
      />
      {/* Sticky Toolbar Notebook */}
      <div className="sticky top-14 z-20 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-4 py-2.5 backdrop-blur">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-base font-bold">{title}</h1>
            {isModified && (
              <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                Diedit
              </span>
            )}
          </div>
          <p className="font-mono text-[11px] text-[var(--text-secondary)]">
            {relPath} | {statusBanner}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => void runAllCells()}
            className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 font-semibold text-white hover:opacity-90 cursor-pointer"
          >
            <PlayCircle className="h-3.5 w-3.5" />
            <span>Run All</span>
          </button>
          <button
            type="button"
            onClick={() => void handleRestartKernel()}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Restart</span>
          </button>
          <button
            type="button"
            onClick={() => void handleInterrupt()}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 hover:bg-[var(--bg-subtle)] cursor-pointer"
            title="Hentikan cell"
          >
            <Square className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => addCell("code", "", activeCellId)}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Code</span>
          </button>
          <button
            type="button"
            onClick={() => addCell("markdown", "### Catatan Baru\nTulis catatan Anda di sini.", activeCellId)}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Markdown</span>
          </button>
          <button
            type="button"
            disabled={undoStack.length === 0}
            onClick={handleUndoCells}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 hover:bg-[var(--bg-subtle)] disabled:opacity-40 cursor-pointer"
            title="Undo perubahan sel notebook"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={redoStack.length === 0}
            onClick={handleRedoCells}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 hover:bg-[var(--bg-subtle)] disabled:opacity-40 cursor-pointer"
            title="Redo perubahan sel notebook"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => void handleSave()}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saveFeedback || "Simpan"}</span>
          </button>
          <button
            type="button"
            onClick={() => void handleReset()}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 hover:bg-[var(--bg-subtle)] cursor-pointer"
            title="Kembalikan ke .ipynb asli"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={clearAllOutputs}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 hover:bg-[var(--bg-subtle)] cursor-pointer"
            title="Bersihkan seluruh output sel kode"
          >
            <Eraser className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 hover:bg-[var(--bg-subtle)] cursor-pointer"
            title="Unduh file .ipynb"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
          {workspaceMode ? (
            <>
              <button
                type="button"
                onClick={() => setWsDrawer((prev) => (prev === "outline" ? null : "outline"))}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-semibold cursor-pointer ${
                  wsDrawer === "outline"
                    ? "border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--accent)]"
                    : "border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]"
                }`}
                title="Daftar Isi otomatis dari heading #, ##, ### di Markdown"
              >
                <ListTree className="h-3.5 w-3.5" />
                <span>Outline ({outlineItems.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setWsDrawer((prev) => (prev === "images" ? null : "images"))}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-semibold cursor-pointer ${
                  wsDrawer === "images"
                    ? "border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--accent)]"
                    : "border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]"
                }`}
                title="Impor gambar & sisip langsung ke sel Python PIL/OpenCV atau Markdown"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                <span>Gambar ({workspaceImages.length})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = wsDrawer === "vars" ? null : "vars";
                  setWsDrawer(next);
                  if (next === "vars") void refreshVariables();
                }}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-semibold cursor-pointer ${
                  wsDrawer === "vars"
                    ? "border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--accent)]"
                    : "border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]"
                }`}
              >
                <Variable className="h-3.5 w-3.5" />
                <span>Variabel ({variables.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setWsDrawer((prev) => (prev === "data" ? null : "data"))}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-semibold cursor-pointer ${
                  wsDrawer === "data"
                    ? "border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--accent)]"
                    : "border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]"
                }`}
              >
                <Database className="h-3.5 w-3.5" />
                <span>Data ({datasets.length})</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setShowRightPanel((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 font-semibold hover:bg-[var(--bg-subtle)] cursor-pointer"
              title="Tampilkan atau sembunyikan panel AI & Data"
            >
              <Bot className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>{showRightPanel ? "Fokus Penuh" : "Panel AI"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Laci Outline (Daftar Isi # / ## / ###) */}
      {workspaceMode && wsDrawer === "outline" && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="mb-2.5 flex items-center justify-between">
            <h3 className="text-sm font-bold">Daftar Isi Notebook (Heading #, ##, ###)</h3>
            <span className="font-mono text-[11px] text-[var(--text-secondary)]">{outlineItems.length} bagian</span>
          </div>
          {outlineItems.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">
              Tambahkan sel Markdown dengan heading seperti <code># Judul</code>, <code>## Subbab</code>, atau <code>### Langkah 1</code> untuk memunculkan navigasi otomatis.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2 lg:grid-cols-3">
              {outlineItems.map((item, i) => (
                <button
                  key={`${item.cellId}-${i}`}
                  type="button"
                  onClick={() => {
                    setActiveCellId(item.cellId);
                    document.getElementById(`nb-cell-${item.cellId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
                  }}
                  style={{ paddingLeft: `${(item.level - 1) * 10 + 10}px` }}
                  className="truncate rounded-lg border border-transparent bg-[var(--bg-canvas)] py-1.5 pr-2.5 text-left text-xs hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
                >
                  <span className="mr-1.5 font-mono text-[10px] text-[var(--accent)]">{"#".repeat(item.level)}</span>
                  <span className={item.level === 1 ? "font-bold" : "font-medium"}>{item.text}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Laci Gambar Workspace (Impor Gambar & Sisip ke Sel Python PIL/OpenCV atau Markdown) */}
      {workspaceMode && wsDrawer === "images" && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold">Galeri Gambar Workspace ({workspaceImages.length})</h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Impor gambar baru (kompres WebP otomatis) lalu sisipkan langsung sebagai kode Python PIL/OpenCV atau gambar Markdown.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                mdUploadTargetCellRef.current = "";
                mdImageInputRef.current?.click();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Impor Gambar Baru</span>
            </button>
          </div>
          {workspaceImages.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">
              Belum ada gambar di Workspace. Klik <b>Impor Gambar Baru</b> di atas (mendukung PNG, JPG, WebP, GIF, BMP maks 5 MB).
            </p>
          ) : (
            <div className="grid max-h-72 grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
              {workspaceImages.map((img) => (
                <div key={img.path} className="flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={img.record.data_url}
                      alt={img.path}
                      className="h-12 w-12 shrink-0 rounded border border-[var(--border-subtle)] object-cover bg-white"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs font-semibold">{img.path}</p>
                      <p className="font-mono text-[10px] text-[var(--text-secondary)]">
                        {img.record.width}x{img.record.height} · {(img.record.compressed_bytes / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        addCell("code", buildPythonImageLoaderSnippet(img.path, img.record), activeCellId);
                        setWsDrawer(null);
                      }}
                      className="rounded bg-[var(--accent)] px-2 py-0.5 text-[11px] font-semibold text-white cursor-pointer"
                    >
                      + Sel Kode PIL
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        addCell("markdown", `### ${img.path}\n\n![${img.path}](${img.path})`, activeCellId);
                        setWsDrawer(null);
                      }}
                      className="rounded border border-[var(--border-subtle)] px-2 py-0.5 text-[11px] font-semibold hover:border-[var(--accent)] cursor-pointer"
                    >
                      + Sel Markdown
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Laci Variabel / Data Lebar Penuh Khusus Mode Workspace (Anti Sempit) */}
      {workspaceMode && wsDrawer === "vars" && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold">Variable Inspector Live ({variables.length})</h3>
            <button
              type="button"
              onClick={() => void refreshVariables()}
              className="rounded border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-semibold hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              Segarkan
            </button>
          </div>
          {variables.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">
              Belum ada variabel di memori kernel. Jalankan minimal satu cell kode untuk melihat variabel hidup.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {variables.map((v) => (
                <div key={v.name} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs">
                  <div className="flex items-center justify-between font-mono">
                    <span className="font-bold text-[var(--accent)]">{v.name}</span>
                    <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px]">
                      {v.type} {v.shape}
                    </span>
                  </div>
                  <p className="mt-1 truncate font-mono text-[11px] text-[var(--text-secondary)]">{v.preview}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {workspaceMode && wsDrawer === "data" && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold">Data Explorer ({datasets.length} Dataset)</h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Klik Sisipkan Cell untuk langsung menambahkan kode pemuat dataset ke notebook aktif.
              </p>
            </div>
          </div>
          <div className="grid max-h-72 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
            {datasets.map((ds) => {
              const snippet =
                ds.format === "parquet"
                  ? `import duckdb\ndf = duckdb.sql("SELECT * FROM read_parquet('${ds.path}') LIMIT 10000").df()\ndf.head()`
                  : ds.format === "tsv"
                  ? `import pandas as pd\ndf = pd.read_csv(ROOT / '${ds.path}', sep='\\t', header=None, names=['label', 'text'])\ndf.head()`
                  : `import pandas as pd\ndf = pd.read_csv(ROOT / '${ds.path}')\ndf.head()`;
              return (
                <div key={ds.id} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
                  <p className="truncate text-xs font-semibold">{ds.title}</p>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-[var(--text-secondary)]">{ds.path}</p>
                  <div className="mt-2 flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        addCell("code", snippet, activeCellId);
                        setWsDrawer(null);
                      }}
                      className="rounded bg-[var(--accent)] px-2 py-0.5 text-[11px] font-medium text-white cursor-pointer"
                    >
                      Sisipkan Cell
                    </button>
                    <button
                      type="button"
                      onClick={() => void navigator.clipboard.writeText(ds.path)}
                      className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] px-2 py-0.5 text-[11px] cursor-pointer"
                    >
                      <Copy className="h-3 w-3" />
                      <span>Path</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Split: Penuh 100% di Workspace (AI lewat tombol chat melayang), atau 7/5 lega di Notebook Lab */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className={`space-y-2 ${!workspaceMode && showRightPanel ? "xl:col-span-7" : "xl:col-span-12"}`}>
          {cells.map((cell, idx) => {
            const isActive = cell.id === activeCellId;
            return (
              <div key={cell.id} id={`nb-cell-${cell.id}`} className="group/cell">
                <div
                  onClick={() => setActiveCellId(cell.id)}
                  className={`rounded-xl border p-3.5 transition ${
                    isActive
                      ? "border-[var(--accent)] bg-[var(--bg-surface)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-[var(--text-secondary)]">
                        {cell.cell_type === "code" ? `[${cell.execution_count ?? " "}]` : "MD"}
                      </span>
                      {cell.cell_type === "code" && (
                        <button
                          type="button"
                          disabled={cell.running}
                          onClick={(e) => {
                            e.stopPropagation();
                            void executeCell(cell.id);
                          }}
                          className="inline-flex items-center gap-1 rounded-md bg-[var(--accent)] px-2.5 py-1 font-semibold text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
                        >
                          <Play className="h-3 w-3" />
                          <span>{cell.running ? "Menjalankan..." : "Run (Shift+Enter)"}</span>
                        </button>
                      )}
                      {cell.elapsed_ms !== undefined && (
                        <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                          {cell.elapsed_ms < 1000 ? `${cell.elapsed_ms} ms` : `${(cell.elapsed_ms / 1000).toFixed(2)} dtk`}
                        </span>
                      )}
                      {cell.cell_type === "code" && cell.outputs.length > 0 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setCells((prev) =>
                              prev.map((c) => (c.id === cell.id ? { ...c, outputCollapsed: !c.outputCollapsed } : c))
                            );
                          }}
                          className="inline-flex items-center gap-0.5 rounded border border-[var(--border-subtle)] px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                          title="Lipat atau tampilkan output sel"
                        >
                          {cell.outputCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                          <span>{cell.outputCollapsed ? "Output" : "Lipat"}</span>
                        </button>
                      )}
                      {cell.cell_type === "markdown" && (
                        <button
                          type="button"
                          onClick={() =>
                            setCells((prev) =>
                              prev.map((c) => (c.id === cell.id ? { ...c, editingMd: !c.editingMd } : c))
                            )
                          }
                          className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] px-2 py-0.5 text-[11px] hover:bg-[var(--bg-subtle)] cursor-pointer"
                        >
                          <Eye className="h-3 w-3" />
                          <span>{cell.editingMd ? "Render (Shift+Enter)" : "Edit Teks"}</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1 text-[var(--text-secondary)]">
                      {cell.cell_type === "code" && (
                        <button
                          type="button"
                          onClick={() => {
                            const prompt = `Jelaskan kode cell berikut baris per baris (definisi, analogi, fungsi, dan potensi kesalahannya):\n\n\`\`\`python\n${cell.source}\n\`\`\``;
                            if (workspaceMode || !showRightPanel) {
                              openFloatingAiWithPrompt({ text: prompt, mode: "guide" });
                            } else {
                              setRightTab("ai");
                              setAiTrigger({ text: prompt, mode: "guide", nonce: Date.now() });
                            }
                          }}
                          className="rounded border border-[var(--border-subtle)] px-2 py-0.5 text-[11px] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
                        >
                          Jelaskan AI
                        </button>
                      )}
                      <button type="button" onClick={() => duplicateCell(idx)} className="rounded p-1 hover:bg-[var(--bg-subtle)] cursor-pointer" title="Duplikasi sel">
                        <CopyPlus className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => moveCell(idx, -1)} className="rounded p-1 hover:bg-[var(--bg-subtle)] cursor-pointer" title="Geser atas">
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => moveCell(idx, 1)} className="rounded p-1 hover:bg-[var(--bg-subtle)] cursor-pointer" title="Geser bawah">
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => deleteCell(cell.id)} className="rounded p-1 hover:text-rose-500 cursor-pointer" title="Hapus cell">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {cell.cell_type === "markdown" ? (
                    cell.editingMd ? (
                      <div className="space-y-2">
                        {/* Toolbar Markdown Lengkap */}
                        <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-[11px]">
                          <div className="flex flex-wrap items-center gap-1">
                            {[
                              { label: "H1", title: "Heading 1 (#)", tok: "# Judul Utama" },
                              { label: "H2", title: "Heading 2 (##)", tok: "## Subjudul" },
                              { label: "H3", title: "Heading 3 (###)", tok: "### Bagian" },
                              { label: "B", title: "Tebal", tok: "**teks tebal**" },
                              { label: "I", title: "Miring", tok: "*teks miring*" },
                              { label: "</>", title: "Blok Kode", tok: "\n```python\nprint('halo')\n```" },
                              { label: "LaTeX", title: "Rumus Matematika", tok: "$$y = mx + b$$" },
                              { label: "• List", title: "Daftar Poin", tok: "* Poin pertama\n* Poin kedua" },
                              { label: "☑ Task", title: "Checklist", tok: "- [x] Selesai\n- [ ] Berikutnya" },
                            ].map((btn) => (
                              <button
                                key={btn.label}
                                type="button"
                                title={btn.title}
                                onClick={() => appendMarkdownToken(cell.id, btn.tok)}
                                className="rounded border border-transparent px-1.5 py-0.5 font-mono font-semibold hover:border-[var(--accent)] hover:bg-[var(--bg-surface)] hover:text-[var(--accent)] cursor-pointer"
                              >
                                {btn.label}
                              </button>
                            ))}
                            <button
                              type="button"
                              title="Unggah & sisipkan gambar ke sel Markdown"
                              onClick={() => {
                                mdUploadTargetCellRef.current = cell.id;
                                mdImageInputRef.current?.click();
                              }}
                              className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-semibold hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
                            >
                              <ImageIcon className="h-3 w-3" />
                              <span>+ Gambar</span>
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => setMdSplitPreview((v) => !v)}
                            className="rounded border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] font-semibold hover:border-[var(--accent)] cursor-pointer"
                          >
                            {mdSplitPreview ? "Tutup Live Preview" : "Live Preview"}
                          </button>
                        </div>

                        <div className={`grid gap-3 ${mdSplitPreview ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"}`}>
                          <textarea
                            autoFocus
                            value={cell.source}
                            onChange={(e) => {
                              setCells((prev) => prev.map((c) => (c.id === cell.id ? { ...c, source: e.target.value } : c)));
                              setIsModified(true);
                            }}
                            onKeyDown={(e) => {
                              if (e.shiftKey && e.key === "Enter") {
                                e.preventDefault();
                                setCells((prev) => prev.map((c) => (c.id === cell.id ? { ...c, editingMd: false } : c)));
                                const nextCell = cells[idx + 1];
                                if (nextCell) setActiveCellId(nextCell.id);
                              }
                            }}
                            placeholder="Tulis Markdown di sini (#, ##, ###, **tebal**, $$rumus$$, ![gambar](nama.webp))... Tekan Shift+Enter untuk render."
                            rows={Math.max(4, cell.source.split("\n").length + 1)}
                            className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 font-mono text-xs leading-relaxed outline-none focus:border-[var(--accent)]"
                          />
                          {mdSplitPreview && (
                            <div className="min-h-[104px] rounded-md border border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-3">
                              <MarkdownViewer content={cell.source} workspaceImages={workspaceImageLookup} />
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div
                        onDoubleClick={() =>
                          setCells((prev) => prev.map((c) => (c.id === cell.id ? { ...c, editingMd: true } : c)))
                        }
                        title="Klik dua kali untuk mengedit teks Markdown"
                        className="cursor-text rounded-md transition hover:bg-[var(--bg-subtle)]/35 px-1 py-0.5"
                      >
                        <MarkdownViewer content={cell.source} workspaceImages={workspaceImageLookup} />
                      </div>
                    )
                  ) : (
                    <>
                      <CodeCellEditor
                        value={cell.source}
                        onChange={(val) => {
                          setCells((prev) => prev.map((c) => (c.id === cell.id ? { ...c, source: val } : c)));
                          setIsModified(true);
                        }}
                        language="python"
                        onRunShortcut={() => void executeCell(cell.id)}
                      />
                      {!cell.outputCollapsed && (
                        <CellOutputRenderer
                          outputs={cell.outputs}
                          onDebugError={(errTxt) => {
                            const prompt = `Cell ini mengalami error. Jelaskan akar penyebabnya dan tuliskan kode perbaikan yang benar.\n\nKode:\n\`\`\`python\n${cell.source}\n\`\`\`\n\nError:\n\`\`\`text\n${errTxt}\n\`\`\``;
                            if (workspaceMode || !showRightPanel) {
                              openFloatingAiWithPrompt({ text: prompt, mode: "debug" });
                            } else {
                              setRightTab("ai");
                              setAiTrigger({ text: prompt, mode: "debug", nonce: Date.now() });
                            }
                          }}
                        />
                      )}
                    </>
                  )}
                </div>

                {/* Tombol Sisip Cepat + Code / + Markdown di antara sel */}
                <div className="my-1 flex items-center justify-center gap-2 opacity-60 transition hover:opacity-100 group-hover/cell:opacity-100">
                  <div className="h-px flex-1 bg-[var(--border-subtle)]/60" />
                  <button
                    type="button"
                    onClick={() => addCell("code", "", cell.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
                  >
                    <Plus className="h-2.5 w-2.5" />
                    <span>Code</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => addCell("markdown", "### Subjudul Baru\nTulis penjelasan di sini.", cell.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
                  >
                    <Plus className="h-2.5 w-2.5" />
                    <span>Text (Markdown)</span>
                  </button>
                  <div className="h-px flex-1 bg-[var(--border-subtle)]/60" />
                </div>
              </div>
            );
          })}

          {quizQuestions.length > 0 && (
            <div className="pt-4">
              <QuizWidget
                quizId={`nb:${relPath}`}
                title={`Kuis Evaluasi Notebook: ${title}`}
                questions={quizQuestions}
                onAskAi={(prompt) => {
                  setRightTab("ai");
                  setAiTrigger({ text: prompt, mode: "guide", nonce: Date.now() });
                }}
              />
            </div>
          )}
        </div>

        {/* Kaggle Style Right Panel (Lebar Lega 5 Kolom di Notebook Lab, Disembunyikan di Workspace agar tidak sempit) */}
        {!workspaceMode && showRightPanel && (
        <aside className="xl:col-span-5">
          <div className="sticky top-32 space-y-3">
            <div className="grid grid-cols-3 gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 text-xs">
              <button
                type="button"
                onClick={() => setRightTab("ai")}
                className={`inline-flex items-center justify-center gap-1 rounded-lg py-1.5 font-semibold cursor-pointer ${
                  rightTab === "ai" ? "bg-[var(--accent)] text-white" : "text-[var(--text-secondary)]"
                }`}
              >
                <Bot className="h-3.5 w-3.5" />
                <span>AI Tutor</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setRightTab("vars");
                  void refreshVariables();
                }}
                className={`inline-flex items-center justify-center gap-1 rounded-lg py-1.5 font-semibold cursor-pointer ${
                  rightTab === "vars" ? "bg-[var(--accent)] text-white" : "text-[var(--text-secondary)]"
                }`}
              >
                <Variable className="h-3.5 w-3.5" />
                <span>Variabel ({variables.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setRightTab("data")}
                className={`inline-flex items-center justify-center gap-1 rounded-lg py-1.5 font-semibold cursor-pointer ${
                  rightTab === "data" ? "bg-[var(--accent)] text-white" : "text-[var(--text-secondary)]"
                }`}
              >
                <Database className="h-3.5 w-3.5" />
                <span>Data ({datasets.length})</span>
              </button>
            </div>

            {rightTab === "ai" && (
              <AiAssistantPanel
                title="AI Tutor & Code Writer"
                compact
                activeContext={{
                  page: "Notebook Workbench",
                  notebook: relPath,
                  cell_code: activeCell?.source || "",
                  cell_error: lastErrorObj ? `${lastErrorObj.ename}: ${lastErrorObj.evalue}` : "",
                }}
                externalPrompt={aiTrigger}
                onInsertCode={(code) => addCell("code", code, activeCellId)}
                quickPrompts={[
                  { label: "Jelaskan cell aktif", prompt: "Jelaskan fungsi kode di cell yang sedang saya pilih baris per baris.", mode: "guide" },
                  { label: "Tulis latihan baru", prompt: "Buatkan satu cell kode latihan variasi baru menggunakan dataset yang dipakai notebook ini.", mode: "code" },
                  { label: "Saran peningkatan", prompt: "Beri 2 saran peningkatan analisis atau model untuk notebook ini.", mode: "guide" },
                ]}
              />
            )}

            {rightTab === "vars" && (
              <div className="h-[640px] overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-bold">Variable Inspector Live</h3>
                  <button
                    type="button"
                    onClick={() => void refreshVariables()}
                    className="rounded border border-[var(--border-subtle)] px-2 py-1 text-xs hover:bg-[var(--bg-subtle)] cursor-pointer"
                  >
                    Segarkan
                  </button>
                </div>
                {variables.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)]">
                    Belum ada variabel di memori kernel. Jalankan minimal satu cell kode di sebelah kiri untuk melihat variabel hidup.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {variables.map((v) => (
                      <div key={v.name} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs">
                        <div className="flex items-center justify-between font-mono">
                          <span className="font-bold text-[var(--accent)]">{v.name}</span>
                          <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px]">
                            {v.type} {v.shape}
                          </span>
                        </div>
                        <p className="mt-1 truncate font-mono text-[11px] text-[var(--text-secondary)]">{v.preview}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {rightTab === "data" && (
              <div className="h-[640px] overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <h3 className="mb-2 text-sm font-bold">Data Explorer ({datasets.length} Dataset)</h3>
                <p className="mb-3 text-xs text-[var(--text-secondary)]">
                  Klik Sisipkan untuk langsung menambah cell pemuat dataset ke notebook aktif.
                </p>
                <div className="space-y-2">
                  {datasets.map((ds) => {
                    const snippet =
                      ds.format === "parquet"
                        ? `import duckdb\ndf = duckdb.sql("SELECT * FROM read_parquet('${ds.path}') LIMIT 10000").df()\ndf.head()`
                        : ds.format === "tsv"
                          ? `import pandas as pd\ndf = pd.read_csv(ROOT / '${ds.path}', sep='\\t', header=None, names=['label', 'text'])\ndf.head()`
                          : `import pandas as pd\ndf = pd.read_csv(ROOT / '${ds.path}')\ndf.head()`;
                    return (
                      <div key={ds.id} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
                        <p className="text-xs font-semibold">{ds.title}</p>
                        <p className="mt-0.5 truncate font-mono text-[11px] text-[var(--text-secondary)]">{ds.path}</p>
                        <div className="mt-2 flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => addCell("code", snippet, activeCellId)}
                            className="rounded bg-[var(--accent)] px-2 py-0.5 text-[11px] font-medium text-white cursor-pointer"
                          >
                            Sisipkan Cell
                          </button>
                          <button
                            type="button"
                            onClick={() => void navigator.clipboard.writeText(ds.path)}
                            className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] px-2 py-0.5 text-[11px] cursor-pointer"
                          >
                            <Copy className="h-3 w-3" />
                            <span>Path</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </aside>
        )}
      </div>
    </div>
  );
}
