"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Archive,
  ChevronDown,
  ChevronRight,
  CloudDownload,
  Code2,
  Copy,
  Download,
  FileCode2,
  FilePlus2,
  FileText,
  Folder,
  FolderOpen,
  FolderPlus,
  Globe,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Play,
  Redo2,
  Save,
  Table2,
  Trash2,
  Undo2,
  Upload,
  X,
} from "lucide-react";
import { AUTH_CHANGE_EVENT, getEffectiveClientId } from "@/lib/auth-client";
import { getBackendUrl, probeBackendHealth } from "@/lib/backend-client";
import {
  buildPythonImageLoaderSnippet,
  importDatasetFromGoogleDrive,
  isImageExt,
  MAX_GDRIVE_DATASET_MB,
  MAX_IMAGE_RAW_BYTES,
  MAX_IMAGES_PER_WORKSPACE,
  parseImageRecord,
  uploadAndCompressWorkspaceImage,
  type CompressedImageRecord,
} from "@/lib/image-upload";
import { buildZipBlob, dataUrlToBytes, type ZipInputEntry } from "@/lib/zip-export";
import { runPyodideCell, type CellOutput } from "@/lib/pyodide-runner";
import { CodeCellEditor } from "./CodeCellEditor";
import { CellOutputRenderer } from "./CellOutputRenderer";
import { KaggleNotebookWorkbench } from "./KaggleNotebookWorkbench";
import { MarkdownViewer } from "./MarkdownViewer";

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

interface PersonalWorkspaceUiState {
  activeFilePath: string;
  selectedFolder: string;
  expanded: Record<string, boolean>;
}

const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB per file skrip/data teks
const MAX_NOTEBOOK_UPLOAD_BYTES = 12 * 1024 * 1024; // 12 MB per notebook .ipynb (termasuk notebook PCD besar)
const ALLOWED_EXTS = new Set([
  ".ipynb",
  ".py",
  ".sql",
  ".md",
  ".txt",
  ".json",
  ".csv",
  ".yaml",
  ".yml",
  ".toml",
  ".sh",
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".html",
  ".css",
  ".xml",
  ".ini",
  ".cfg",
  ".log",
  ".env",
  "",
]);

const QUICK_EXT_CHIPS = [".py", ".ipynb", ".md", ".sql", ".csv", ".json", ".yaml", ".html", ".txt"];

type NbTemplateId = "blank" | "eda" | "ml" | "pcd" | "dl" | "scraping" | "sql" | "nlp";

function getWorkspaceStorageKey(): string {
  const uid = getEffectiveClientId();
  return `zaads_personal_workspace_v2_${uid}`;
}

function getWorkspaceUiKey(): string {
  const uid = getEffectiveClientId();
  return `zaads_personal_workspace_ui_v2_${uid}`;
}

function readUiState(): PersonalWorkspaceUiState {
  if (typeof window === "undefined") return { activeFilePath: "", selectedFolder: "", expanded: {} };
  try {
    const raw = window.localStorage.getItem(getWorkspaceUiKey());
    if (!raw) return { activeFilePath: "", selectedFolder: "", expanded: {} };
    const parsed = JSON.parse(raw) as Partial<PersonalWorkspaceUiState>;
    return {
      activeFilePath: typeof parsed.activeFilePath === "string" ? parsed.activeFilePath : "",
      selectedFolder: typeof parsed.selectedFolder === "string" ? parsed.selectedFolder : "",
      expanded: parsed.expanded && typeof parsed.expanded === "object" ? parsed.expanded : {},
    };
  } catch {
    return { activeFilePath: "", selectedFolder: "", expanded: {} };
  }
}

function saveUiState(ui: PersonalWorkspaceUiState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(getWorkspaceUiKey(), JSON.stringify(ui));
  } catch {
    // abaikan
  }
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
      folders: Array.isArray(parsed.folders) ? parsed.folders.filter((x) => typeof x === "string" && x.trim()) : [],
      files: parsed.files && typeof parsed.files === "object" ? parsed.files : {},
    };
  } catch {
    return emptyWorkspaceStore();
  }
}

function saveUserStore(store: PersonalWorkspaceStore): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(getWorkspaceStorageKey(), JSON.stringify(store));
    return true;
  } catch {
    return false;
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
    scraping: [
      mkMd(`# ${title} (Template Web Scraping & Berita Colab)\n\n### Langkah 1: Scraping HTML & Google News RSS`),
      mkCode(
        `import requests\nfrom bs4 import BeautifulSoup\nimport feedparser, pandas as pd\nfrom urllib.parse import quote\n\nr = requests.get("https://quotes.toscrape.com/", headers={"User-Agent": "Mozilla/5.0"}, timeout=15)\nsoup = BeautifulSoup(r.text, "lxml")\ndf_q = pd.DataFrame([{"kutipan": q.select_one(".text").get_text(strip=True), "penulis": q.select_one(".author").get_text(strip=True)} for q in soup.select(".quote")[:5]])\nprint(df_q)\n\nfeed = feedparser.parse(f"https://news.google.com/rss/search?q={quote('Data Science Indonesia')}&hl=id&gl=ID&ceid=ID:id")\nprint("\\nBerita terbaru:", [e.title for e in feed.entries[:3]])`
      ),
    ],
    sql: [
      mkMd(`# ${title} (Template SQL & Big Data DuckDB + Polars)\n\n### Analisis Cepat Dataset Parquet / CSV`),
      mkCode(
        `import duckdb\nfrom pathlib import Path\n\nROOT = Path.cwd()\nres = duckdb.sql(f"SELECT Pclass, Sex, COUNT(*) AS n, ROUND(AVG(Survived), 3) AS survival_rate FROM read_csv_auto('{ROOT / 'data/raw/titanic.csv'}') GROUP BY 1, 2 ORDER BY 1, 2").df()\nres`
      ),
    ],
    nlp: [
      mkMd(`# ${title} (Template NLP & Analisis Sentimen Indonesia)\n\n### TF-IDF + Evaluasi Klasifikasi Teks`),
      mkCode(
        `import pandas as pd\nfrom textblob import TextBlob\n\nsamples = [\n    "Platform ZAA'DS membuat belajar data science jauh lebih cepat dan menyenangkan!",\n    "Dataset mentah yang penuh missing value cukup merepotkan saat cleaning.",\n    "Eksperimen model LightGBM dan OpenCV berjalan stabil di cloud."\n]\ndf_nlp = pd.DataFrame([{"teks": t, "polaritas": round(TextBlob(t).sentiment.polarity, 3)} for t in samples])\ndf_nlp`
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

function sanitizeSegment(raw: string): string {
  return raw
    .trim()
    .replace(/\\/g, "/")
    .split("/")
    .map((seg) => seg.trim().replace(/[:*?"<>|]/g, "_"))
    .filter((seg) => seg && seg !== "." && seg !== "..")
    .join("/");
}

function uniqueUploadPath(existingFiles: Record<string, string>, desiredPath: string): string {
  if (existingFiles[desiredPath] === undefined) return desiredPath;
  const slashIdx = desiredPath.lastIndexOf("/");
  const dir = slashIdx >= 0 ? desiredPath.slice(0, slashIdx + 1) : "";
  const fname = slashIdx >= 0 ? desiredPath.slice(slashIdx + 1) : desiredPath;
  const extIdx = fname.lastIndexOf(".");
  const stem = extIdx >= 0 ? fname.slice(0, extIdx) : fname;
  const ext = extIdx >= 0 ? fname.slice(extIdx) : "";
  let n = 2;
  while (existingFiles[`${dir}${stem}_${n}${ext}`] !== undefined) {
    n += 1;
  }
  return `${dir}${stem}_${n}${ext}`;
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

function ancestorFolders(path: string): string[] {
  const parts = path.split("/");
  const out: string[] = [];
  for (let i = 1; i < parts.length; i++) {
    out.push(parts.slice(0, i).join("/"));
  }
  return out;
}

export function WorkspaceHub({
  datasets,
}: {
  datasets: Array<{ id: string; title: string; path: string; format: string; rows?: number }>;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const storeRef = useRef<PersonalWorkspaceStore>(emptyWorkspaceStore());
  const currentUidRef = useRef<string>("");
  const activeFilePathRef = useRef<string>("");
  const activeFileExtRef = useRef<string>("");
  const activeTextRef = useRef<string>("");
  const hydratedRef = useRef<boolean>(false);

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
  const [mdViewMode, setMdViewMode] = useState<"split" | "edit" | "preview">("split");
  const [csvTableView, setCsvTableView] = useState<boolean>(true);

  const [scriptOutputs, setScriptOutputs] = useState<CellOutput[]>([]);
  const [runningScript, setRunningScript] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [formError, setFormError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [dragNode, setDragNode] = useState<{ path: string; type: "file" | "folder" } | null>(null);
  const [dropFolderTarget, setDropFolderTarget] = useState<string | null>(null);

  // Modal Google Drive Import
  const [gdriveOpen, setGdriveOpen] = useState(false);
  const [gdriveUrl, setGdriveUrl] = useState("");
  const [gdriveLoading, setGdriveLoading] = useState(false);
  const [gdriveError, setGdriveError] = useState("");

  // Modal buat item baru
  const [createMode, setCreateMode] = useState<null | "folder" | "notebook" | "file">(null);
  const [newName, setNewName] = useState("");
  const [nbTemplate, setNbTemplate] = useState<NbTemplateId>("blank");

  // Modal konfirmasi hapus
  const [deleteTarget, setDeleteTarget] = useState<WorkspaceNode | null>(null);

  // Modal ganti nama (rename)
  const [renameTarget, setRenameTarget] = useState<WorkspaceNode | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [renameError, setRenameError] = useState("");

  const flash = useCallback((msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(""), 2800);
  }, []);

  const expandAncestors = useCallback((paths: string[]) => {
    const map: Record<string, boolean> = {};
    for (const p of paths) {
      for (const anc of ancestorFolders(p)) {
        map[anc] = true;
      }
    }
    if (Object.keys(map).length > 0) {
      setExpanded((prev) => ({ ...prev, ...map }));
    }
  }, []);

  const syncActiveFileWithStore = useCallback(
    (nextStore: PersonalWorkspaceStore, preferredPath?: string) => {
      const target = preferredPath !== undefined ? preferredPath : activeFilePath;
      if (!target || nextStore.files[target] === undefined) {
        setActiveFilePath("");
        setActiveFileExt("");
        setActiveTextContent("");
        setActiveNotebookObj(null);
        setMdViewMode("split");
        return;
      }
      const content = nextStore.files[target];
      const ext = getExt(target);
      setActiveFilePath(target);
      setActiveFileExt(ext);
      setActiveTextContent(content);
      setMdViewMode("split");
      setCsvTableView(true);
      if (ext === ".ipynb") {
        setActiveNotebookObj(parseNotebookSafe(content, target));
        setNotebookRevision((r) => r + 1);
      } else {
        setActiveNotebookObj(null);
      }
    },
    [activeFilePath]
  );

  // Mutasi atomik bebas race-condition (tidak memanggil setState di dalam updater)
  const commitStoreMutation = useCallback(
    (mutator: (draft: PersonalWorkspaceStore) => PersonalWorkspaceStore, openAfterPath?: string): boolean => {
      const snapshot = cloneStore(storeRef.current);
      const next = mutator(cloneStore(storeRef.current));
      const savedOk = saveUserStore(next);
      if (!savedOk) {
        flash("Penyimpanan browser penuh. Hapus sebagian file besar terlebih dahulu.");
        return false;
      }
      storeRef.current = next;
      setStore(next);
      setUndoStack((st) => [...st.slice(-29), snapshot]);
      setRedoStack([]);
      if (openAfterPath !== undefined) {
        syncActiveFileWithStore(next, openAfterPath);
      }
      return true;
    },
    [syncActiveFileWithStore, flash]
  );

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const prevSnapshot = undoStack[undoStack.length - 1];
    const currentSnapshot = cloneStore(storeRef.current);
    saveUserStore(prevSnapshot);
    storeRef.current = prevSnapshot;
    setRedoStack((st) => [...st.slice(-29), currentSnapshot]);
    setUndoStack((st) => st.slice(0, -1));
    setStore(prevSnapshot);
    expandAncestors([...prevSnapshot.folders, ...Object.keys(prevSnapshot.files)]);
    syncActiveFileWithStore(prevSnapshot);
    flash("Undo berhasil, kembali ke perubahan sebelumnya.");
  }, [undoStack, syncActiveFileWithStore, expandAncestors, flash]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    const nextSnapshot = redoStack[redoStack.length - 1];
    const currentSnapshot = cloneStore(storeRef.current);
    saveUserStore(nextSnapshot);
    storeRef.current = nextSnapshot;
    setUndoStack((st) => [...st.slice(-29), currentSnapshot]);
    setRedoStack((st) => st.slice(0, -1));
    setStore(nextSnapshot);
    expandAncestors([...nextSnapshot.folders, ...Object.keys(nextSnapshot.files)]);
    syncActiveFileWithStore(nextSnapshot);
    flash("Redo berhasil diterapkan.");
  }, [redoStack, syncActiveFileWithStore, expandAncestors, flash]);

  // Sinkronkan ref untuk flush aman saat pindah halaman
  useEffect(() => {
    activeFilePathRef.current = activeFilePath;
    activeFileExtRef.current = activeFileExt;
    activeTextRef.current = activeTextContent;
  }, [activeFilePath, activeFileExt, activeTextContent]);

  // Simpan state tampilan (file aktif, folder aktif, folder terbuka) agar tetap sama saat balik ke Workspace
  useEffect(() => {
    if (!hydratedRef.current) return;
    saveUiState({ activeFilePath, selectedFolder, expanded });
  }, [activeFilePath, selectedFolder, expanded]);

  // Autosave file teks (.py/.sql/.md/.json/.csv/.txt) 350ms + flush saat keluar halaman
  useEffect(() => {
    if (!hydratedRef.current || !activeFilePath || activeFileExt === ".ipynb") return;
    if (storeRef.current.files[activeFilePath] === undefined) return;
    if (storeRef.current.files[activeFilePath] === activeTextContent) return;

    const timer = setTimeout(() => {
      const next = cloneStore(storeRef.current);
      next.files[activeFilePath] = activeTextContent;
      if (saveUserStore(next)) {
        storeRef.current = next;
        setStore(next);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [activeFilePath, activeFileExt, activeTextContent]);

  useEffect(() => {
    const flushText = () => {
      const fp = activeFilePathRef.current;
      const ext = activeFileExtRef.current;
      const txt = activeTextRef.current;
      if (!fp || ext === ".ipynb") return;
      if (storeRef.current.files[fp] === undefined || storeRef.current.files[fp] === txt) return;
      const next = cloneStore(storeRef.current);
      next.files[fp] = txt;
      if (saveUserStore(next)) {
        storeRef.current = next;
      }
    };
    window.addEventListener("pagehide", flushText);
    return () => {
      window.removeEventListener("pagehide", flushText);
      flushText();
    };
  }, []);

  // Muat workspace bersih khusus akun aktif + pulihkan file & folder terakhir dibuka saat kembali dari halaman lain
  useEffect(() => {
    const loadUserWorkspace = (force = false) => {
      const uid = getEffectiveClientId();
      // PENTING: Jangan reset workspace jika AUTH_CHANGE_EVENT hanya me-refresh token akun yang sama!
      if (!force && currentUidRef.current === uid) return;
      currentUidRef.current = uid;

      const s = readUserStore();
      const ui = readUiState();
      storeRef.current = s;
      setStore(s);
      setUndoStack([]);
      setRedoStack([]);

      const validSelectedFolder =
        ui.selectedFolder && s.folders.includes(ui.selectedFolder) ? ui.selectedFolder : "";
      setSelectedFolder(validSelectedFolder);
      setExpanded(ui.expanded || {});

      if (ui.activeFilePath && s.files[ui.activeFilePath] !== undefined) {
        const content = s.files[ui.activeFilePath];
        const ext = getExt(ui.activeFilePath);
        setActiveFilePath(ui.activeFilePath);
        setActiveFileExt(ext);
        setActiveTextContent(content);
        setMdViewMode("split");
        setCsvTableView(true);
        if (ext === ".ipynb") {
          setActiveNotebookObj(parseNotebookSafe(content, ui.activeFilePath));
          setNotebookRevision((r) => r + 1);
        } else {
          setActiveNotebookObj(null);
        }
      } else {
        setActiveFilePath("");
        setActiveFileExt("");
        setActiveTextContent("");
        setActiveNotebookObj(null);
      }
      hydratedRef.current = true;
    };

    loadUserWorkspace(true);
    const onAuthChange = () => loadUserWorkspace(false);
    window.addEventListener(AUTH_CHANGE_EVENT, onAuthChange);

    const onStorage = (ev: StorageEvent) => {
      if (ev.key === getWorkspaceStorageKey()) {
        const fresh = readUserStore();
        storeRef.current = fresh;
        setStore(fresh);
      }
    };
    window.addEventListener("storage", onStorage);

    void probeBackendHealth(6500).then((h) => {
      if (h.ok) {
        if (h.mode === "fastapi-cloud") {
          setRuntimeBadge(/railway\.app/i.test(h.backendUrl || "") ? "Railway Cloud · WASM On" : "Cloud Backend · WASM On");
        } else {
          setRuntimeBadge(h.gpu?.available ? "Lokal RTX · WASM On" : "Docker Lokal · WASM On");
        }
      } else {
        setRuntimeBadge("Browser WASM");
      }
    });

    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, onAuthChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const isTextDirty =
    Boolean(activeFilePath) &&
    activeFileExt !== ".ipynb" &&
    store.files[activeFilePath] !== undefined &&
    activeTextContent !== store.files[activeFilePath];

  const handleSaveTextFile = useCallback(() => {
    if (!activeFilePath || activeFileExt === ".ipynb") return;
    if (storeRef.current.files[activeFilePath] === activeTextContent) {
      flash("Tidak ada perubahan baru untuk disimpan.");
      return;
    }
    const ok = commitStoreMutation((draft) => {
      draft.files[activeFilePath] = activeTextContent;
      return draft;
    });
    if (ok) flash("Perubahan berkas tersimpan.");
  }, [activeFilePath, activeFileExt, activeTextContent, commitStoreMutation, flash]);

  // Pintasan keyboard Ctrl+S (simpan file aktif) & Ctrl+Z / Ctrl+Y (Undo/Redo Workspace di luar input teks)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        if (activeFilePath && activeFileExt !== ".ipynb") {
          e.preventDefault();
          handleSaveTextFile();
        }
        return;
      }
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
  }, [activeFilePath, activeFileExt, handleSaveTextFile, handleUndo, handleRedo]);

  const openFile = (fpath: string) => {
    // Auto-simpan file teks yang sedang diedit sebelum berpindah agar tidak pernah hilang
    if (activeFilePath && activeFilePath !== fpath && activeFileExt !== ".ipynb") {
      if (storeRef.current.files[activeFilePath] !== undefined && storeRef.current.files[activeFilePath] !== activeTextContent) {
        commitStoreMutation((draft) => {
          draft.files[activeFilePath] = activeTextContent;
          return draft;
        });
      }
    }
    setScriptOutputs([]);
    syncActiveFileWithStore(storeRef.current, fpath);
  };

  const handleCreateSubmit = () => {
    setFormError("");
    const raw = sanitizeSegment(newName);
    if (!raw) {
      setFormError("Nama tidak boleh kosong atau hanya berisi karakter tidak valid.");
      return;
    }
    const prefix = selectedFolder ? `${selectedFolder}/` : "";
    const cur = storeRef.current;

    if (createMode === "folder") {
      const fullPath = `${prefix}${raw}`;
      if (cur.folders.includes(fullPath)) {
        setFormError(`Folder '${fullPath}' sudah ada.`);
        return;
      }
      if (cur.files[fullPath] !== undefined) {
        setFormError(`Nama '${fullPath}' sudah dipakai oleh file.`);
        return;
      }
      commitStoreMutation((draft) => {
        for (const anc of ancestorFolders(fullPath)) {
          if (!draft.folders.includes(anc)) draft.folders.push(anc);
        }
        draft.folders.push(fullPath);
        return draft;
      });
      setExpanded((prev) => ({
        ...prev,
        [fullPath]: true,
        ...(selectedFolder ? { [selectedFolder]: true } : {}),
      }));
      setSelectedFolder(fullPath);
      flash(`Folder '${fullPath}' dibuat.`);
    } else if (createMode === "notebook") {
      const fname = raw.toLowerCase().endsWith(".ipynb") ? raw : `${raw}.ipynb`;
      const fullPath = `${prefix}${fname}`;
      if (cur.files[fullPath] !== undefined) {
        setFormError(`Notebook '${fullPath}' sudah ada. Gunakan nama lain.`);
        return;
      }
      const nbObj = buildNotebookTemplate(fname.replace(/\.ipynb$/i, ""), nbTemplate);
      const nbStr = JSON.stringify(nbObj, null, 2);

      commitStoreMutation((draft) => {
        for (const anc of ancestorFolders(fullPath)) {
          if (!draft.folders.includes(anc)) draft.folders.push(anc);
        }
        draft.files[fullPath] = nbStr;
        return draft;
      }, fullPath);
      expandAncestors([fullPath]);
      flash(`Notebook '${fname}' dibuat dan dibuka.`);
    } else if (createMode === "file") {
      const fname = raw;
      const ext = getExt(fname);
      if (!ALLOWED_EXTS.has(ext)) {
        setFormError("Ekstensi belum didukung. Coba .py, .ipynb, .sql, .md, .json, .csv, .txt, .yaml, .sh, .js, .ts, dll.");
        return;
      }
      const fullPath = `${prefix}${fname}`;
      if (cur.files[fullPath] !== undefined) {
        setFormError(`File '${fullPath}' sudah ada. Gunakan nama lain.`);
        return;
      }
      const isNotebookFile = ext === ".ipynb";
      const initial = isNotebookFile
        ? JSON.stringify(buildNotebookTemplate(fname.replace(/\.ipynb$/i, ""), nbTemplate), null, 2)
        : ext === ".py"
        ? `# Skrip Python: ${fname}\nimport numpy as np\nimport pandas as pd\n\nprint("Skrip ${fname} berjalan sukses!")\n`
        : ext === ".sql"
        ? `-- Query SQL: ${fname}\nSELECT * FROM titanic LIMIT 10;\n`
        : ext === ".json"
        ? `{\n  "nama": "${fname}",\n  "aktif": true\n}\n`
        : ext === ".csv"
        ? `id,nama,nilai\n1,sampel_a,95\n2,sampel_b,88\n`
        : ext === ".yaml" || ext === ".yml"
        ? `name: ${fname}\nversion: 1.0\n`
        : ext === ".md"
        ? `# ${fname.replace(/\.md$/i, "")}\n\n## Ringkasan Eksperimen\n\n### Tujuan Utama\n* Tulis hipotesis dan metrik evaluasi di sini.\n* Sisipkan rumus LaTeX seperti $F_1 = \\frac{2PR}{P + R}$.\n\n- [x] Persiapan dataset\n- [ ] Pelatihan model baseline\n`
        : ext === ".html"
        ? `<!doctype html>\n<html lang="id">\n<head><meta charset="utf-8" /><title>${fname}</title></head>\n<body style="font-family:sans-serif;padding:24px">\n  <h1>Halo dari ${fname}</h1>\n  <p>Pratinjau HTML langsung di Workspace ZAA'DS.</p>\n</body>\n</html>\n`
        : "";

      commitStoreMutation((draft) => {
        for (const anc of ancestorFolders(fullPath)) {
          if (!draft.folders.includes(anc)) draft.folders.push(anc);
        }
        draft.files[fullPath] = initial;
        return draft;
      }, fullPath);
      expandAncestors([fullPath]);
      flash(`${isNotebookFile ? "Notebook" : "File"} '${fname}' dibuat dan dibuka.`);
    }

    setCreateMode(null);
    setNewName("");
    setFormError("");
  };

  const uploadImagesIntoWorkspaceOnly = async (
    fileList: FileList | File[]
  ): Promise<Array<{ path: string; record: CompressedImageRecord }>> => {
    const incoming = Array.from(fileList).filter((f) => isImageExt(getExt(f.name)));
    if (incoming.length === 0) return [];
    const prefix = selectedFolder ? `${selectedFolder}/` : "";
    const workingFiles = { ...storeRef.current.files };
    let currentImageCount = Object.keys(workingFiles).filter((k) => isImageExt(getExt(k))).length;
    const uploaded: Array<{ path: string; record: CompressedImageRecord }> = [];
    setUploadingImage(true);
    try {
      for (const file of incoming) {
        if (currentImageCount >= MAX_IMAGES_PER_WORKSPACE) {
          flash(`Batas maksimal ${MAX_IMAGES_PER_WORKSPACE} gambar tercapai.`);
          break;
        }
        if (file.size > MAX_IMAGE_RAW_BYTES) {
          flash(`'${file.name}' melebihi batas maksimal 5 MB.`);
          continue;
        }
        try {
          const safeName = file.name.replace(/[\\/:*?"<>|]+/g, "_");
          const desiredWebp = `${prefix}${safeName.replace(/\.[^/.]+$/, "")}.webp`;
          const finalPath = uniqueUploadPath(workingFiles, desiredWebp);
          const { record } = await uploadAndCompressWorkspaceImage(file, finalPath);
          const serialized = JSON.stringify(record);
          workingFiles[finalPath] = serialized;
          uploaded.push({ path: finalPath, record });
          currentImageCount += 1;
        } catch (err) {
          flash(err instanceof Error ? err.message : `Gagal mengunggah ${file.name}`);
        }
      }
    } finally {
      setUploadingImage(false);
    }
    if (uploaded.length > 0) {
      const ok = commitStoreMutation((draft) => {
        for (const u of uploaded) {
          for (const anc of ancestorFolders(u.path)) {
            if (!draft.folders.includes(anc)) draft.folders.push(anc);
          }
          draft.files[u.path] = JSON.stringify(u.record);
        }
        return draft;
      });
      if (ok) {
        expandAncestors(uploaded.map((u) => u.path));
        flash(`${uploaded.length} gambar diimpor & dikompres WebP.`);
      }
    }
    return uploaded;
  };

  // Drag & Drop atau Upload File & Gambar dari Komputer Lokal
  // Gambar: kompres WebP via Cloudflare Edge -> Backend (maks 5 MB, maks 30 gambar)
  // Notebook .ipynb: mendukung sampai 12 MB (otomatis ringankan output lama jika terlalu besar untuk localStorage)
  const ingestUploadedFiles = async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    const accepted: Array<{ path: string; content: string }> = [];
    const rejected: string[] = [];
    const prefix = selectedFolder ? `${selectedFolder}/` : "";
    const workingFiles = { ...storeRef.current.files };
    let currentImageCount = Object.keys(workingFiles).filter((k) => isImageExt(getExt(k))).length;
    let lastSavingsNote = "";

    const hasImages = incoming.some((f) => isImageExt(getExt(f.name)));
    if (hasImages) setUploadingImage(true);

    try {
      for (const file of incoming) {
        const ext = getExt(file.name);
        if (isImageExt(ext)) {
          if (currentImageCount >= MAX_IMAGES_PER_WORKSPACE) {
            rejected.push(`${file.name} (batas maksimal ${MAX_IMAGES_PER_WORKSPACE} gambar tercapai)`);
            continue;
          }
          if (file.size > MAX_IMAGE_RAW_BYTES) {
            rejected.push(`${file.name} (melebihi batas 5 MB)`);
            continue;
          }
          try {
            const safeName = file.name.replace(/[\\/:*?"<>|]+/g, "_");
            const desiredWebp = `${prefix}${safeName.replace(/\.[^/.]+$/, "")}.webp`;
            const finalPath = uniqueUploadPath(workingFiles, desiredWebp);
            const { record } = await uploadAndCompressWorkspaceImage(file, finalPath);
            const serialized = JSON.stringify(record);
            workingFiles[finalPath] = serialized;
            accepted.push({ path: finalPath, content: serialized });
            currentImageCount += 1;
            lastSavingsNote = `WebP hemat ${record.saved_pct}% (${record.compressed_by})`;
          } catch (err) {
            rejected.push(err instanceof Error ? err.message : `Gagal mengunggah ${file.name}`);
          }
          continue;
        }

        if (!ALLOWED_EXTS.has(ext)) {
          rejected.push(`${file.name} (ekstensi tidak didukung)`);
          continue;
        }

        const sizeLimit = ext === ".ipynb" ? MAX_NOTEBOOK_UPLOAD_BYTES : MAX_UPLOAD_BYTES;
        if (file.size > sizeLimit) {
          rejected.push(`${file.name} (melebihi batas ${Math.round(sizeLimit / 1048576)} MB)`);
          continue;
        }

        let text = await file.text();
        // Jika notebook .ipynb sangat besar (>1,5 MB karena cache gambar output lama), bersihkan output lama agar tetap ringan dijalankan ulang
        if (ext === ".ipynb" && text.length > 1_500_000) {
          try {
            const parsed = JSON.parse(text) as { cells?: Array<{ cell_type?: string; outputs?: unknown[] }> };
            if (Array.isArray(parsed.cells)) {
              for (const c of parsed.cells) {
                if (c.cell_type === "code") c.outputs = [];
              }
              text = JSON.stringify(parsed, null, 2);
              lastSavingsNote = "Notebook besar diringankan (sel kode utuh, siap dijalankan ulang)";
            }
          } catch {
            // biarkan teks asli
          }
        }

        const safeName = file.name.replace(/[\\/:*?"<>|]+/g, "_");
        const finalPath = uniqueUploadPath(workingFiles, `${prefix}${safeName}`);
        workingFiles[finalPath] = text;
        accepted.push({ path: finalPath, content: text });
      }
    } finally {
      if (hasImages) setUploadingImage(false);
    }

    if (accepted.length > 0) {
      const lastPath = accepted[accepted.length - 1].path;
      const ok = commitStoreMutation((draft) => {
        for (const item of accepted) {
          for (const anc of ancestorFolders(item.path)) {
            if (!draft.folders.includes(anc)) draft.folders.push(anc);
          }
          draft.files[item.path] = item.content;
        }
        return draft;
      }, lastPath);
      if (ok) {
        expandAncestors(accepted.map((a) => a.path));
        flash(
          rejected.length > 0
            ? `${accepted.length} file diunggah, ${rejected.length} dilewati.`
            : lastSavingsNote
            ? `${accepted.length} file diunggah: ${lastSavingsNote}.`
            : `${accepted.length} file berhasil diunggah ke Workspace.`
        );
      }
    } else if (rejected.length > 0) {
      flash(`Gagal unggah: ${rejected[0]}`);
    }
  };

  const handleGDriveImport = async () => {
    setGdriveError("");
    if (!gdriveUrl.trim()) {
      setGdriveError("Masukkan link Google Drive publik terlebih dahulu.");
      return;
    }
    setGdriveLoading(true);
    try {
      const res = await importDatasetFromGoogleDrive(gdriveUrl.trim(), selectedFolder);
      const prefix = selectedFolder ? `${selectedFolder}/` : "";
      const safeStem = (res.file_name.replace(/\.[^/.]+$/, "") || "gdrive_dataset").replace(/[^a-zA-Z0-9._ -]/g, "_");
      const loaderPath = uniqueUploadPath(storeRef.current.files, `${prefix}load_${safeStem}.py`);
      const fileListLines = res.files
        .slice(0, 12)
        .map((f) => `# - ${f.rel_path} (${(f.size / 1024).toFixed(1)} KB)`)
        .join("\n");
      const loaderCode =
        `# Dataset diimpor dari Google Drive Publik: ${res.file_name}\n` +
        `# Total: ${res.total_files} file (${(res.total_bytes / 1024).toFixed(1)} KB)\n` +
        `${fileListLines}\n\n` +
        `${res.python_snippet}\n`;

      commitStoreMutation((draft) => {
        for (const anc of ancestorFolders(loaderPath)) {
          if (!draft.folders.includes(anc)) draft.folders.push(anc);
        }
        draft.files[loaderPath] = loaderCode;
        return draft;
      }, loaderPath);
      expandAncestors([loaderPath]);
      setGdriveOpen(false);
      setGdriveUrl("");
      flash(`Dataset '${res.file_name}' (${res.total_files} file) siap dijalankan!`);
    } catch (err) {
      setGdriveError(err instanceof Error ? err.message : "Gagal mengimpor dari Google Drive.");
    } finally {
      setGdriveLoading(false);
    }
  };

  const exportZipArchive = (folderScope?: string) => {
    const cur = storeRef.current;
    const prefix = folderScope ? `${folderScope}/` : "";
    const enc = new TextEncoder();
    const entries: ZipInputEntry[] = [];

    for (const [fpath, content] of Object.entries(cur.files)) {
      if (prefix && !fpath.startsWith(prefix)) continue;
      const entryPath = prefix ? fpath.slice(prefix.length) : fpath;
      const imgRec = parseImageRecord(content);
      if (imgRec) {
        entries.push({ path: entryPath, data: dataUrlToBytes(imgRec.data_url) });
      } else {
        entries.push({ path: entryPath, data: enc.encode(content) });
      }
    }

    if (entries.length === 0) {
      flash(folderScope ? `Folder '${folderScope}' masih kosong.` : "Workspace masih kosong, belum ada file untuk diunduh.");
      return;
    }

    const blob = buildZipBlob(entries);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const zipName = folderScope
      ? `${folderScope.replace(/[\\/]+/g, "_")}.zip`
      : "zaads_workspace_hasil.zip";
    a.download = zipName;
    a.click();
    URL.revokeObjectURL(url);
    flash(`Berhasil mengunduh '${zipName}' (${entries.length} file).`);
  };

  const isInternalDrag = (e: React.DragEvent): boolean =>
    Boolean(dragNode) || Array.from(e.dataTransfer?.types || []).includes("application/x-zaads-node");

  const moveNodeToFolder = useCallback(
    (sourcePath: string, sourceType: "file" | "folder", targetFolder: string) => {
      const cleanTarget = targetFolder === "__ROOT__" ? "" : targetFolder.replace(/^\/+|\/+$/g, "");
      const baseName = sourcePath.includes("/") ? sourcePath.slice(sourcePath.lastIndexOf("/") + 1) : sourcePath;
      const newPath = cleanTarget ? `${cleanTarget}/${baseName}` : baseName;

      if (newPath === sourcePath) return;
      if (sourceType === "folder" && (cleanTarget === sourcePath || cleanTarget.startsWith(`${sourcePath}/`))) {
        flash("Tidak bisa memindahkan folder ke dalam dirinya sendiri.");
        return;
      }

      const cur = storeRef.current;
      if (sourceType === "file" && cur.files[newPath] !== undefined) {
        flash(`File '${baseName}' sudah ada di ${cleanTarget ? `${cleanTarget}/` : "Root"}.`);
        return;
      }
      if (sourceType === "folder" && (cur.folders.includes(newPath) || cur.files[newPath] !== undefined)) {
        flash(`Folder '${baseName}' sudah ada di ${cleanTarget ? `${cleanTarget}/` : "Root"}.`);
        return;
      }

      let nextActive: string | undefined = undefined;
      if (activeFilePathRef.current === sourcePath) {
        nextActive = newPath;
      } else if (sourceType === "folder" && activeFilePathRef.current.startsWith(`${sourcePath}/`)) {
        nextActive = `${newPath}${activeFilePathRef.current.slice(sourcePath.length)}`;
      }

      const ok = commitStoreMutation((draft) => {
        if (cleanTarget && !draft.folders.includes(cleanTarget)) {
          draft.folders.push(cleanTarget);
        }
        if (sourceType === "folder") {
          draft.folders = draft.folders.map((f) =>
            f === sourcePath
              ? newPath
              : f.startsWith(`${sourcePath}/`)
              ? `${newPath}${f.slice(sourcePath.length)}`
              : f
          );
          const updatedFiles: Record<string, string> = {};
          for (const [k, v] of Object.entries(draft.files)) {
            if (k.startsWith(`${sourcePath}/`)) {
              updatedFiles[`${newPath}${k.slice(sourcePath.length)}`] = v;
            } else {
              updatedFiles[k] = v;
            }
          }
          draft.files = updatedFiles;
        } else {
          const content =
            activeFilePathRef.current === sourcePath && activeFileExtRef.current !== ".ipynb"
              ? activeTextRef.current
              : draft.files[sourcePath] ?? "";
          delete draft.files[sourcePath];
          draft.files[newPath] = content;
        }
        return draft;
      }, nextActive);

      if (ok) {
        if (cleanTarget) {
          setExpanded((prev) => ({ ...prev, [cleanTarget]: true }));
        }
        if (sourceType === "folder" && selectedFolder === sourcePath) {
          setSelectedFolder(newPath);
        }
        flash(`Dipindahkan '${baseName}' ke ${cleanTarget ? `${cleanTarget}/` : "Root"} (bisa Undo).`);
      }
    },
    [commitStoreMutation, flash, selectedFolder]
  );

  const handleDragOver = (e: React.DragEvent) => {
    if (isInternalDrag(e)) return;
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    if (isInternalDrag(e)) return;
    e.preventDefault();
    e.stopPropagation();
    const related = e.relatedTarget as Node | null;
    if (!e.currentTarget.contains(related)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    if (isInternalDrag(e)) {
      setDragNode(null);
      setDropFolderTarget(null);
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer?.files?.length) {
      void ingestUploadedFiles(e.dataTransfer.files);
    }
  };

  const handleSaveNotebookFromWorkbench = useCallback(
    (nbJson: string, opts?: { silent?: boolean; filePath?: string }) => {
      const targetPath = opts?.filePath || activeFilePathRef.current || activeFilePath;
      if (!targetPath || storeRef.current.files[targetPath] === undefined) return;
      if (opts?.silent) {
        // Autosave senyap: tulis langsung ke store & localStorage sesuai path asli notebook tanpa menimpa file lain
        if (storeRef.current.files[targetPath] === nbJson) return;
        const next = cloneStore(storeRef.current);
        next.files[targetPath] = nbJson;
        if (saveUserStore(next)) {
          storeRef.current = next;
          setStore(next);
          if (activeFilePathRef.current === targetPath) {
            setActiveTextContent(nbJson);
          }
        }
        return;
      }
      const ok = commitStoreMutation((draft) => {
        draft.files[targetPath] = nbJson;
        return draft;
      });
      if (ok) {
        if (activeFilePathRef.current === targetPath) {
          setActiveTextContent(nbJson);
        }
        flash("Notebook tersimpan ke Workspace pribadi.");
      }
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
            body: JSON.stringify({
              session_id: `ws-${getEffectiveClientId()}-${activeFilePath}`,
              code: activeTextContent,
            }),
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
    flash(`${node.type === "folder" ? "Folder" : "File"} '${node.name}' dihapus (klik Undo bila keliru).`);
  };

  const confirmRenameNode = () => {
    if (!renameTarget) return;
    setRenameError("");
    const cleanNewName = renameValue.trim().replace(/[\\/:*?"<>|]+/g, "").replace(/\.\./g, "");
    if (!cleanNewName) {
      setRenameError("Nama tidak boleh kosong.");
      return;
    }
    if (cleanNewName === renameTarget.name) {
      setRenameTarget(null);
      return;
    }

    const parent = renameTarget.path.includes("/")
      ? renameTarget.path.slice(0, renameTarget.path.lastIndexOf("/"))
      : "";
    const newPath = parent ? `${parent}/${cleanNewName}` : cleanNewName;
    const oldPath = renameTarget.path;
    const isFolder = renameTarget.type === "folder";
    const cur = storeRef.current;

    if (!isFolder) {
      const ext = getExt(cleanNewName);
      if (!ALLOWED_EXTS.has(ext)) {
        setRenameError("Ekstensi file tidak didukung.");
        return;
      }
      if (cur.files[newPath] !== undefined) {
        setRenameError(`File '${cleanNewName}' sudah ada di folder ini.`);
        return;
      }
    } else {
      if (cur.folders.includes(newPath) || cur.files[newPath] !== undefined) {
        setRenameError(`Nama '${cleanNewName}' sudah digunakan.`);
        return;
      }
    }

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
        const content = activeFilePath === oldPath && activeFileExt !== ".ipynb" ? activeTextContent : draft.files[oldPath] ?? "";
        delete draft.files[oldPath];
        draft.files[newPath] = content;
      }
      return draft;
    }, nextActive);

    if (isFolder && selectedFolder === oldPath) setSelectedFolder(newPath);
    setRenameTarget(null);
    setRenameError("");
    flash(`Berhasil diubah nama menjadi '${cleanNewName}'.`);
  };

  const handleCreateScrapingTemplate = () => {
    const prefix = selectedFolder ? `${selectedFolder}/` : "";
    let fullPath = `${prefix}scraping_colab_starter.ipynb`;
    let idx = 2;
    while (storeRef.current.files[fullPath] !== undefined) {
      fullPath = `${prefix}scraping_colab_starter_${idx}.ipynb`;
      idx += 1;
    }
    const scrapingNb = {
      cells: [
        {
          cell_type: "markdown",
          metadata: {},
          source: [
            "# Web Scraping, Search Engine, Berita & X/Twitter (Mode Colab)\n",
            "Runtime cloud ZAA'DS sudah dilengkapi pustaka scraping siap pakai: `requests`, `beautifulsoup4`, `lxml`, `feedparser`, `ddgs` (DuckDuckGo), `googlesearch-python`, `trafilatura`, `tweepy`, `wikipedia`, `yfinance`, `textblob`, dan `wordcloud`.",
          ],
        },
        {
          cell_type: "code",
          execution_count: null,
          metadata: {},
          outputs: [],
          source: [
            "# 1. Scraping Halaman HTML & Tabel (BeautifulSoup + pandas.read_html)\n",
            "import requests\n",
            "from bs4 import BeautifulSoup\n",
            "import pandas as pd\n\n",
            "url = 'https://quotes.toscrape.com/'\n",
            "resp = requests.get(url, headers={'User-Agent': 'Mozilla/5.0'}, timeout=15)\n",
            "soup = BeautifulSoup(resp.text, 'lxml')\n\n",
            "rows = []\n",
            "for q in soup.select('.quote')[:8]:\n",
            "    rows.append({\n",
            "        'kutipan': q.select_one('.text').get_text(strip=True),\n",
            "        'penulis': q.select_one('.author').get_text(strip=True),\n",
            "        'tag': ', '.join(t.get_text(strip=True) for t in q.select('.tag'))\n",
            "    })\n\n",
            "df_quotes = pd.DataFrame(rows)\n",
            "print(f'Berhasil scraping {len(df_quotes)} kutipan:')\n",
            "df_quotes.head()",
          ],
        },
        {
          cell_type: "code",
          execution_count: null,
          metadata: {},
          outputs: [],
          source: [
            "# 2. Scraping Pencarian Web & Google News RSS (Tanpa API Key)\n",
            "from urllib.parse import quote\n",
            "import feedparser\n",
            "import pandas as pd\n",
            "from ddgs import DDGS\n\n",
            "kata_kunci = 'Data Science Indonesia'\n\n",
            "# A) Google News RSS (stabil, cepat, tanpa batas API)\n",
            "rss_url = f'https://news.google.com/rss/search?q={quote(kata_kunci)}&hl=id&gl=ID&ceid=ID:id'\n",
            "feed = feedparser.parse(rss_url)\n",
            "df_news = pd.DataFrame([\n",
            "    {'judul': e.title, 'terbit': getattr(e, 'published', ''), 'tautan': e.link}\n",
            "    for e in feed.entries[:8]\n",
            "])\n",
            "print('Google News RSS:', len(df_news), 'berita ditemukan')\n",
            "print(df_news[['judul', 'terbit']].head())\n\n",
            "# B) DuckDuckGo Web Search (ddgs)\n",
            "try:\n",
            "    ddg_res = list(DDGS().text(kata_kunci, max_results=5))\n",
            "    df_search = pd.DataFrame(ddg_res)\n",
            "    print('\\nDuckDuckGo Search:', len(df_search), 'hasil')\n",
            "    print(df_search[['title', 'href']].head())\n",
            "except Exception as exc:\n",
            "    print('Catatan DuckDuckGo:', exc)",
          ],
        },
        {
          cell_type: "code",
          execution_count: null,
          metadata: {},
          outputs: [],
          source: [
            "# 3. Scraping X / Twitter (API v2 tweepy) + Analisis Sentimen (TextBlob)\n",
            "import tweepy\n",
            "from textblob import TextBlob\n",
            "import pandas as pd\n\n",
            "# Isi Bearer Token milikmu dari developer.x.com untuk menarik tweet resmi X API v2:\n",
            "X_BEARER_TOKEN = ''\n\n",
            "if X_BEARER_TOKEN:\n",
            "    client = tweepy.Client(bearer_token=X_BEARER_TOKEN)\n",
            "    tweets = client.search_recent_tweets(query='data science lang:en -is:retweet', max_results=10)\n",
            "    texts = [t.text for t in (tweets.data or [])]\n",
            "else:\n",
            "    print('Mode demo: isi X_BEARER_TOKEN untuk menarik tweet langsung dari X API v2.')\n",
            "    texts = [\n",
            "        'Open source data science tools make machine learning super fast and accessible!',\n",
            "        'Training computer vision models with OpenCV and PyTorch is amazing.',\n",
            "        'Dirty missing values in raw datasets can be frustrating to clean.'\n",
            "    ]\n\n",
            "df_sent = pd.DataFrame([\n",
            "    {'teks': t, 'polaritas': round(TextBlob(t).sentiment.polarity, 3)}\n",
            "    for t in texts\n",
            "])\n",
            "df_sent",
          ],
        },
        {
          cell_type: "code",
          execution_count: null,
          metadata: {},
          outputs: [],
          source: [
            "# 4. Ekstraksi Artikel Penuh (trafilatura) & Data Saham/Kripto (yfinance)\n",
            "import trafilatura\n",
            "import yfinance as yf\n\n",
            "# Contoh unduh data saham 5 hari terakhir\n",
            "hist = yf.Ticker('BBCA.JK').history(period='5d')\n",
            "print('Saham BBCA.JK (5 hari terakhir):')\n",
            "print(hist[['Open', 'High', 'Low', 'Close', 'Volume']])\n\n",
            "# Contoh ekstrak teks bersih artikel web\n",
            "downloaded = trafilatura.fetch_url('https://en.wikipedia.org/wiki/Data_science')\n",
            "clean_text = trafilatura.extract(downloaded) or ''\n",
            "print('\\nCuplikan artikel bersih:', clean_text[:300], '...')",
          ],
        },
      ],
      metadata: {
        kernelspec: { display_name: "Python 3 (ZAA'DS Cloud)", language: "python", name: "python3" },
        language_info: { name: "python", version: "3.13" },
      },
      nbformat: 4,
      nbformat_minor: 5,
    };

    commitStoreMutation((draft) => {
      for (const anc of ancestorFolders(fullPath)) {
        if (!draft.folders.includes(anc)) draft.folders.push(anc);
      }
      draft.files[fullPath] = JSON.stringify(scrapingNb, null, 2);
      return draft;
    }, fullPath);
    if (selectedFolder) setExpanded((prev) => ({ ...prev, [selectedFolder]: true }));
    flash(`Template Scraping Colab '${fullPath}' siap dijalankan.`);
  };

  const handleDownloadActive = () => {
    if (!activeFilePath) return;
    const imgRec = parseImageRecord(activeTextContent);
    if (imgRec) {
      const a = document.createElement("a");
      a.href = imgRec.data_url;
      a.download = activeFilePath.split("/").pop() || "gambar.webp";
      a.click();
      return;
    }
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

  const workspaceImageItems: Array<{ path: string; record: CompressedImageRecord }> = [];
  const workspaceImageMap: Record<string, string> = {};
  for (const [fpath, rawContent] of Object.entries(store.files)) {
    if (!isImageExt(getExt(fpath))) continue;
    const rec = parseImageRecord(rawContent);
    if (!rec) continue;
    workspaceImageItems.push({ path: fpath, record: rec });
    workspaceImageMap[fpath] = rec.data_url;
    const base = fpath.split("/").pop() || fpath;
    if (!workspaceImageMap[base]) workspaceImageMap[base] = rec.data_url;
  }

  const handleOpenImageInNewPcdNotebook = (imgPath: string, imgRec: CompressedImageRecord) => {
    const stem = (imgPath.split("/").pop() || "gambar").replace(/\.[^/.]+$/, "");
    const prefix = selectedFolder ? `${selectedFolder}/` : "";
    const nbPath = uniqueUploadPath(storeRef.current.files, `${prefix}analisis_${stem}.ipynb`);
    const nbObj = {
      cells: [
        {
          cell_type: "markdown",
          metadata: {},
          source: [
            `# Analisis Citra Digital: ${imgPath}\n`,
            "\n",
            `### Pratinjau Citra Asli\n`,
            `![${imgPath}](${imgPath})`,
          ],
        },
        {
          cell_type: "code",
          execution_count: null,
          metadata: {},
          outputs: [],
          source: buildPythonImageLoaderSnippet(imgPath, imgRec)
            .split("\n")
            .map((l, i, arr) => (i < arr.length - 1 ? `${l}\n` : l)),
        },
        {
          cell_type: "code",
          execution_count: null,
          metadata: {},
          outputs: [],
          source: [
            "# Pengolahan Citra Digital (Grayscale, CLAHE / Sobel / Canny)\n",
            "import cv2\n",
            "gray = cv2.cvtColor(arr, cv2.COLOR_RGB2GRAY)\n",
            "clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8)).apply(gray)\n",
            "edges = cv2.Canny(clahe, 60, 150)\n\n",
            "fig, ax = plt.subplots(1, 3, figsize=(10, 3.2))\n",
            "ax[0].imshow(gray, cmap='gray'); ax[0].set_title('Grayscale'); ax[0].axis('off')\n",
            "ax[1].imshow(clahe, cmap='gray'); ax[1].set_title('CLAHE'); ax[1].axis('off')\n",
            "ax[2].imshow(edges, cmap='gray'); ax[2].set_title('Tepi Canny'); ax[2].axis('off')\n",
            "plt.tight_layout(); plt.show()\n",
          ],
        },
      ],
      metadata: {
        kernelspec: { display_name: "Python 3", language: "python", name: "python3" },
        language_info: { name: "python", version: "3.13" },
      },
      nbformat: 4,
      nbformat_minor: 5,
    };
    commitStoreMutation((draft) => {
      for (const anc of ancestorFolders(nbPath)) {
        if (!draft.folders.includes(anc)) draft.folders.push(anc);
      }
      draft.files[nbPath] = JSON.stringify(nbObj, null, 2);
      return draft;
    }, nbPath);
    expandAncestors([nbPath]);
    flash(`Notebook PCD '${nbPath}' dibuat dengan gambar '${imgPath}'.`);
  };

  const countFilesInFolder = (folderPath: string) =>
    Object.keys(store.files).filter((k) => k.startsWith(`${folderPath}/`)).length;

  const renderTree = (nodes: WorkspaceNode[], depth = 0) =>
    nodes.map((node) => {
      const isOpen = Boolean(expanded[node.path]);
      const isSelFolder = node.type === "folder" && selectedFolder === node.path;
      const isSelFile = node.type === "file" && activeFilePath === node.path;
      const isDropHere = node.type === "folder" && dropFolderTarget === node.path;
      const isBeingDragged = dragNode?.path === node.path;

      return (
        <div key={node.path}>
          <div
            draggable
            onDragStart={(e) => {
              e.stopPropagation();
              setDragNode({ path: node.path, type: node.type });
              e.dataTransfer.effectAllowed = "move";
              e.dataTransfer.setData(
                "application/x-zaads-node",
                JSON.stringify({ path: node.path, type: node.type })
              );
            }}
            onDragEnd={() => {
              setDragNode(null);
              setDropFolderTarget(null);
            }}
            onDragOver={(e) => {
              if (!isInternalDrag(e)) return;
              if (node.type === "folder") {
                e.preventDefault();
                e.stopPropagation();
                e.dataTransfer.dropEffect = "move";
                if (dropFolderTarget !== node.path) setDropFolderTarget(node.path);
              }
            }}
            onDragLeave={(e) => {
              if (node.type === "folder" && dropFolderTarget === node.path) {
                const rel = e.relatedTarget as Node | null;
                if (!e.currentTarget.contains(rel)) setDropFolderTarget(null);
              }
            }}
            onDrop={(e) => {
              if (!isInternalDrag(e) || node.type !== "folder") return;
              e.preventDefault();
              e.stopPropagation();
              let src = dragNode;
              if (!src) {
                try {
                  src = JSON.parse(e.dataTransfer.getData("application/x-zaads-node"));
                } catch {
                  src = null;
                }
              }
              setDragNode(null);
              setDropFolderTarget(null);
              if (src) {
                moveNodeToFolder(src.path, src.type, node.path);
              }
            }}
            style={{ paddingLeft: `${depth * 14 + 8}px` }}
            onClick={() => {
              if (node.type === "folder") {
                setExpanded((prev) => ({ ...prev, [node.path]: !prev[node.path] }));
                setSelectedFolder((prev) => (prev === node.path ? "" : node.path));
              } else {
                openFile(node.path);
              }
            }}
            title={
              node.type === "folder"
                ? "Klik buka/pilih folder, atau seret file ke sini"
                : "Klik buka file, atau seret ke folder untuk memindahkan"
            }
            className={`group flex items-center justify-between gap-1 rounded-lg py-1.5 pr-1.5 text-xs transition cursor-pointer select-none ${
              isBeingDragged ? "opacity-45" : ""
            } ${
              isDropHere
                ? "bg-[var(--accent)]/20 font-semibold text-[var(--accent)] ring-1 ring-[var(--accent)]"
                : isSelFile || isSelFolder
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
              ) : node.ext && isImageExt(node.ext) ? (
                <ImageIcon className="h-3.5 w-3.5 shrink-0 text-sky-500" />
              ) : (
                <FileText className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
              )}
              <span className="truncate">{node.name}</span>
            </div>
            <div className="flex shrink-0 items-center gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
              {node.type === "folder" && (
                <button
                  type="button"
                  title={`Unduh isi folder '${node.name}' sebagai ZIP`}
                  onClick={(e) => {
                    e.stopPropagation();
                    exportZipArchive(node.path);
                  }}
                  className="rounded p-1 text-[var(--text-secondary)] hover:text-[var(--accent)] cursor-pointer"
                >
                  <Archive className="h-3 w-3" />
                </button>
              )}
              <button
                type="button"
                title="Ganti nama"
                onClick={(e) => {
                  e.stopPropagation();
                  setRenameTarget(node);
                  setRenameValue(node.name);
                  setRenameError("");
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
          {node.type === "folder" && isOpen && node.children && (
            <div className="ml-3 border-l border-[var(--border-subtle)]/70 pl-0.5">
              {renderTree(node.children, depth + 1)}
            </div>
          )}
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
        accept=".ipynb,.py,.sql,.md,.txt,.json,.csv,.yaml,.yml,.toml,.sh,.ts,.tsx,.js,.jsx,.html,.css,.png,.jpg,.jpeg,.webp,.gif,.bmp"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) {
            void ingestUploadedFiles(e.target.files);
            e.target.value = "";
          }
        }}
      />
      {/* Hidden input khusus Impor Gambar (PNG, JPG, WebP, GIF, BMP -> kompres WebP) */}
      <input
        ref={imageInputRef}
        type="file"
        multiple
        accept="image/*,.png,.jpg,.jpeg,.webp,.gif,.bmp"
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
              Tujuan:{" "}
              <code className="font-mono text-[var(--accent)]">
                {selectedFolder ? `${selectedFolder}/` : "Root Workspace"}
              </code>
            </p>
            <p className="mt-2 font-mono text-[11px] text-[var(--text-secondary)]">
              Notebook (.ipynb maks 12 MB), Kode (.py/.sql/.csv maks 2 MB), &amp; Gambar (.png/.jpg/.webp/.bmp maks 5 MB, kompres WebP Cloudflare)
            </p>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus */}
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
              onChange={(e) => {
                setRenameValue(e.target.value);
                setRenameError("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") confirmRenameNode();
              }}
              className="mt-3 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-xs outline-none focus:border-[var(--accent)]"
            />
            {renameError && <p className="mt-1.5 text-[11px] text-rose-500">{renameError}</p>}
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

      {/* Modal Impor Dataset dari Google Drive Publik */}
      {gdriveOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CloudDownload className="h-4 w-4 text-[var(--accent)]" />
                <h2 className="text-sm font-bold">Impor Dataset dari Google Drive Publik</h2>
              </div>
              <button type="button" onClick={() => setGdriveOpen(false)} className="p-1 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
              Tempel link file Google Drive publik (<code>Anyone with the link</code>) berupa <code>.zip</code>, <code>.csv</code>, <code>.parquet</code>, atau gambar. File otomatis diekstrak di server backend agar bisa langsung dijalankan di notebook.
            </p>
            <div className="mt-2.5 rounded-lg border border-[var(--accent)]/30 bg-[var(--accent)]/8 px-3 py-2 text-[11px] text-[var(--text-primary)]">
              <b>Batas Maksimal Dataset:</b> {MAX_GDRIVE_DATASET_MB} MB total per akun (maks 120 file di dalam arsip ZIP).
            </div>
            <input
              autoFocus
              type="url"
              value={gdriveUrl}
              onChange={(e) => {
                setGdriveUrl(e.target.value);
                setGdriveError("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") void handleGDriveImport();
              }}
              placeholder="https://drive.google.com/file/d/FILE_ID/view?usp=sharing"
              className="mt-3 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-xs outline-none focus:border-[var(--accent)]"
            />
            {gdriveError && <p className="mt-2 text-xs text-rose-500">{gdriveError}</p>}
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setGdriveOpen(false)}
                className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={gdriveLoading}
                onClick={() => void handleGDriveImport()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
              >
                {gdriveLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{gdriveLoading ? "Mengunduh..." : "Impor ke Workspace"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header Workspace & Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Workspace Pribadi, Folder & Pembuat Notebook</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Ruang kerja bersih khusus akunmu: buat folder, notebook (.ipynb), skrip (.py), atau seret dan lepas (drag & drop) file dari komputermu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {uploadingImage && (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500/15 px-2.5 py-1.5 font-semibold text-sky-600 dark:text-sky-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Kompresi Cloudflare / WebP...</span>
            </span>
          )}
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
            onClick={handleCreateScrapingTemplate}
            title="Buat notebook siap jalan untuk Web Scraping, Google Search/News, X/Twitter, & yfinance"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-semibold hover:border-[var(--accent)] cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Template Scraping</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setGdriveOpen(true);
              setGdriveError("");
            }}
            title="Impor dataset publik (.zip / .csv / gambar) dari Google Drive (maks 25 MB)"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-semibold hover:border-[var(--accent)] cursor-pointer"
          >
            <CloudDownload className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Google Drive</span>
          </button>
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            title="Impor gambar (.png, .jpg, .webp, .gif, .bmp maks 5 MB) dengan kompresi WebP otomatis"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-semibold hover:border-[var(--accent)] cursor-pointer"
          >
            <ImageIcon className="h-3.5 w-3.5 text-sky-500" />
            <span>Impor Gambar</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Unggah file kode, notebook, atau gambar (kompres WebP Cloudflare maks 5 MB)"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-semibold hover:border-[var(--accent)] cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Unggah</span>
          </button>
          <button
            type="button"
            disabled={totalFilesCount === 0}
            onClick={() => exportZipArchive()}
            title="Unduh seluruh Workspace dan hasil running notebook sebagai ZIP"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-semibold hover:border-[var(--accent)] disabled:opacity-40 cursor-pointer"
          >
            <Archive className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Unduh ZIP</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCreateMode("folder");
              setNewName("");
              setFormError("");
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
              setFormError("");
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-semibold hover:border-[var(--accent)] cursor-pointer"
          >
            <FilePlus2 className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>File Baru</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCreateMode("notebook");
              setNewName("");
              setFormError("");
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
            <div className="w-full sm:min-w-[220px] sm:flex-1">
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                {createMode === "folder"
                  ? "Nama Folder Baru"
                  : createMode === "notebook"
                  ? "Nama Notebook Baru (.ipynb)"
                  : "Nama File Kustom (ketik ekstensi sendiri: .py, .ipynb, .sql, .md, dll)"}{" "}
                {selectedFolder ? `(di dalam ${selectedFolder}/)` : "(di root workspace)"}
              </label>
              <input
                autoFocus
                type="text"
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  setFormError("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCreateSubmit();
                }}
                placeholder={
                  createMode === "folder"
                    ? "contoh: proyek_cnn"
                    : createMode === "notebook"
                    ? "contoh: latihan_xgboost.ipynb"
                    : "contoh: train.py, analisis.ipynb, src/utils.py, query.sql"
                }
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-xs outline-none focus:border-[var(--accent)]"
              />
              {createMode === "file" && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-[var(--text-secondary)]">Ekstensi cepat:</span>
                  {QUICK_EXT_CHIPS.map((ext) => (
                    <button
                      key={ext}
                      type="button"
                      onClick={() => {
                        const base = newName.trim()
                          ? newName.trim().replace(/\.[^/.]+$/, "")
                          : ext === ".ipynb"
                          ? "notebook_baru"
                          : "file_baru";
                        setNewName(`${base}${ext}`);
                        setFormError("");
                      }}
                      className={`rounded-md border px-2 py-0.5 font-mono text-[11px] transition cursor-pointer ${
                        newName.toLowerCase().endsWith(ext)
                          ? "border-[var(--accent)] bg-[var(--accent)]/15 font-semibold text-[var(--accent)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent)]"
                      }`}
                    >
                      {ext}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {(createMode === "notebook" || (createMode === "file" && newName.trim().toLowerCase().endsWith(".ipynb"))) && (
              <div className="w-full sm:w-auto sm:min-w-[210px]">
                <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Template Starter</label>
                <select
                  value={nbTemplate}
                  onChange={(e) => setNbTemplate(e.target.value as NbTemplateId)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
                >
                  <option value="blank">Notebook Kosong (Mulai Bersih)</option>
                  <option value="ml">Tabular ML & OOF CV (5 Fold)</option>
                  <option value="eda">EDA & Pandas (Titanic)</option>
                  <option value="pcd">Pengolahan Citra Digital (PCD & OpenCV)</option>
                  <option value="dl">Deep Learning & PyTorch</option>
                  <option value="scraping">Web Scraping & Google News (Colab)</option>
                  <option value="sql">Big Data SQL (DuckDB & Polars)</option>
                  <option value="nlp">NLP & Analisis Sentimen Indonesia</option>
                </select>
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setCreateMode(null);
                  setFormError("");
                }}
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
          {formError && <p className="mt-2 text-xs text-rose-500">{formError}</p>}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Sidebar Direktori File & Folder + Zona Drop Lokal */}
        <div className="flex flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 xl:col-span-3">
          <div className="mb-2 flex items-center justify-between gap-1 border-b border-[var(--border-subtle)] pb-2 text-xs">
            <span className="truncate font-bold">Explorer ({totalFilesCount})</span>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                title="File Baru Kustom (.py, .ipynb, .sql, dll)"
                onClick={() => {
                  setCreateMode("file");
                  setNewName("");
                  setFormError("");
                }}
                className="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)] cursor-pointer"
              >
                <FilePlus2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Folder Baru"
                onClick={() => {
                  setCreateMode("folder");
                  setNewName("");
                  setFormError("");
                }}
                className="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)] cursor-pointer"
              >
                <FolderPlus className="h-3.5 w-3.5" />
              </button>
              <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                {runtimeBadge}
              </span>
            </div>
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

          {/* Drop target Root saat sedang menyeret file/folder dari dalam subfolder (gaya VS Code) */}
          {dragNode && (
            <div
              onDragOver={(e) => {
                if (!isInternalDrag(e)) return;
                e.preventDefault();
                e.stopPropagation();
                e.dataTransfer.dropEffect = "move";
                if (dropFolderTarget !== "__ROOT__") setDropFolderTarget("__ROOT__");
              }}
              onDragLeave={() => {
                if (dropFolderTarget === "__ROOT__") setDropFolderTarget(null);
              }}
              onDrop={(e) => {
                if (!isInternalDrag(e)) return;
                e.preventDefault();
                e.stopPropagation();
                const src = dragNode;
                setDragNode(null);
                setDropFolderTarget(null);
                if (src) moveNodeToFolder(src.path, src.type, "__ROOT__");
              }}
              className={`mb-2 rounded-lg border border-dashed px-2.5 py-1.5 text-center font-mono text-[11px] transition ${
                dropFolderTarget === "__ROOT__"
                  ? "border-[var(--accent)] bg-[var(--accent)]/15 font-semibold text-[var(--accent)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
              }`}
            >
              Lepas di sini untuk pindah ke Root /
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
            <div
              onDragOver={(e) => {
                if (!isInternalDrag(e)) return;
                if (e.target === e.currentTarget) {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  if (dropFolderTarget !== "__ROOT__") setDropFolderTarget("__ROOT__");
                }
              }}
              onDrop={(e) => {
                if (!isInternalDrag(e) || e.target !== e.currentTarget) return;
                e.preventDefault();
                const src = dragNode;
                setDragNode(null);
                setDropFolderTarget(null);
                if (src) moveNodeToFolder(src.path, src.type, "__ROOT__");
              }}
              className="max-h-[560px] flex-1 space-y-0.5 overflow-y-auto pb-6"
            >
              {renderTree(tree)}
            </div>
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-3 flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 text-[11px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Tarik &amp; lepas file / gambar ke sini</span>
          </button>

          <p className="mt-2 rounded-lg bg-[var(--bg-canvas)] px-2.5 py-2 text-[10px] leading-relaxed text-[var(--text-secondary)]">
            <b>Batas Cloud:</b> Gambar maks <b>5 MB</b>/file (kompres WebP Cloudflare, maks {MAX_IMAGES_PER_WORKSPACE} gambar) · Dataset / Google Drive maks <b>{MAX_GDRIVE_DATASET_MB} MB</b> total · Notebook maks <b>12 MB</b>.
          </p>
        </div>

        {/* Area Editor & Runner Terpadu */}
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
                    setFormError("");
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
                    setFormError("");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 font-semibold hover:border-[var(--accent)] cursor-pointer"
                >
                  <FolderPlus className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>Buat Folder</span>
                </button>
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 font-semibold hover:border-[var(--accent)] cursor-pointer"
                >
                  <ImageIcon className="h-3.5 w-3.5 text-sky-500" />
                  <span>Impor Gambar</span>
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
              workspaceMode
              workspaceFilePath={activeFilePath}
              workspaceImages={workspaceImageItems}
              onUploadImageToWorkspace={uploadImagesIntoWorkspaceOnly}
              onSaveNotebook={handleSaveNotebookFromWorkbench}
            />
          ) : activeFileExt && isImageExt(activeFileExt) && parseImageRecord(activeTextContent) ? (
            (() => {
              const imgRec = parseImageRecord(activeTextContent)!;
              const pySnippet = buildPythonImageLoaderSnippet(activeFilePath, imgRec);
              const mdSnippet = `![${activeFilePath}](${activeFilePath})`;
              return (
                <div className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <ImageIcon className="h-4 w-4 shrink-0 text-sky-500" />
                        <span className="truncate font-mono text-xs font-bold text-[var(--accent)]">
                          {activeFilePath}
                        </span>
                      </div>
                      <p className="mt-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                        {imgRec.width} x {imgRec.height} px · Asli {(imgRec.original_bytes / 1024).toFixed(1)} KB -&gt; WebP{" "}
                        {(imgRec.compressed_bytes / 1024).toFixed(1)} KB (Hemat {imgRec.saved_pct}%) · {imgRec.compressed_by}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => handleOpenImageInNewPcdNotebook(activeFilePath, imgRec)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 font-semibold text-white hover:opacity-95 cursor-pointer"
                      >
                        <Code2 className="h-3.5 w-3.5" />
                        <span>Buka di Notebook PCD</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard.writeText(pySnippet);
                          flash("Kode Python PIL siap jalan disalin.");
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 font-semibold hover:border-[var(--accent)] cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>Salin Kode PIL</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard.writeText(mdSnippet);
                          flash("Sintaks gambar Markdown disalin.");
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 font-semibold hover:border-[var(--accent)] cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>Salin Markdown</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadActive}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 font-semibold hover:border-[var(--accent)] cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Unduh WebP</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-center overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                    <img
                      src={imgRec.data_url}
                      alt={activeFilePath}
                      className="max-h-[480px] max-w-full rounded-lg object-contain shadow-sm"
                    />
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[var(--accent)]">{activeFilePath}</span>
                  {isTextDirty && (
                    <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                      Belum disimpan (Ctrl+S)
                    </span>
                  )}
                </div>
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
                  {activeFileExt === ".md" && (
                    <div className="inline-flex overflow-hidden rounded-lg border border-[var(--border-subtle)]">
                      {(["split", "edit", "preview"] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setMdViewMode(m)}
                          className={`px-2.5 py-1.5 font-semibold capitalize cursor-pointer ${
                            mdViewMode === m
                              ? "bg-[var(--accent)] text-white"
                              : "bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          {m === "split" ? "Split Live" : m === "edit" ? "Edit" : "Pratinjau"}
                        </button>
                      ))}
                    </div>
                  )}
                  {activeFileExt === ".csv" && (
                    <button
                      type="button"
                      onClick={() => setCsvTableView((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 font-semibold hover:border-[var(--accent)] cursor-pointer"
                    >
                      <Table2 className="h-3.5 w-3.5 text-[var(--accent)]" />
                      <span>{csvTableView ? "Edit CSV Mentah" : "Pratinjau Tabel"}</span>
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

              {activeFileExt === ".md" ? (
                <div className="space-y-2.5">
                  {mdViewMode !== "preview" && (
                    <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-[11px]">
                      {[
                        { label: "H1 #", tok: "\n# Judul Utama\n" },
                        { label: "H2 ##", tok: "\n## Subjudul\n" },
                        { label: "H3 ###", tok: "\n### Bagian\n" },
                        { label: "B", tok: "**teks tebal**" },
                        { label: "I", tok: "*teks miring*" },
                        { label: "</>", tok: "\n```python\nprint('halo')\n```\n" },
                        { label: "LaTeX", tok: "\n$$y = w_0 + \\sum w_i x_i$$\n" },
                        { label: "• List", tok: "\n* Poin 1\n* Poin 2\n" },
                        { label: "☑ Task", tok: "\n- [x] Selesai\n- [ ] Berikutnya\n" },
                      ].map((b) => (
                        <button
                          key={b.label}
                          type="button"
                          onClick={() => setActiveTextContent((prev) => `${prev}${b.tok}`)}
                          className="rounded px-2 py-0.5 font-mono font-semibold hover:bg-[var(--bg-surface)] hover:text-[var(--accent)] cursor-pointer"
                        >
                          {b.label}
                        </button>
                      ))}
                      {workspaceImageItems.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            const firstImg = workspaceImageItems[0];
                            setActiveTextContent((prev) => `${prev}\n![${firstImg.path}](${firstImg.path})\n`);
                          }}
                          className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-semibold hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
                        >
                          <ImageIcon className="h-3 w-3" />
                          <span>+ Sisip Gambar</span>
                        </button>
                      )}
                    </div>
                  )}
                  <div className={`grid gap-3 ${mdViewMode === "split" ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"}`}>
                    {mdViewMode !== "preview" && (
                      <textarea
                        value={activeTextContent}
                        onChange={(e) => setActiveTextContent(e.target.value)}
                        rows={16}
                        placeholder="# Judul Utama\n## Subjudul\n### Bagian Detail\nTulis catatan Markdown, rumus $$LaTeX$$, dan ![gambar](nama.webp)..."
                        className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-mono text-xs leading-relaxed outline-none focus:border-[var(--accent)]"
                      />
                    )}
                    {mdViewMode !== "edit" && (
                      <div className="min-h-[320px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                        <MarkdownViewer content={activeTextContent} workspaceImages={workspaceImageMap} />
                      </div>
                    )}
                  </div>
                </div>
              ) : activeFileExt === ".csv" && csvTableView ? (
                (() => {
                  const lines = activeTextContent.split(/\r?\n/).filter((l) => l.trim().length > 0);
                  const rows = lines.slice(0, 101).map((l) => l.split(","));
                  const header = rows[0] || [];
                  const body = rows.slice(1);
                  return (
                    <div className="space-y-2">
                      <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                        Pratinjau CSV: {Math.max(0, lines.length - 1)} baris × {header.length} kolom (menampilkan maks 100 baris pertama).
                      </p>
                      <div className="df-output max-h-[420px] overflow-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                        <table>
                          <thead>
                            <tr>
                              {header.map((h, i) => (
                                <th key={i}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {body.map((r, ri) => (
                              <tr key={ri}>
                                {header.map((_, ci) => (
                                  <td key={ci}>{r[ci] ?? ""}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <CodeCellEditor
                  value={activeTextContent}
                  onChange={setActiveTextContent}
                  language={activeFileExt === ".sql" ? "sql" : "python"}
                  minHeight="320px"
                  onRunShortcut={activeFileExt === ".py" ? () => void handleRunPythonScript() : undefined}
                />
              )}
              <CellOutputRenderer outputs={scriptOutputs} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
