"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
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
  Pencil,
  Play,
  Redo2,
  Save,
  Trash2,
  Undo2,
  Upload,
  X,
} from "lucide-react";
import { AUTH_CHANGE_EVENT, getEffectiveClientId } from "@/lib/auth-client";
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

interface PersonalWorkspaceStore {
  folders: string[];
  files: Record<string, string>;
}

const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB per file
const ALLOWED_EXTS = new Set([".ipynb", ".py", ".sql", ".md", ".txt", ".json", ".csv"]);

type NbTemplateId = "blank" | "eda" | "ml" | "pcd" | "dl";

function getWorkspaceStorageKey(): string {
  const uid = getEffectiveClientId();
  return `zaads_personal_workspace_v2_${uid}`;
}

function emptyWorkspaceStore(): PersonalWorkspaceStore {
  return { folders: [], files: {} };
}

function cloneStore(s: PersonalWorkspaceStore): PersonalWorkspaceStore {
  return {
    folders: [...s.folders],
    files: { ...s.files },
  };
}

function readUserStore(): PersonalWorkspaceStore {
  if (typeof window === "undefined") return emptyWorkspaceStore();
  try {
    const raw = window.localStorage.getItem(getWorkspaceStorageKey());
    if (!raw) return emptyWorkspaceStore();
    const parsed = JSON.parse(raw) as Partial<PersonalWorkspaceStore>;
    return {
      folders: Array.isArray(parsed.folders) ? parsed.folders : [],
      files: parsed.files && typeof parsed.files === "object" ? parsed.files : {},
    };
  } catch {
    return emptyWorkspaceStore();
  }
}

function saveUserStore(store: PersonalWorkspaceStore): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(getWorkspaceStorageKey(), JSON.stringify(store));
  } catch {
    // abaikan jika kuota penuh
  }
}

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

function buildTreeFromStore(store: PersonalWorkspaceStore): WorkspaceNode[] {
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

function getExt(name: string): string {
  const idx = name.lastIndexOf(".");
  return idx >= 0 ? name.slice(idx).toLowerCase() : "";
}

function parseNotebookSafe(content: string, fallbackTitle: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(content);
    if (parsed && typeof parsed === "object" && Array.isArray(parsed.cells)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    // fallback ke template kosong
  }
  return buildNotebookTemplate(fallbackTitle, "blank");
}

export function WorkspaceHub({
  datasets,
}: {
  datasets: Array<{ id: string; title: string; path: string; format: string; rows?: number }>;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [store, setStore] = useState<PersonalWorkspaceStore>(() => emptyWorkspaceStore());
  const [undoStack, setUndoStack] = useState<PersonalWorkspaceStore[]>([]);
  const [redoStack, setRedoStack] = useState<PersonalWorkspaceStore[]>([]);
  const [runtimeBadge, setRuntimeBadge] = useState<string>("Memeriksa...");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [selectedFolder, setSelectedFolder] = useState<string>("");

  const [activeFilePath, setActiveFilePath] = useState<string>("");
  const [activeFileExt, setActiveFileExt] = useState<string>("");
  const [activeTextContent, setActiveTextContent] = useState<string>("");
  const [activeNotebookObj, setActiveNotebookObj] = useState<Record<string, unknown> | null>(null);
  const [notebookRevision, setNotebookRevision] = useState<number>(0);

  const [scriptOutputs, setScriptOutputs] = useState<CellOutput[]>([]);
  const [runningScript, setRunningScript] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  // Modal buat item baru
  const [createMode, setCreateMode] = useState<null | "folder" | "notebook" | "file">(null);
  const [newName, setNewName] = useState("");
  const [nbTemplate, setNbTemplate] = useState<NbTemplateId>("blank");

  // Modal konfirmasi hapus
  const [deleteTarget, setDeleteTarget] = useState<WorkspaceNode | null>(null);

  // Modal ganti nama (rename)
  const [renameTarget, setRenameTarget] = useState<WorkspaceNode | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const flash = useCallback((msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(""), 2800);
  }, []);

  const syncActiveFileWithStore = useCallback(
    (nextStore: PersonalWorkspaceStore, preferredPath?: string) => {
      const target = preferredPath !== undefined ? preferredPath : activeFilePath;
      if (!target || nextStore.files[target] === undefined) {
        setActiveFilePath("");
        setActiveFileExt("");
        setActiveTextContent("");
        setActiveNotebookObj(null);
        return;
      }
      const content = nextStore.files[target];
      const ext = getExt(target);
      setActiveFilePath(target);
      setActiveFileExt(ext);
      setActiveTextContent(content);
      if (ext === ".ipynb") {
        setActiveNotebookObj(parseNotebookSafe(content, target));
        setNotebookRevision((r) => r + 1);
      } else {
        setActiveNotebookObj(null);
      }
    },
    [activeFilePath]
  );

  // Mutasi store dengan dukungan Undo/Redo 30 langkah penuh
  const commitStoreMutation = useCallback(
    (mutator: (draft: PersonalWorkspaceStore) => PersonalWorkspaceStore, openAfterPath?: string) => {
      setStore((prev) => {
        const snapshot = cloneStore(prev);
        const next = mutator(cloneStore(prev));
        saveUserStore(next);
        setUndoStack((st) => [...st.slice(-29), snapshot]);
        setRedoStack([]);
        if (openAfterPath !== undefined) {
          setTimeout(() => syncActiveFileWithStore(next, openAfterPath), 0);
        }
        return next;
      });
    },
    [syncActiveFileWithStore]
  );

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const prevSnapshot = undoStack[undoStack.length - 1];
    setRedoStack((st) => [...st.slice(-29), cloneStore(store)]);
    setUndoStack((st) => st.slice(0, -1));
    setStore(prevSnapshot);
    saveUserStore(prevSnapshot);
    syncActiveFileWithStore(prevSnapshot);
    flash("Undo berhasil, kembali ke perubahan sebelumnya.");
  }, [undoStack, store, syncActiveFileWithStore, flash]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    const nextSnapshot = redoStack[redoStack.length - 1];
    setUndoStack((st) => [...st.slice(-29), cloneStore(store)]);
    setRedoStack((st) => st.slice(0, -1));
    setStore(nextSnapshot);
    saveUserStore(nextSnapshot);
    syncActiveFileWithStore(nextSnapshot);
    flash("Redo berhasil diterapkan.");
  }, [redoStack, store, syncActiveFileWithStore, flash]);

  // Muat workspace bersih khusus akun aktif (awalnya kosong!) + cek status kernel
  useEffect(() => {
    const loadUserWorkspace = () => {
      const s = readUserStore();
      setStore(s);
      setUndoStack([]);
      setRedoStack([]);
      setSelectedFolder("");
      setActiveFilePath("");
      setActiveNotebookObj(null);
      setActiveTextContent("");
    };
    loadUserWorkspace();
    window.addEventListener(AUTH_CHANGE_EVENT, loadUserWorkspace);

    void probeBackendHealth(2200).then((h) => {
      if (h.ok) {
        if (h.mode === "fastapi-local") {
          setRuntimeBadge(h.gpu?.available ? `Lokal RTX` : "Docker Lokal");
        } else {
          setRuntimeBadge(/railway\.app/i.test(h.backendUrl || "") ? "Railway Cloud" : "Cloud Backend");
        }
      } else {
        setRuntimeBadge("Browser WASM");
      }
    });

    return () => window.removeEventListener(AUTH_CHANGE_EVENT, loadUserWorkspace);
  }, []);

  // Pintasan keyboard Ctrl+Z / Ctrl+Y untuk Undo & Redo Workspace (di luar input teks)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      const inEditable =
        tag === "input" ||
        tag === "textarea" ||
        Boolean((e.target as HTMLElement | null)?.closest(".cm-editor"));
      if (inEditable) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if (
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "z")
      ) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleUndo, handleRedo]);

  const openFile = (fpath: string) => {
    setScriptOutputs([]);
    syncActiveFileWithStore(store, fpath);
  };

  const handleCreateSubmit = () => {
    const raw = newName.trim().replace(/^\/+|\/+$/g, "").replace(/\.\./g, "");
    if (!raw) return;
    const prefix = selectedFolder ? `${selectedFolder}/` : "";

    if (createMode === "folder") {
      const fullPath = `${prefix}${raw}`;
      commitStoreMutation((draft) => {
        if (!draft.folders.includes(fullPath)) draft.folders.push(fullPath);
        return draft;
      });
      setExpanded((prev) => ({
        ...prev,
        [fullPath]: true,
        ...(selectedFolder ? { [selectedFolder]: true } : {}),
      }));
      setSelectedFolder(fullPath);
      flash(`Folder ${fullPath} dibuat.`);
    } else if (createMode === "notebook") {
      const fname = raw.endsWith(".ipynb") ? raw : `${raw}.ipynb`;
      const fullPath = `${prefix}${fname}`;
      const nbObj = buildNotebookTemplate(fname.replace(/\.ipynb$/, ""), nbTemplate);
      const nbStr = JSON.stringify(nbObj, null, 2);

      commitStoreMutation((draft) => {
        if (selectedFolder && !draft.folders.includes(selectedFolder)) draft.folders.push(selectedFolder);
        draft.files[fullPath] = nbStr;
        return draft;
      }, fullPath);
      if (selectedFolder) setExpanded((prev) => ({ ...prev, [selectedFolder]: true }));
      flash(`Notebook ${fname} dibuat dan dibuka.`);
    } else if (createMode === "file") {
      const fname = raw.includes(".") ? raw : `${raw}.py`;
      const fullPath = `${prefix}${fname}`;
      const initial = fname.endsWith(".py")
        ? `# Skrip Python: ${fname}\nimport numpy as np\nimport pandas as pd\n\nprint("Skrip ${fname} berjalan sukses!")\n`
        : fname.endsWith(".sql")
        ? `-- Query SQL: ${fname}\nSELECT * FROM titanic LIMIT 10;\n`
        : `# ${fname}\n\nCatatan eksperimen...\n`;

      commitStoreMutation((draft) => {
        if (selectedFolder && !draft.folders.includes(selectedFolder)) draft.folders.push(selectedFolder);
        draft.files[fullPath] = initial;
        return draft;
      }, fullPath);
      if (selectedFolder) setExpanded((prev) => ({ ...prev, [selectedFolder]: true }));
      flash(`Berkas ${fname} dibuat.`);
    }

    setCreateMode(null);
    setNewName("");
  };

  // Drag & Drop atau Upload File dari Komputer Lokal
  const ingestUploadedFiles = async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    const accepted: Array<{ path: string; content: string }> = [];
    const rejected: string[] = [];
    const prefix = selectedFolder ? `${selectedFolder}/` : "";

    for (const file of incoming) {
      const ext = getExt(file.name);
      if (!ALLOWED_EXTS.has(ext)) {
        rejected.push(`${file.name} (ekstensi tidak didukung)`);
        continue;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        rejected.push(`${file.name} (melebihi 2 MB)`);
        continue;
      }
      const text = await file.text();
      const safeName = file.name.replace(/[\\/:*?"<>|]+/g, "_");
      accepted.push({ path: `${prefix}${safeName}`, content: text });
    }

    if (accepted.length > 0) {
      const lastPath = accepted[accepted.length - 1].path;
      commitStoreMutation((draft) => {
        if (selectedFolder && !draft.folders.includes(selectedFolder)) draft.folders.push(selectedFolder);
        for (const item of accepted) {
          draft.files[item.path] = item.content;
        }
        return draft;
      }, lastPath);
      if (selectedFolder) setExpanded((prev) => ({ ...prev, [selectedFolder]: true }));
      flash(
        rejected.length > 0
          ? `${accepted.length} file diunggah, ${rejected.length} dilewati.`
          : `${accepted.length} file berhasil diunggah ke Workspace.`
      );
    } else if (rejected.length > 0) {
      flash(`Gagal unggah: ${rejected[0]}`);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const related = e.relatedTarget as Node | null;
    if (!e.currentTarget.contains(related)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer?.files?.length) {
      void ingestUploadedFiles(e.dataTransfer.files);
    }
  };

  const handleSaveTextFile = () => {
    if (!activeFilePath) return;
    commitStoreMutation((draft) => {
      draft.files[activeFilePath] = activeTextContent;
      return draft;
    });
    flash("Perubahan berkas tersimpan.");
  };

  const handleSaveNotebookFromWorkbench = useCallback(
    (nbJson: string) => {
      if (!activeFilePath) return;
      commitStoreMutation((draft) => {
        draft.files[activeFilePath] = nbJson;
        return draft;
      });
      setActiveTextContent(nbJson);
      flash("Notebook tersimpan ke Workspace pribadi.");
    },
    [activeFilePath, commitStoreMutation, flash]
  );

  const handleRunPythonScript = async () => {
    setRunningScript(true);
    setScriptOutputs([]);
    try {
      const h = await probeBackendHealth(1500);
      if (h.ok) {
        try {
          const res = await fetch(`${getBackendUrl()}/api/kernel/execute`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ session_id: `ws-${getEffectiveClientId()}-${activeFilePath}`, code: activeTextContent }),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json();
          setScriptOutputs(data.outputs || []);
          return;
        } catch {
          // jatuh ke Browser WASM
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

  const confirmDeleteNode = () => {
    if (!deleteTarget) return;
    const node = deleteTarget;
    setDeleteTarget(null);
    const activeAffected =
      activeFilePath === node.path || (node.type === "folder" && activeFilePath.startsWith(`${node.path}/`));

    commitStoreMutation(
      (draft) => {
        if (node.type === "folder") {
          draft.folders = draft.folders.filter((f) => f !== node.path && !f.startsWith(`${node.path}/`));
          for (const k of Object.keys(draft.files)) {
            if (k.startsWith(`${node.path}/`)) delete draft.files[k];
          }
        } else {
          delete draft.files[node.path];
        }
        return draft;
      },
      activeAffected ? "" : undefined
    );

    if (node.type === "folder" && (selectedFolder === node.path || selectedFolder.startsWith(`${node.path}/`))) {
      setSelectedFolder("");
    }
    flash(`${node.type === "folder" ? "Folder" : "File"} '${node.name}' dihapus (klik Undo jika ingin mengembalikan).`);
  };

  const confirmRenameNode = () => {
    if (!renameTarget) return;
    const cleanNewName = renameValue.trim().replace(/[\\/]+/g, "").replace(/\.\./g, "");
    if (!cleanNewName || cleanNewName === renameTarget.name) {
      setRenameTarget(null);
      return;
    }
    const parent = renameTarget.path.includes("/")
      ? renameTarget.path.slice(0, renameTarget.path.lastIndexOf("/"))
      : "";
    const newPath = parent ? `${parent}/${cleanNewName}` : cleanNewName;
    const oldPath = renameTarget.path;
    const isFolder = renameTarget.type === "folder";

    let nextActive: string | undefined = undefined;
    if (activeFilePath === oldPath) {
      nextActive = newPath;
    } else if (isFolder && activeFilePath.startsWith(`${oldPath}/`)) {
      nextActive = `${newPath}${activeFilePath.slice(oldPath.length)}`;
    }

    commitStoreMutation((draft) => {
      if (isFolder) {
        draft.folders = draft.folders.map((f) =>
          f === oldPath ? newPath : f.startsWith(`${oldPath}/`) ? `${newPath}${f.slice(oldPath.length)}` : f
        );
        const updatedFiles: Record<string, string> = {};
        for (const [k, v] of Object.entries(draft.files)) {
          if (k.startsWith(`${oldPath}/`)) {
            updatedFiles[`${newPath}${k.slice(oldPath.length)}`] = v;
          } else {
            updatedFiles[k] = v;
          }
        }
        draft.files = updatedFiles;
      } else {
        const content = draft.files[oldPath] ?? "";
        delete draft.files[oldPath];
        draft.files[newPath] = content;
      }
      return draft;
    }, nextActive);

    if (isFolder && selectedFolder === oldPath) setSelectedFolder(newPath);
    setRenameTarget(null);
    flash(`Berhasil diubah nama menjadi '${cleanNewName}'.`);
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

  const tree = buildTreeFromStore(store);
  const totalFilesCount = Object.keys(store.files).length;
  const totalFoldersCount = store.folders.length;

  const countFilesInFolder = (folderPath: string) =>
    Object.keys(store.files).filter((k) => k.startsWith(`${folderPath}/`)).length;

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
                openFile(node.path);
              }
            }}
            className={`group flex items-center justify-between gap-1 rounded-lg py-1.5 pr-1.5 text-xs transition cursor-pointer ${
              isSelFile || isSelFolder
                ? "bg-[var(--accent)]/12 font-semibold text-[var(--accent)]"
                : "text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            <div className="flex min-w-0 items-center gap-1.5">
              {node.type === "folder" ? (
                <>
                  {isOpen ? <ChevronDown className="h-3.5 w-3.5 shrink-0" /> : <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
                  {isOpen ? (
                    <FolderOpen className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                  ) : (
                    <Folder className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                  )}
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
            <div className="flex shrink-0 items-center gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
              <button
                type="button"
                title="Ganti nama"
                onClick={(e) => {
                  e.stopPropagation();
                  setRenameTarget(node);
                  setRenameValue(node.name);
                }}
                className="rounded p-1 text-[var(--text-secondary)] hover:text-[var(--accent)] cursor-pointer"
              >
                <Pencil className="h-3 w-3" />
              </button>
              <button
                type="button"
                title="Hapus"
                onClick={(e) => {
                  e.stopPropagation();
                  setDeleteTarget(node);
                }}
                className="rounded p-1 text-[var(--text-secondary)] hover:text-rose-500 cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>
          {node.type === "folder" && isOpen && node.children && <div>{renderTree(node.children, depth + 1)}</div>}
        </div>
      );
    });

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="relative space-y-4"
    >
      {/* Hidden input untuk tombol unggah file */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".ipynb,.py,.sql,.md,.txt,.json,.csv"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) {
            void ingestUploadedFiles(e.target.files);
            e.target.value = "";
          }
        }}
      />

      {/* Drag & Drop Full Workspace Overlay */}
      {isDragging && (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border-2 border-dashed border-[var(--accent)] bg-[var(--bg-surface)] p-8 text-center shadow-2xl">
            <Upload className="mx-auto h-10 w-10 text-[var(--accent)]" />
            <p className="mt-3 text-base font-bold">Lepas File untuk Mengunggah</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Tujuan: <code className="font-mono text-[var(--accent)]">{selectedFolder ? `${selectedFolder}/` : "Root Workspace"}</code>
            </p>
            <p className="mt-2 font-mono text-[11px] text-[var(--text-secondary)]">
              Mendukung .ipynb, .py, .sql, .csv, .json, .md, .txt (maks 2 MB)
            </p>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus (Alert Yakin Mau Hapus) */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/12 text-rose-500">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold">
                  Yakin mau hapus {deleteTarget.type === "folder" ? "folder" : "file"} ini?
                </h2>
                <p className="mt-1 break-all font-mono text-xs text-[var(--accent)]">{deleteTarget.path}</p>
                {deleteTarget.type === "folder" && (
                  <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                    Seluruh isi di dalam folder ({countFilesInFolder(deleteTarget.path)} file) ikut dihapus. Kamu tetap bisa memakai tombol Undo bila keliru.
                  </p>
                )}
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-semibold hover:border-[var(--accent)] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDeleteNode}
                className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Ganti Nama (Rename) */}
      {renameTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">Ganti Nama {renameTarget.type === "folder" ? "Folder" : "File"}</h2>
              <button type="button" onClick={() => setRenameTarget(null)} className="p-1 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              autoFocus
              type="text"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") confirmRenameNode();
              }}
              className="mt-3 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-xs outline-none focus:border-[var(--accent)]"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRenameTarget(null)}
                className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmRenameNode}
                className="rounded-lg bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
              >
                Simpan Nama
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header Workspace & Toolbar (Undo, Redo, Upload, Buat Baru) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Workspace Pribadi, Folder & Pembuat Notebook</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Ruang kerja bersih khusus akunmu: buat folder, notebook (.ipynb), skrip (.py), atau seret dan lepas (drag & drop) file dari komputermu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {feedback && (
            <span className="rounded-lg bg-[var(--accent)]/15 px-2.5 py-1.5 font-semibold text-[var(--accent)]">
              {feedback}
            </span>
          )}
          <button
            type="button"
            disabled={undoStack.length === 0}
            onClick={handleUndo}
            title="Undo perubahan workspace (Ctrl+Z)"
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-semibold hover:border-[var(--accent)] disabled:opacity-40 cursor-pointer"
          >
            <Undo2 className="h-3.5 w-3.5" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            disabled={redoStack.length === 0}
            onClick={handleRedo}
            title="Redo perubahan workspace (Ctrl+Y)"
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-semibold hover:border-[var(--accent)] disabled:opacity-40 cursor-pointer"
          >
            <Redo2 className="h-3.5 w-3.5" />
            <span>Redo</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-semibold hover:border-[var(--accent)] cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Unggah File</span>
          </button>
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
            <span>Skrip Baru</span>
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
                  if (e.key === "Enter") handleCreateSubmit();
                }}
                placeholder={
                  createMode === "folder"
                    ? "contoh: proyek_cnn"
                    : createMode === "notebook"
                    ? "contoh: latihan_xgboost"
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
                  <option value="blank">Notebook Kosong (Mulai Bersih)</option>
                  <option value="ml">ML Klasifikasi (CV 5 Fold)</option>
                  <option value="eda">EDA & Pandas (Titanic)</option>
                  <option value="pcd">Pengolahan Citra Digital (PCD)</option>
                  <option value="dl">Deep Learning & PyTorch</option>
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
                onClick={handleCreateSubmit}
                className="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Buat Sekarang
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Sidebar Direktori File & Folder + Zona Drop Lokal */}
        <div className="flex flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 xl:col-span-3">
          <div className="mb-2 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2 text-xs">
            <span className="font-bold">Explorer ({totalFilesCount} file)</span>
            <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
              {runtimeBadge}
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

          {tree.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 text-center">
              <FolderPlus className="h-7 w-7 text-[var(--text-secondary)]" />
              <p className="mt-2 text-xs font-semibold">Workspace Masih Kosong</p>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                Buat folder/notebook baru di atas atau seret file lokal (.ipynb, .py, .sql, .csv) ke sini.
              </p>
            </div>
          ) : (
            <div className="max-h-[560px] flex-1 space-y-0.5 overflow-y-auto">{renderTree(tree)}</div>
          )}

          {/* Mini Drop Hint */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-3 flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 text-[11px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Tarik & lepas file lokal ke sini</span>
          </button>
        </div>

        {/* Area Editor & Runner Ala Colab / Kaggle */}
        <div className="xl:col-span-9">
          {!activeFilePath ? (
            <div className="flex min-h-[380px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)]/12 text-[var(--accent)]">
                <Code2 className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-base font-bold">
                {totalFilesCount === 0 && totalFoldersCount === 0
                  ? "Workspace Pribadi Siap Dipakai (Kosong & Bersih)"
                  : "Pilih Berkas di Explorer atau Buat Baru"}
              </h2>
              <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[var(--text-secondary)]">
                Mulai dengan membuat Notebook Python (.ipynb), Folder Proyek, Skrip (.py), atau langsung seret file `.ipynb` / `.py` / `.csv` dari komputermu ke area ini.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setCreateMode("notebook");
                    setNewName("");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 font-semibold text-white hover:opacity-95 cursor-pointer"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>Buat Notebook (.ipynb)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCreateMode("folder");
                    setNewName("");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 font-semibold hover:border-[var(--accent)] cursor-pointer"
                >
                  <FolderPlus className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>Buat Folder</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 font-semibold hover:border-[var(--accent)] cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>Unggah dari Lokal</span>
                </button>
              </div>
            </div>
          ) : activeFileExt === ".ipynb" && activeNotebookObj ? (
            <KaggleNotebookWorkbench
              key={`${activeFilePath}-${notebookRevision}`}
              relPath={`my-workspace/${activeFilePath}`}
              title={`Workspace: ${activeFilePath}`}
              initialNotebook={
                activeNotebookObj as unknown as Parameters<typeof KaggleNotebookWorkbench>[0]["initialNotebook"]
              }
              quizQuestions={[]}
              datasets={datasets}
              onSaveNotebook={handleSaveNotebookFromWorkbench}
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
                    onClick={handleSaveTextFile}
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
                minHeight="320px"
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
