"use client";

import { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Code2,
  Download,
  FileCode2,
  FilePlus2,
  FileText,
  Folder,
  FolderOpen,
  FolderPlus,
  Play,
  Save,
  Trash2,
} from "lucide-react";
import { getBackendUrl, probeBackendHealth } from "@/lib/backend-client";
import { runPyodideCell, type CellOutput } from "@/lib/pyodide-runner";
import { CodeCellEditor } from "./CodeCellEditor";
import { CellOutputRenderer } from "./CellOutputRenderer";
import { KaggleNotebookWorkbench } from "./KaggleNotebookWorkbench";

export interface WorkspaceNode {
  type: "folder" | "file";
  name: string;
  path: string;
  ext?: string;
  size?: number;
  children?: WorkspaceNode[];
}

interface LocalWorkspaceStore {
  folders: string[];
  files: Record<string, string>;
}

const LOCAL_WS_KEY = "ds_personal_workspace_v1";

type NbTemplateId = "blank" | "eda" | "ml" | "pcd" | "dl";

function buildNotebookTemplate(title: string, tpl: NbTemplateId): Record<string, unknown> {
  const mkMd = (text: string) => ({
    cell_type: "markdown",
    metadata: {},
    source: text.split("\n").map((l, i, arr) => (i < arr.length - 1 ? `${l}\n` : l)),
  });
  const mkCode = (code: string) => ({
    cell_type: "code",
    execution_count: null,
    metadata: {},
    outputs: [],
    source: code.split("\n").map((l, i, arr) => (i < arr.length - 1 ? `${l}\n` : l)),
  });

  const presets: Record<NbTemplateId, Array<Record<string, unknown>>> = {
    blank: [
      mkMd(`# ${title}\n\nTulis catatan eksperimen dan kode Python kamu di sini.`),
      mkCode(`import numpy as np\nimport pandas as pd\n\nprint("Halo dari Workspace Pribadi! NumPy:", np.__version__)`),
    ],
    eda: [
      mkMd(`# ${title} (Template EDA & Pandas)`),
      mkCode(
        `import pandas as pd\nimport matplotlib.pyplot as plt\nfrom pathlib import Path\n\nROOT = Path.cwd()\ndf = pd.read_csv(ROOT / "data/raw/titanic.csv")\nprint("Shape:", df.shape)\ndf.head()`
      ),
      mkCode(`df.describe(include="all").T.head(10)`),
    ],
    ml: [
      mkMd(`# ${title} (Template ML Klasifikasi & CV 5 Fold)`),
      mkCode(
        `from sklearn.datasets import load_breast_cancer\nfrom sklearn.model_selection import StratifiedKFold, cross_val_score\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.ensemble import RandomForestClassifier\n\nX, y = load_breast_cancer(return_X_y=True)\ncv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)\nmodel = Pipeline([("sc", StandardScaler()), ("clf", RandomForestClassifier(n_estimators=150, random_state=42))])\nprint("ROC AUC 5 fold:", round(cross_val_score(model, X, y, cv=cv, scoring="roc_auc").mean(), 4))`
      ),
    ],
    pcd: [
      mkMd(`# ${title} (Template Pengolahan Citra Digital)`),
      mkCode(
        `import numpy as np\nimport matplotlib.pyplot as plt\nfrom pathlib import Path\nfrom PIL import Image\nfrom scipy import ndimage\n\nROOT = Path.cwd()\nim = Image.open(ROOT / "data/images_pcd/pcd_samples/01_geometri_warna.png")\narr = np.array(im)\ngray = (0.299 * arr[:,:,0] + 0.587 * arr[:,:,1] + 0.114 * arr[:,:,2])\nedges = np.hypot(ndimage.sobel(gray, axis=1), ndimage.sobel(gray, axis=0))\n\nfig, ax = plt.subplots(1, 2, figsize=(8, 3.5))\nax[0].imshow(arr); ax[0].set_title("Citra Asli"); ax[0].axis("off")\nax[1].imshow(edges, cmap="magma"); ax[1].set_title("Tepi Sobel"); ax[1].axis("off")\nplt.tight_layout(); plt.show()`
      ),
    ],
    dl: [
      mkMd(`# ${title} (Template Deep Learning & PyTorch)`),
      mkCode(
        `import numpy as np\ntry:\n    import torch, torch.nn as nn\n    print("PyTorch:", torch.__version__, "| CUDA:", torch.cuda.is_available())\n    net = nn.Sequential(nn.Linear(16, 32), nn.ReLU(), nn.Linear(32, 2))\n    x = torch.randn(8, 16)\n    print("Output shape:", tuple(net(x).shape))\nexcept ImportError:\n    print("Mode Browser WASM: nyalakan Docker lokal untuk melatih model PyTorch penuh.")`
      ),
    ],
  };

  return {
    cells: presets[tpl] || presets.blank,
    metadata: {
      kernelspec: { display_name: "Python 3", language: "python", name: "python3" },
      language_info: { name: "python", version: "3.13" },
    },
    nbformat: 4,
    nbformat_minor: 5,
  };
}

function defaultLocalStore(): LocalWorkspaceStore {
  const starterNb = buildNotebookTemplate("Eksperimen Pertama Saya", "ml");
  return {
    folders: ["eksperimen-ml", "eksperimen-cv"],
    files: {
      "eksperimen-ml/latihan_model.ipynb": JSON.stringify(starterNb, null, 2),
      "eksperimen-cv/cek_gambar.py": `from pathlib import Path\nfrom PIL import Image\n\nROOT = Path.cwd()\nim = Image.open(ROOT / "data/images_pcd/pcd_samples/01_geometri_warna.png")\nprint("Ukuran gambar:", im.size, "| Mode:", im.mode)\n`,
    },
  };
}

function readLocalStore(): LocalWorkspaceStore {
  if (typeof window === "undefined") return defaultLocalStore();
  try {
    const raw = window.localStorage.getItem(LOCAL_WS_KEY);
    if (!raw) {
      const def = defaultLocalStore();
      window.localStorage.setItem(LOCAL_WS_KEY, JSON.stringify(def));
      return def;
    }
    return JSON.parse(raw) as LocalWorkspaceStore;
  } catch {
    return defaultLocalStore();
  }
}

function saveLocalStore(store: LocalWorkspaceStore): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LOCAL_WS_KEY, JSON.stringify(store));
}

function buildTreeFromLocalStore(store: LocalWorkspaceStore): WorkspaceNode[] {
  const rootMap = new Map<string, WorkspaceNode>();

  const ensureFolder = (folderPath: string): WorkspaceNode => {
    const clean = folderPath.replace(/^\/+|\/+$/g, "");
    if (rootMap.has(clean)) return rootMap.get(clean)!;
    const parts = clean.split("/");
    const node: WorkspaceNode = {
      type: "folder",
      name: parts[parts.length - 1],
      path: clean,
      children: [],
    };
    rootMap.set(clean, node);
    if (parts.length > 1) {
      const parent = ensureFolder(parts.slice(0, -1).join("/"));
      if (!parent.children!.some((c) => c.path === node.path)) {
        parent.children!.push(node);
      }
    }
    return node;
  };

  for (const f of store.folders) {
    if (f.trim()) ensureFolder(f);
  }

  const topFiles: WorkspaceNode[] = [];
  for (const [fpath, content] of Object.entries(store.files)) {
    const clean = fpath.replace(/^\/+|\/+$/g, "");
    const parts = clean.split("/");
    const name = parts[parts.length - 1];
    const extIdx = name.lastIndexOf(".");
    const fileNode: WorkspaceNode = {
      type: "file",
      name,
      path: clean,
      ext: extIdx >= 0 ? name.slice(extIdx).toLowerCase() : "",
      size: content.length,
    };
    if (parts.length > 1) {
      const parent = ensureFolder(parts.slice(0, -1).join("/"));
      parent.children!.push(fileNode);
    } else {
      topFiles.push(fileNode);
    }
  }

  const topFolders = [...rootMap.values()].filter((n) => !n.path.includes("/"));
  const sortRec = (nodes: WorkspaceNode[]) => {
    nodes.sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : a.type === "folder" ? -1 : 1));
    for (const n of nodes) if (n.children) sortRec(n.children);
  };
  const allTop = [...topFolders, ...topFiles];
  sortRec(allTop);
  return allTop;
}

export function WorkspaceHub({ datasets }: { datasets: Array<{ id: string; title: string; path: string; format: string; rows?: number }> }) {
  const [hasFastApi, setHasFastApi] = useState(false);
  const [tree, setTree] = useState<WorkspaceNode[]>([]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ "eksperimen-ml": true, "eksperimen-cv": true });
  const [selectedFolder, setSelectedFolder] = useState<string>("");

  const [activeFilePath, setActiveFilePath] = useState<string>("");
  const [activeFileExt, setActiveFileExt] = useState<string>("");
  const [activeTextContent, setActiveTextContent] = useState<string>("");
  const [activeNotebookObj, setActiveNotebookObj] = useState<Record<string, unknown> | null>(null);
  const [scriptOutputs, setScriptOutputs] = useState<CellOutput[]>([]);
  const [runningScript, setRunningScript] = useState(false);
  const [feedback, setFeedback] = useState("");

  // Modal buat item baru
  const [createMode, setCreateMode] = useState<null | "folder" | "notebook" | "file">(null);
  const [newName, setNewName] = useState("");
  const [nbTemplate, setNbTemplate] = useState<NbTemplateId>("ml");

  const flash = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(""), 2500);
  };

  const refreshTree = async (useFastApi?: boolean) => {
    const online = useFastApi ?? hasFastApi;
    if (online) {
      try {
        const res = await fetch(`${getBackendUrl()}/api/workspace/tree`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          const items: WorkspaceNode[] = data.items || [];
          if (items.length === 0) {
            // Inisialisasi contoh awal pada disk Docker saat kosong
            const def = defaultLocalStore();
            for (const f of def.folders) {
              await fetch(`${getBackendUrl()}/api/workspace/folder`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ path: f }),
              });
            }
            for (const [p, c] of Object.entries(def.files)) {
              await fetch(`${getBackendUrl()}/api/workspace/file`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ path: p, content: c }),
              });
            }
            const res2 = await fetch(`${getBackendUrl()}/api/workspace/tree`, { cache: "no-store" });
            if (res2.ok) {
              const d2 = await res2.json();
              setTree(d2.items || []);
              return;
            }
          }
          setTree(items);
          return;
        }
      } catch {
        setHasFastApi(false);
      }
    }
    const store = readLocalStore();
    setTree(buildTreeFromLocalStore(store));
  };

  const openFile = async (fpath: string, useFastApi?: boolean) => {
    const online = useFastApi ?? hasFastApi;
    setScriptOutputs([]);
    if (online) {
      try {
        const res = await fetch(`${getBackendUrl()}/api/workspace/file?path=${encodeURIComponent(fpath)}`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setActiveFilePath(data.path);
          setActiveFileExt(data.ext);
          setActiveTextContent(data.content || "");
          setActiveNotebookObj(data.ext === ".ipynb" ? data.notebook : null);
          return;
        }
      } catch {
        setHasFastApi(false);
      }
    }
    const store = readLocalStore();
    const content = store.files[fpath] ?? "";
    const ext = fpath.includes(".") ? fpath.slice(fpath.lastIndexOf(".")).toLowerCase() : "";
    setActiveFilePath(fpath);
    setActiveFileExt(ext);
    setActiveTextContent(content);
    if (ext === ".ipynb") {
      try {
        setActiveNotebookObj(JSON.parse(content));
      } catch {
        setActiveNotebookObj(buildNotebookTemplate(fpath, "blank"));
      }
    } else {
      setActiveNotebookObj(null);
    }
  };

  useEffect(() => {
    (async () => {
      const h = await probeBackendHealth(1200);
      setHasFastApi(h.ok);
      await refreshTree(h.ok);
      await openFile("eksperimen-ml/latihan_model.ipynb", h.ok);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreateSubmit = async () => {
    const raw = newName.trim().replace(/^\/+|\/+$/g, "");
    if (!raw) return;
    const prefix = selectedFolder ? `${selectedFolder}/` : "";

    if (createMode === "folder") {
      const fullPath = `${prefix}${raw}`;
      if (hasFastApi) {
        try {
          await fetch(`${getBackendUrl()}/api/workspace/folder`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ path: fullPath }),
          });
        } catch {
          setHasFastApi(false);
        }
      }
      const store = readLocalStore();
      if (!store.folders.includes(fullPath)) store.folders.push(fullPath);
      saveLocalStore(store);
      setExpanded((prev) => ({ ...prev, [fullPath]: true, ...(selectedFolder ? { [selectedFolder]: true } : {}) }));
      await refreshTree();
      flash(`Folder ${fullPath} dibuat.`);
    } else if (createMode === "notebook") {
      const fname = raw.endsWith(".ipynb") ? raw : `${raw}.ipynb`;
      const fullPath = `${prefix}${fname}`;
      const nbObj = buildNotebookTemplate(fname.replace(/\.ipynb$/, ""), nbTemplate);
      const nbStr = JSON.stringify(nbObj, null, 2);

      if (hasFastApi) {
        try {
          await fetch(`${getBackendUrl()}/api/workspace/file`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ path: fullPath, content: nbStr }),
          });
        } catch {
          setHasFastApi(false);
        }
      }
      const store = readLocalStore();
      if (selectedFolder && !store.folders.includes(selectedFolder)) store.folders.push(selectedFolder);
      store.files[fullPath] = nbStr;
      saveLocalStore(store);
      if (selectedFolder) setExpanded((prev) => ({ ...prev, [selectedFolder]: true }));
      await refreshTree();
      await openFile(fullPath);
      flash(`Notebook ${fname} dibuat dan siap dijalankan.`);
    } else if (createMode === "file") {
      const fname = raw.includes(".") ? raw : `${raw}.py`;
      const fullPath = `${prefix}${fname}`;
      const initial = fname.endsWith(".py")
        ? `# Skrip Python: ${fname}\nimport numpy as np\nimport pandas as pd\n\nprint("Skrip ${fname} berjalan sukses!")\n`
        : fname.endsWith(".sql")
          ? `-- Query SQL: ${fname}\nSELECT * FROM titanic LIMIT 10;\n`
          : `# ${fname}\n\nCatatan eksperimen...\n`;

      if (hasFastApi) {
        try {
          await fetch(`${getBackendUrl()}/api/workspace/file`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ path: fullPath, content: initial }),
          });
        } catch {
          setHasFastApi(false);
        }
      }
      const store = readLocalStore();
      if (selectedFolder && !store.folders.includes(selectedFolder)) store.folders.push(selectedFolder);
      store.files[fullPath] = initial;
      saveLocalStore(store);
      if (selectedFolder) setExpanded((prev) => ({ ...prev, [selectedFolder]: true }));
      await refreshTree();
      await openFile(fullPath);
      flash(`File ${fname} berhasil dibuat.`);
    }

    setCreateMode(null);
    setNewName("");
  };

  const handleSaveTextFile = async () => {
    if (!activeFilePath) return;
    if (hasFastApi) {
      try {
        await fetch(`${getBackendUrl()}/api/workspace/file`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ path: activeFilePath, content: activeTextContent }),
        });
      } catch {
        setHasFastApi(false);
      }
    }
    const store = readLocalStore();
    store.files[activeFilePath] = activeTextContent;
    saveLocalStore(store);
    flash("Berkas tersimpan.");
  };

  const handleRunPythonScript = async () => {
    setRunningScript(true);
    setScriptOutputs([]);
    try {
      const h = await probeBackendHealth(1200);
      setHasFastApi(h.ok);
      if (h.ok) {
        try {
          const res = await fetch(`${getBackendUrl()}/api/kernel/execute`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ session_id: `ws-${activeFilePath}`, code: activeTextContent }),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json();
          setScriptOutputs(data.outputs || []);
          return;
        } catch {
          setHasFastApi(false);
        }
      }
      const pyRes = await runPyodideCell(activeTextContent);
      setScriptOutputs(pyRes.outputs);
    } catch (err) {
      setScriptOutputs([{ output_type: "error", ename: "ExecError", evalue: String(err), traceback: [] }]);
    } finally {
      setRunningScript(false);
    }
  };

  const handleDeleteNode = async (node: WorkspaceNode) => {
    if (hasFastApi) {
      try {
        await fetch(`${getBackendUrl()}/api/workspace/item?path=${encodeURIComponent(node.path)}`, { method: "DELETE" });
      } catch {
        setHasFastApi(false);
      }
    }
    const store = readLocalStore();
    if (node.type === "folder") {
      store.folders = store.folders.filter((f) => f !== node.path && !f.startsWith(`${node.path}/`));
      for (const k of Object.keys(store.files)) {
        if (k.startsWith(`${node.path}/`)) delete store.files[k];
      }
      if (selectedFolder === node.path) setSelectedFolder("");
    } else {
      delete store.files[node.path];
    }
    saveLocalStore(store);
    if (activeFilePath === node.path || activeFilePath.startsWith(`${node.path}/`)) {
      setActiveFilePath("");
      setActiveNotebookObj(null);
      setActiveTextContent("");
    }
    await refreshTree();
    flash(`Item ${node.name} dihapus.`);
  };

  const handleDownloadActive = () => {
    if (!activeFilePath) return;
    const blob = new Blob([activeTextContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = activeFilePath.split("/").pop() || "file.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderTree = (nodes: WorkspaceNode[], depth = 0) =>
    nodes.map((node) => {
      const isOpen = Boolean(expanded[node.path]);
      const isSelFolder = node.type === "folder" && selectedFolder === node.path;
      const isSelFile = node.type === "file" && activeFilePath === node.path;

      return (
        <div key={node.path}>
          <div
            style={{ paddingLeft: `${depth * 14 + 8}px` }}
            onClick={() => {
              if (node.type === "folder") {
                setExpanded((prev) => ({ ...prev, [node.path]: !prev[node.path] }));
                setSelectedFolder((prev) => (prev === node.path ? "" : node.path));
              } else {
                void openFile(node.path);
              }
            }}
            className={`group flex items-center justify-between gap-1.5 rounded-lg py-1.5 pr-2 text-xs transition cursor-pointer ${
              isSelFile || isSelFolder
                ? "bg-[var(--accent)]/12 font-semibold text-[var(--accent)]"
                : "text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            <div className="flex min-w-0 items-center gap-1.5">
              {node.type === "folder" ? (
                <>
                  {isOpen ? <ChevronDown className="h-3.5 w-3.5 shrink-0" /> : <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
                  {isOpen ? <FolderOpen className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" /> : <Folder className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />}
                </>
              ) : node.ext === ".ipynb" ? (
                <Code2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
              ) : node.ext === ".py" ? (
                <FileCode2 className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
              ) : (
                <FileText className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
              )}
              <span className="truncate">{node.name}</span>
            </div>
            <button
              type="button"
              title="Hapus"
              onClick={(e) => {
                e.stopPropagation();
                void handleDeleteNode(node);
              }}
              className="rounded p-0.5 text-[var(--text-secondary)] opacity-0 hover:text-rose-500 group-hover:opacity-100 cursor-pointer"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
          {node.type === "folder" && isOpen && node.children && <div>{renderTree(node.children, depth + 1)}</div>}
        </div>
      );
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Workspace Pribadi, Folder & Pembuat Notebook</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Buat folder proyek, notebook Python baru (.ipynb), dan skrip model (.py) lalu jalankan langsung dengan GPU lokal atau Browser WASM.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {feedback && (
            <span className="rounded-lg bg-[var(--accent)]/15 px-2.5 py-1 font-semibold text-[var(--accent)]">
              {feedback}
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              setCreateMode("folder");
              setNewName("");
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-semibold hover:border-[var(--accent)] cursor-pointer"
          >
            <FolderPlus className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Folder Baru</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCreateMode("file");
              setNewName("");
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-semibold hover:border-[var(--accent)] cursor-pointer"
          >
            <FilePlus2 className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Skrip Baru (.py)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCreateMode("notebook");
              setNewName("");
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 font-semibold text-white hover:opacity-90 cursor-pointer"
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Notebook Baru (.ipynb)</span>
          </button>
        </div>
      </div>

      {/* Form Pembuatan Folder / Notebook / File */}
      {createMode && (
        <div className="rounded-xl border border-[var(--accent)] bg-[var(--bg-surface)] p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-[200px] flex-1">
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                {createMode === "folder"
                  ? "Nama Folder Baru"
                  : createMode === "notebook"
                    ? "Nama Notebook Baru (.ipynb)"
                    : "Nama File Baru (.py / .sql / .md)"}{" "}
                {selectedFolder ? `(di dalam ${selectedFolder}/)` : "(di root workspace)"}
              </label>
              <input
                autoFocus
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void handleCreateSubmit();
                }}
                placeholder={
                  createMode === "folder"
                    ? "contoh: proyek-cnn-medis"
                    : createMode === "notebook"
                      ? "contoh: eksperimen_xgboost_v2"
                      : "contoh: train_model.py"
                }
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-xs outline-none focus:border-[var(--accent)]"
              />
            </div>

            {createMode === "notebook" && (
              <div className="min-w-[210px]">
                <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Template Starter</label>
                <select
                  value={nbTemplate}
                  onChange={(e) => setNbTemplate(e.target.value as NbTemplateId)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
                >
                  <option value="ml">ML Klasifikasi (CV 5 Fold)</option>
                  <option value="eda">EDA & Pandas (Titanic)</option>
                  <option value="pcd">Pengolahan Citra Digital (PCD)</option>
                  <option value="dl">Deep Learning & PyTorch</option>
                  <option value="blank">Notebook Kosong</option>
                </select>
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCreateMode(null)}
                className="rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => void handleCreateSubmit()}
                className="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Buat Sekarang
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Sidebar Direktori File & Folder */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 xl:col-span-3">
          <div className="mb-2 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2 text-xs">
            <span className="font-bold">Explorer Direktori</span>
            <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
              {hasFastApi ? "Disk Lokal" : "Browser"}
            </span>
          </div>
          {selectedFolder && (
            <div className="mb-2 flex items-center justify-between rounded bg-[var(--bg-canvas)] px-2 py-1 text-[11px]">
              <span className="truncate font-mono text-[var(--accent)]">Folder aktif: {selectedFolder}/</span>
              <button
                type="button"
                onClick={() => setSelectedFolder("")}
                className="text-[10px] underline cursor-pointer"
              >
                Root
              </button>
            </div>
          )}
          <div className="max-h-[640px] space-y-0.5 overflow-y-auto">{renderTree(tree)}</div>
        </div>

        {/* Area Editor & Runner */}
        <div className="xl:col-span-9">
          {!activeFilePath ? (
            <div className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-secondary)]">
              Pilih berkas di Explorer kiri, atau klik <b>Notebook Baru (.ipynb)</b> di atas untuk mulai membuat eksperimen baru.
            </div>
          ) : activeFileExt === ".ipynb" && activeNotebookObj ? (
            <KaggleNotebookWorkbench
              key={activeFilePath}
              relPath={`my-workspace/${activeFilePath}`}
              title={`Workspace: ${activeFilePath}`}
              initialNotebook={activeNotebookObj as unknown as Parameters<typeof KaggleNotebookWorkbench>[0]["initialNotebook"]}
              quizQuestions={[]}
              datasets={datasets}
            />
          ) : (
            <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                <span className="font-mono text-xs font-bold text-[var(--accent)]">{activeFilePath}</span>
                <div className="flex flex-wrap gap-2 text-xs">
                  {activeFileExt === ".py" && (
                    <button
                      type="button"
                      disabled={runningScript}
                      onClick={() => void handleRunPythonScript()}
                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 font-semibold text-white cursor-pointer disabled:opacity-50"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>{runningScript ? "Menjalankan..." : "Jalankan Python"}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleSaveTextFile()}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 font-semibold hover:border-[var(--accent)] cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Simpan</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadActive}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 font-semibold hover:border-[var(--accent)] cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Unduh</span>
                  </button>
                </div>
              </div>
              <CodeCellEditor
                value={activeTextContent}
                onChange={setActiveTextContent}
                language={activeFileExt === ".sql" ? "sql" : "python"}
                minHeight="280px"
                onRunShortcut={activeFileExt === ".py" ? () => void handleRunPythonScript() : undefined}
              />
              <CellOutputRenderer outputs={scriptOutputs} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
