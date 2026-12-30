"use client";

import { useEffect, useRef, useState } from "react";
import { Terminal } from "lucide-react";

type SceneMode = "lattice" | "wave" | "grid" | "matrix";
type ShellFlavor = "pwsh" | "bash" | "cmd";

interface TermLine {
  kind: "cmd" | "out" | "accent" | "warn";
  text: string;
}

interface VfsNode {
  type: "dir" | "file";
  content?: string;
  children?: Record<string, VfsNode>;
}

function createInitialVfs(): VfsNode {
  return {
    type: "dir",
    children: {
      kurikulum: {
        type: "dir",
        children: {
          "minggu_01_python.md": {
            type: "file",
            content: "# Minggu 01: Fondasi Python, Variabel, List, Dict, & Fungsi (5 Kuis Instan)",
          },
          "minggu_26_xgboost.md": {
            type: "file",
            content: "# Minggu 26: XGBoost, LightGBM, CatBoost, Optuna Tuning, & SHAP",
          },
          "minggu_45_pcd_cv.md": {
            type: "file",
            content: "# Minggu 45: Pengolahan Citra Digital (CLAHE, Canny, Morfologi) & PyTorch CNN",
          },
          "minggu_57_ai_agents.md": {
            type: "file",
            content: "# Minggu 57: Transformer, RAG, Fine Tuning LoRA, & AI Agents Produksi",
          },
        },
      },
      notebooks: {
        type: "dir",
        children: {
          "01_python_dasar.ipynb": {
            type: "file",
            content: "[Notebook Wajib 01] 14 cell interaktif + 5 soal kuis Python dasar.",
          },
          "a01_xgboost_lightgbm_catboost.ipynb": {
            type: "file",
            content: "[Notebook Lanjutan A01] GBDT + Optuna + SHAP Explainability.",
          },
          "a08_pcd_step_by_step.ipynb": {
            type: "file",
            content: "[Notebook Lanjutan A08] Akuisisi citra, filter spasial, CLAHE, dan deteksi tepi.",
          },
          "a10_tabular_grandmaster_dl.ipynb": {
            type: "file",
            content: "[Notebook Lanjutan A10] OOF Target Encoding, GroupKFold, Rank Blend, & Tabular DL.",
          },
        },
      },
      datasets: {
        type: "dir",
        children: {
          "titanic_clean.csv": { type: "file", content: "891 baris x 12 kolom | Klasifikasi biner pemula." },
          "credit_imbalanced.csv": { type: "file", content: "28.480 baris | Fraud detection PR AUC & kalibrasi." },
          "events_bigdata.parquet": { type: "file", content: "1.740.000 baris Parquet ZSTD | DuckDB & Polars OLAP." },
          "pcd_samples_106.zip": { type: "file", content: "106 citra ringan (102,6 KB) untuk praktik PCD & CNN." },
        },
      },
      sql: {
        type: "dir",
        children: {
          "q01_select_filter.sql": { type: "file", content: "SELECT * FROM transaksi WHERE total > 100000 ORDER BY tanggal DESC;" },
          "q15_window_rank.sql": { type: "file", content: "SELECT kota, produk, RANK() OVER (PARTITION BY kota ORDER BY omzet DESC) FROM penjualan;" },
          "q20_duckdb_olap.sql": { type: "file", content: "SELECT bulan, COUNT(*) AS rows FROM 'events_bigdata.parquet' GROUP BY bulan;" },
        },
      },
      "README.md": {
        type: "file",
        content: "ZAA'DS (From Beginner to Advanced) | 57 Minggu, 38 Notebook, 470 Kuis, AI Tutor 5 Lapis.",
      },
      "docker-compose.yml": {
        type: "file",
        content: "services: [frontend:3000, backend:8000 (GPU RTX Ready), postgres:5432]",
      },
      LICENSE: {
        type: "file",
        content: "MIT License (c) ZAA'DS Open Source Workbench.",
      },
    },
  };
}

const INITIAL_LINES: TermLine[] = [
  { kind: "accent", text: "ZAA'DS 3D Shell [PowerShell | Linux Bash | Windows CMD]" },
  { kind: "out", text: "Coba: ls, dir, cd notebooks, tree, cat README.md, neofetch, run ml, sql, cv, help." },
];

const QUICK_CMDS = [
  { cmd: "start", label: "start" },
  { cmd: "run ml", label: "run ml" },
  { cmd: "sql", label: "sql" },
  { cmd: "cv", label: "cv" },
  { cmd: "ls", label: "ls / dir" },
  { cmd: "tree", label: "tree" },
  { cmd: "neofetch", label: "neofetch" },
  { cmd: "help", label: "help" },
];

const ALL_COMMAND_NAMES = [
  "start",
  "run ml",
  "ml",
  "sql",
  "cv",
  "pcd",
  "status",
  "help",
  "man",
  "clear",
  "cls",
  "dir",
  "ls",
  "ll",
  "cd",
  "pwd",
  "tree",
  "cat",
  "type",
  "head",
  "mkdir",
  "md",
  "touch",
  "rm",
  "del",
  "echo",
  "grep",
  "findstr",
  "find",
  "whoami",
  "hostname",
  "uname",
  "ver",
  "date",
  "ps",
  "top",
  "ping",
  "neofetch",
  "fastfetch",
  "env",
  "history",
  "python",
  "python3",
  "pip",
  "git",
  "docker",
  "nvidia-smi",
  "pwsh",
  "bash",
  "cmd",
];

function getNodeAt(root: VfsNode, pathParts: string[]): VfsNode | null {
  let cur: VfsNode = root;
  for (const part of pathParts) {
    if (cur.type !== "dir" || !cur.children || !cur.children[part]) return null;
    cur = cur.children[part];
  }
  return cur;
}

function resolvePathParts(cwd: string[], rawTarget: string): string[] {
  const cleaned = rawTarget.trim().replace(/^["']|["']$/g, "").replace(/\\/g, "/");
  if (!cleaned || cleaned === "~" || cleaned === "/") return [];
  const base = cleaned.startsWith("/") || cleaned.startsWith("~/") ? [] : [...cwd];
  const segments = cleaned.replace(/^~\/?/, "").split("/").filter(Boolean);
  for (const seg of segments) {
    if (seg === ".") continue;
    if (seg === "..") {
      base.pop();
    } else {
      base.push(seg);
    }
  }
  return base;
}

function formatPrompt(flavor: ShellFlavor, cwd: string[]): string {
  if (flavor === "bash") {
    const sub = cwd.length ? `/${cwd.join("/")}` : "";
    return `learner@zaa-ds:~/ZAA-DS${sub}$`;
  }
  if (flavor === "cmd") {
    const sub = cwd.length ? `\\${cwd.join("\\")}` : "";
    return `C:\\ZAA-DS${sub}>`;
  }
  const sub = cwd.length ? `\\${cwd.join("\\")}` : "";
  return `PS C:\\ZAA-DS${sub}>`;
}

export function PowerShellThreeHero() {
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<SceneMode>("lattice");
  const pulseRef = useRef<number>(0);
  const logContainerRef = useRef<HTMLDivElement>(null);
  const vfsRef = useRef<VfsNode>(createInitialVfs());

  const [sceneMode, setSceneMode] = useState<SceneMode>("lattice");
  const [shellFlavor, setShellFlavor] = useState<ShellFlavor>("pwsh");
  const [cwd, setCwd] = useState<string[]>([]);
  const [lines, setLines] = useState<TermLine[]>(INITIAL_LINES);
  const [cmdInput, setCmdInput] = useState("");
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [webglReady, setWebglReady] = useState(false);
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    modeRef.current = sceneMode;
    pulseRef.current = 1.0;
  }, [sceneMode]);

  useEffect(() => {
    const el = logContainerRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [lines.length]);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    // Hormati prefers-reduced-motion agar hemat CPU/baterai dan tetap ringan
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setWebglOk(false);
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let cleanup = () => {};

    const startThree = async () => {
      if (cancelled) return;
      try {
        const THREE = await import("three");
        if (cancelled || !host) return;

        const width = Math.max(260, host.clientWidth);
        const height = Math.max(210, host.clientHeight);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
        camera.position.set(0, 0.4, 5.2);

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setSize(width, height);
        host.innerHTML = "";
        host.appendChild(renderer.domElement);

        const rootGroup = new THREE.Group();
        scene.add(rootGroup);

        const coreGeo = new THREE.IcosahedronGeometry(1.35, 1);
        const coreMat = new THREE.MeshBasicMaterial({
          color: 0x2f7d57,
          wireframe: true,
          transparent: true,
          opacity: 0.55,
        });
        const coreMesh = new THREE.Mesh(coreGeo, coreMat);
        rootGroup.add(coreMesh);

        const count = 220;
        const positions = new Float32Array(count * 3);
        const targets = new Float32Array(count * 3);

        const computeTargets = (mode: SceneMode) => {
          for (let i = 0; i < count; i++) {
            const idx = i * 3;
            if (mode === "lattice") {
              const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
              const theta = Math.PI * (1 + Math.sqrt(5)) * i;
              const r = 1.95 + (i % 5) * 0.12;
              targets[idx] = r * Math.sin(phi) * Math.cos(theta);
              targets[idx + 1] = r * Math.sin(phi) * Math.sin(theta);
              targets[idx + 2] = r * Math.cos(phi);
            } else if (mode === "wave") {
              const cols = 16;
              const row = Math.floor(i / cols);
              const col = i % cols;
              const x = (col - cols / 2) * 0.28;
              const z = (row - count / cols / 2) * 0.28;
              const y = Math.sin(x * 1.4) * Math.cos(z * 1.4) * 0.85;
              targets[idx] = x;
              targets[idx + 1] = y;
              targets[idx + 2] = z;
            } else if (mode === "grid") {
              const side = 6;
              const gx = i % side;
              const gy = Math.floor(i / side) % side;
              const gz = Math.floor(i / (side * side)) % side;
              targets[idx] = (gx - 2.5) * 0.52;
              targets[idx + 1] = (gy - 2.5) * 0.52;
              targets[idx + 2] = (gz - 2.5) * 0.52;
            } else {
              const cols = 16;
              const row = Math.floor(i / cols);
              const col = i % cols;
              targets[idx] = (col - cols / 2) * 0.26;
              targets[idx + 1] = (row - count / cols / 2) * 0.26;
              targets[idx + 2] = ((row + col) % 3) * 0.22 - 0.2;
            }
          }
        };

        computeTargets(modeRef.current);
        positions.set(targets);

        const ptGeo = new THREE.BufferGeometry();
        ptGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        const ptMat = new THREE.PointsMaterial({
          color: 0x58c08a,
          size: 0.07,
          transparent: true,
          opacity: 0.92,
        });
        const points = new THREE.Points(ptGeo, ptMat);
        rootGroup.add(points);

        const ringGeo = new THREE.TorusGeometry(2.35, 0.012, 10, 72);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0x2f7d57,
          transparent: true,
          opacity: 0.35,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / 2.6;
        rootGroup.add(ring);

        let pointerX = 0;
        let pointerY = 0;
        const onPointerMove = (e: PointerEvent) => {
          const rect = host.getBoundingClientRect();
          pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        };
        host.addEventListener("pointermove", onPointerMove, { passive: true });

        const ro = new ResizeObserver(() => {
          const w = Math.max(260, host.clientWidth);
          const h = Math.max(210, host.clientHeight);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        });
        ro.observe(host);

        let inViewport = true;
        const io = new IntersectionObserver(
          (entries) => {
            inViewport = entries[0]?.isIntersecting ?? true;
            if (inViewport && !rafId && !cancelled) animate();
          },
          { threshold: 0.05 }
        );
        io.observe(host);

        const onVis = () => {
          if (document.visibilityState === "visible" && inViewport && !rafId && !cancelled) {
            animate();
          }
        };
        document.addEventListener("visibilitychange", onVis);

        let lastMode: SceneMode = modeRef.current;
        const clock = new THREE.Clock();

        const animate = () => {
          if (cancelled || !inViewport || document.visibilityState === "hidden") {
            rafId = 0;
            return;
          }
          rafId = requestAnimationFrame(animate);
          const t = clock.getElapsedTime();

          if (modeRef.current !== lastMode) {
            lastMode = modeRef.current;
            computeTargets(lastMode);
          }

          const posAttr = ptGeo.getAttribute("position") as import("three").BufferAttribute;
          const arr = posAttr.array as Float32Array;
          for (let i = 0; i < arr.length; i++) {
            arr[i] += (targets[i] - arr[i]) * 0.08;
          }
          posAttr.needsUpdate = true;

          if (pulseRef.current > 0.01) {
            pulseRef.current *= 0.94;
          }
          const scale = 1 + pulseRef.current * 0.12;
          coreMesh.scale.setScalar(modeRef.current === "lattice" ? scale : scale * 0.65);
          coreMat.opacity = modeRef.current === "lattice" ? 0.55 : 0.22;

          rootGroup.rotation.y += 0.0045 + pointerX * 0.008;
          rootGroup.rotation.x += (pointerY * 0.35 - rootGroup.rotation.x) * 0.04;
          ring.rotation.z = t * 0.25;

          renderer.render(scene, camera);
        };
        setWebglReady(true);
        animate();

        cleanup = () => {
          cancelAnimationFrame(rafId);
          rafId = 0;
          io.disconnect();
          ro.disconnect();
          document.removeEventListener("visibilitychange", onVis);
          host.removeEventListener("pointermove", onPointerMove);
          coreGeo.dispose();
          coreMat.dispose();
          ptGeo.dispose();
          ptMat.dispose();
          ringGeo.dispose();
          ringMat.dispose();
          renderer.dispose();
        };
      } catch {
        setWebglOk(false);
      }
    };

    // Tunda impor Three.js setelah first paint agar LCP & TBT tetap super cepat
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId: number | null = null;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    if (typeof w.requestIdleCallback === "function") {
      idleId = w.requestIdleCallback(() => void startThree(), { timeout: 650 });
    } else {
      timerId = setTimeout(() => void startThree(), 280);
    }

    return () => {
      cancelled = true;
      if (idleId !== null && typeof w.cancelIdleCallback === "function") w.cancelIdleCallback(idleId);
      if (timerId !== null) clearTimeout(timerId);
      cleanup();
    };
  }, []);

  const runCommand = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;

    setCmdHistory((prev) => [...prev.slice(-30), cmd]);
    setHistoryIdx(-1);

    const promptPrefix = formatPrompt(shellFlavor, cwd);
    const parts = cmd.split(/\s+/);
    const head = parts[0].toLowerCase();
    const args = parts.slice(1);
    const argStr = cmd.slice(parts[0].length).trim();
    const lower = cmd.toLowerCase();

    if (head === "clear" || head === "cls") {
      setLines(INITIAL_LINES);
      return;
    }

    const next: TermLine[] = [{ kind: "cmd", text: `${promptPrefix} ${cmd}` }];
    const root = vfsRef.current;

    // 1. ZAA'DS 3D Modes & Platform Commands
    if (head === "help" || head === "man" || head === "get-help" || lower === "/?") {
      next.push(
        { kind: "accent", text: "=== Mode 3D ZAA'DS ===" },
        { kind: "out", text: "  start | run ml | sql | cv | status" },
        { kind: "accent", text: "=== PowerShell / Linux Bash / Windows CMD ===" },
        { kind: "out", text: "  ls, dir, ll, gci       -> Lihat isi folder saat ini" },
        { kind: "out", text: "  cd <dir>, cd .., pwd   -> Pindah atau cek direktori" },
        { kind: "out", text: "  tree                   -> Pohon struktur proyek ZAA'DS" },
        { kind: "out", text: "  cat / type <file>      -> Baca isi file" },
        { kind: "out", text: "  mkdir, touch, rm, del  -> Buat atau hapus folder/file virtual" },
        { kind: "out", text: "  grep, find, echo       -> Cari teks atau cetak output" },
        { kind: "out", text: "  whoami, uname, ver, date, ps, ping, neofetch, env, history" },
        { kind: "out", text: "  python, pip list, git status, git log, docker ps, nvidia-smi" },
        { kind: "out", text: "  pwsh | bash | cmd      -> Ganti gaya prompt shell | clear / cls" }
      );
    } else if (lower === "start") {
      setSceneMode("lattice");
      next.push(
        { kind: "accent", text: "[OK] Mode Neural Lattice 3D aktif." },
        { kind: "out", text: "57 minggu kurikulum | 38 notebook | 470 kuis instan | 21 dataset." }
      );
    } else if (lower === "run ml" || head === "ml") {
      setSceneMode("wave");
      next.push(
        { kind: "accent", text: "[RUN] Menjalankan simulasi OOF GroupKFold (GBDT + Neural MLP)..." },
        { kind: "out", text: "HistGradientBoosting ROC AUC: 0.894 | Rank Blend: 0.912 | Leakage: 0" }
      );
    } else if (head === "sql") {
      setSceneMode("grid");
      next.push(
        { kind: "accent", text: "[SQL] DuckDB OLAP & SQLite Read Only aktif." },
        { kind: "out", text: "20 query referensi Q01 s.d. Q20 | 30 tantangan Auto Grader siap." }
      );
    } else if (head === "cv" || head === "pcd") {
      setSceneMode("matrix");
      next.push(
        { kind: "accent", text: "[CV] Matriks piksel citra RGB/Grayscale + HOG/CNN aktif." },
        { kind: "out", text: "106 dataset gambar ringan (102,6 KB) siap dijalankan di notebook a08 & a09." }
      );
    } else if (head === "status") {
      setSceneMode("lattice");
      next.push(
        { kind: "accent", text: "[HA] Klaster 2 Node Railway Round Robin + Browser WASM aktif." },
        { kind: "out", text: "Keamanan: 7 lapis Cloudflare Audit + CORS RBAC | AI Tutor: 5 lapis." }
      );

    // 2. Shell Flavor Switcher (PowerShell / Linux Bash / Windows CMD)
    } else if (head === "pwsh" || head === "powershell") {
      setShellFlavor("pwsh");
      next.push({ kind: "accent", text: "Beralih ke mode prompt Windows PowerShell." });
    } else if (head === "bash" || head === "sh" || head === "linux" || head === "zsh") {
      setShellFlavor("bash");
      next.push({ kind: "accent", text: "Beralih ke mode prompt Linux Bash." });
    } else if (head === "cmd") {
      setShellFlavor("cmd");
      next.push({ kind: "accent", text: "Beralih ke mode prompt Windows Command Prompt (CMD)." });

    // 3. Directory Listing (ls, dir, ll, la, Get-ChildItem, gci)
    } else if (["ls", "dir", "ll", "la", "gci", "get-childitem"].includes(head)) {
      const targetArg = args.find((a) => !a.startsWith("-")) || "";
      const targetParts = targetArg ? resolvePathParts(cwd, targetArg) : cwd;
      const node = getNodeAt(root, targetParts);
      if (!node || node.type !== "dir" || !node.children) {
        next.push({ kind: "warn", text: `Direktori '${targetArg || "."}' tidak ditemukan.` });
      } else {
        const entries = Object.entries(node.children).sort((a, b) => {
          if (a[1].type !== b[1].type) return a[1].type === "dir" ? -1 : 1;
          return a[0].localeCompare(b[0]);
        });
        const displayPath = targetParts.length ? `C:\\ZAA-DS\\${targetParts.join("\\")}` : "C:\\ZAA-DS";
        next.push({ kind: "accent", text: `Directory: ${displayPath}` });
        if (entries.length === 0) {
          next.push({ kind: "out", text: "  (direktori kosong)" });
        } else {
          for (const [name, child] of entries) {
            const tag = child.type === "dir" ? "d----" : "-a---";
            const suffix = child.type === "dir" ? "/" : "";
            next.push({ kind: "out", text: `  ${tag}   ${name}${suffix}` });
          }
        }
      }

    // 4. Change Directory (cd, Set-Location, sl)
    } else if (["cd", "set-location", "sl", "chdir"].includes(head)) {
      if (!argStr) {
        next.push({ kind: "out", text: `C:\\ZAA-DS${cwd.length ? `\\${cwd.join("\\")}` : ""}` });
      } else {
        const targetParts = resolvePathParts(cwd, argStr);
        const node = getNodeAt(root, targetParts);
        if (!node) {
          next.push({ kind: "warn", text: `cd: jalur '${argStr}' tidak ditemukan. Coba 'ls' untuk melihat folder.` });
        } else if (node.type !== "dir") {
          next.push({ kind: "warn", text: `cd: '${argStr}' adalah file, bukan direktori.` });
        } else {
          setCwd(targetParts);
          pulseRef.current = 0.7;
          next.push({ kind: "accent", text: `Berpindah ke ${targetParts.length ? `/${targetParts.join("/")}` : "/ (ZAA-DS)"}` });
        }
      }

    // 5. Present Working Directory (pwd, Get-Location)
    } else if (head === "pwd" || head === "get-location") {
      next.push({
        kind: "out",
        text: shellFlavor === "bash" ? `/home/learner/ZAA-DS${cwd.length ? `/${cwd.join("/")}` : ""}` : `C:\\ZAA-DS${cwd.length ? `\\${cwd.join("\\")}` : ""}`,
      });

    // 6. Tree
    } else if (head === "tree") {
      const startNode = getNodeAt(root, cwd);
      next.push({ kind: "accent", text: cwd.length ? `ZAA-DS/${cwd.join("/")}` : "ZAA-DS/" });
      const walk = (n: VfsNode, prefix: string, depth: number) => {
        if (depth > 2 || !n.children) return;
        const keys = Object.keys(n.children).sort();
        keys.forEach((k, idx) => {
          const child = n.children![k];
          const last = idx === keys.length - 1;
          next.push({ kind: "out", text: `${prefix}${last ? "`-- " : "|-- "}${k}${child.type === "dir" ? "/" : ""}` });
          if (child.type === "dir") {
            walk(child, `${prefix}${last ? "    " : "|   "}`, depth + 1);
          }
        });
      };
      if (startNode) walk(startNode, "", 0);

    // 7. Read File (cat, type, Get-Content, gc, head, tail, more, less)
    } else if (["cat", "type", "get-content", "gc", "head", "tail", "more", "less"].includes(head)) {
      const fileArg = args.find((a) => !a.startsWith("-"));
      if (!fileArg) {
        next.push({ kind: "warn", text: `Penggunaan: ${head} <nama_file> (contoh: ${head} README.md)` });
      } else {
        const targetParts = resolvePathParts(cwd, fileArg);
        const node = getNodeAt(root, targetParts);
        if (!node) {
          next.push({ kind: "warn", text: `${head}: file '${fileArg}' tidak ditemukan.` });
        } else if (node.type === "dir") {
          next.push({ kind: "warn", text: `${head}: '${fileArg}' adalah direktori.` });
        } else {
          next.push({ kind: "out", text: node.content || "(file kosong)" });
        }
      }

    // 8. Create Dir / File (mkdir, md, touch, New-Item, ni)
    } else if (["mkdir", "md"].includes(head)) {
      const name = args[0]?.replace(/[^a-zA-Z0-9._-]/g, "");
      const curDir = getNodeAt(root, cwd);
      if (!name) {
        next.push({ kind: "warn", text: "Penggunaan: mkdir <nama_folder>" });
      } else if (curDir && curDir.children) {
        curDir.children[name] = { type: "dir", children: {} };
        next.push({ kind: "accent", text: `[OK] Folder '${name}/' dibuat di sesi terminal ini.` });
      }
    } else if (["touch", "ni", "new-item"].includes(head)) {
      const name = args[0]?.replace(/[^a-zA-Z0-9._-]/g, "");
      const curDir = getNodeAt(root, cwd);
      if (!name) {
        next.push({ kind: "warn", text: "Penggunaan: touch <nama_file>" });
      } else if (curDir && curDir.children) {
        curDir.children[name] = { type: "file", content: `File baru '${name}' dibuat dari ZAA'DS 3D Shell.` };
        next.push({ kind: "accent", text: `[OK] File '${name}' dibuat di sesi terminal ini.` });
      }

    // 9. Remove File / Dir (rm, del, rmdir, Remove-Item)
    } else if (["rm", "del", "rmdir", "remove-item", "ri"].includes(head)) {
      const name = args.find((a) => !a.startsWith("-"));
      const curDir = getNodeAt(root, cwd);
      if (!name) {
        next.push({ kind: "warn", text: `Penggunaan: ${head} <nama_file_atau_folder>` });
      } else if (curDir && curDir.children && curDir.children[name]) {
        delete curDir.children[name];
        next.push({ kind: "accent", text: `[OK] '${name}' dihapus dari sesi virtual.` });
      } else {
        next.push({ kind: "warn", text: `${head}: '${name}' tidak ditemukan di direktori ini.` });
      }

    // 10. Echo / Write-Output
    } else if (head === "echo" || head === "write-output" || head === "printf") {
      next.push({ kind: "out", text: argStr.replace(/^["']|["']$/g, "") || "" });

    // 11. Search (grep, findstr, select-string, find)
    } else if (["grep", "findstr", "select-string", "find"].includes(head)) {
      const kw = (args.find((a) => !a.startsWith("-")) || "").replace(/^["']|["']$/g, "").toLowerCase();
      if (!kw) {
        next.push({ kind: "warn", text: `Penggunaan: ${head} <kata_kunci> (contoh: ${head} xgboost)` });
      } else {
        const matches: string[] = [];
        const scan = (n: VfsNode, p: string) => {
          if (!n.children) return;
          for (const [k, ch] of Object.entries(n.children)) {
            const full = p ? `${p}/${k}` : k;
            if (k.toLowerCase().includes(kw) || (ch.content || "").toLowerCase().includes(kw)) {
              matches.push(ch.content ? `${full}: ${ch.content}` : `${full}/`);
            }
            if (ch.type === "dir") scan(ch, full);
          }
        };
        scan(root, "");
        if (matches.length === 0) {
          next.push({ kind: "out", text: `Tidak ditemukan hasil untuk '${kw}'.` });
        } else {
          matches.slice(0, 6).forEach((m) => next.push({ kind: "out", text: `  ${m}` }));
        }
      }

    // 12. System & Dev Tools (PowerShell + Linux + CMD)
    } else if (head === "whoami") {
      next.push({ kind: "out", text: shellFlavor === "bash" ? "learner (zaa-ds-workbench)" : "ZAA-DS\\learner" });
    } else if (head === "hostname") {
      next.push({ kind: "out", text: "zaa-ds-workbench" });
    } else if (head === "uname" || head === "ver" || head === "systeminfo") {
      next.push(
        { kind: "accent", text: "ZAA'DS Hybrid OS 1.1 | Next.js 15 + FastAPI Python 3.13 + DuckDB + Pyodide WASM" },
        { kind: "out", text: "Runtime: 2 Node Railway Cluster (Round Robin) + Docker RTX Local Ready" }
      );
    } else if (head === "date" || head === "get-date" || head === "time") {
      next.push({ kind: "out", text: new Date().toLocaleString("id-ID", { dateStyle: "full", timeStyle: "medium" }) });
    } else if (head === "ps" || head === "get-process" || head === "top" || head === "htop") {
      next.push(
        { kind: "accent", text: "PID    SERVICE              STATUS    LATENCY" },
        { kind: "out", text: "1001   fastapi-node-1       ONLINE    ~120 ms" },
        { kind: "out", text: "1002   fastapi-node-2       ONLINE    ~115 ms" },
        { kind: "out", text: "1003   postgres-shared      ONLINE    ACTIVE" },
        { kind: "out", text: "1004   wa-bot-baileys       ONLINE    24/7" },
        { kind: "out", text: "1005   threejs-webgl-3d     RUNNING   60 FPS" }
      );
    } else if (head === "ping") {
      const host = args[0] || "zaa-ds.vercel.app";
      next.push(
        { kind: "out", text: `Pinging ${host} with 32 bytes of data:` },
        { kind: "out", text: `Reply from ${host}: bytes=32 time=14ms TTL=56` },
        { kind: "out", text: `Reply from ${host}: bytes=32 time=12ms TTL=56` },
        { kind: "accent", text: `Packets: Sent = 2, Received = 2, Lost = 0 (0% loss)` }
      );
    } else if (head === "neofetch" || head === "fastfetch") {
      setSceneMode("lattice");
      next.push(
        { kind: "accent", text: "   _____   _    _    _ ____  ____   | OS: ZAA'DS Workbench v1.1" },
        { kind: "accent", text: "  |__  /  / \\  / \\  ( )  _ \\/ ___|  | Stack: Next.js 15 + FastAPI 3.13" },
        { kind: "out", text: "    / /  / _ \\/ _ \\ |/| | | \\___ \\  | Lab: 57 Minggu | 38 Notebook | 470 Kuis" },
        { kind: "out", text: "   / /_ / ___ / ___ \\ | |_| |___) | | AI: 5 Lapis Router + Local BM25 RAG" },
        { kind: "out", text: "  /____/_/   /_/   \\_\\|____/|____/  | Cloud: 2 Node Railway + PostgreSQL" }
      );
    } else if (head === "env" || head === "set" || lower === "get-childitem env:") {
      next.push(
        { kind: "out", text: "APP_NAME=ZAA'DS" },
        { kind: "out", text: "SHELL_SUPPORT=PowerShell,Bash,CMD" },
        { kind: "out", text: "BACKEND_CLUSTER=2-Node-RoundRobin+WASM" },
        { kind: "out", text: "SECURITY_LAYERS=7-Cloudflare-Audit+CORS-RBAC" }
      );
    } else if (head === "history" || head === "get-history") {
      if (cmdHistory.length === 0) {
        next.push({ kind: "out", text: "(belum ada riwayat perintah)" });
      } else {
        cmdHistory.slice(-10).forEach((h, i) => next.push({ kind: "out", text: `  ${i + 1}  ${h}` }));
      }
    } else if (head === "python" || head === "python3" || head === "py") {
      if (lower.includes("-v") || lower.includes("--version")) {
        next.push({ kind: "out", text: "Python 3.13.2 (ZAA'DS Kernel + Pyodide WASM)" });
      } else if (args[0] === "-c" && args.length > 1) {
        const snippet = argStr.slice(2).trim().replace(/^["']|["']$/g, "");
        const printMatch = snippet.match(/^print\((['"])(.*)\1\)$/);
        next.push({
          kind: "accent",
          text: printMatch ? printMatch[2] : `[Simulasi Python] ${snippet} -> Masuk ke Workspace untuk eksekusi kernel penuh.`,
        });
      } else {
        next.push({
          kind: "accent",
          text: "Python 3.13.2 | NumPy, Pandas, Scikit Learn, XGBoost, LightGBM, PyTorch siap di Workspace.",
        });
      }
    } else if (head === "pip" || head === "pip3") {
      next.push(
        { kind: "accent", text: "Paket Data Science Terpasang di ZAA'DS:" },
        { kind: "out", text: "numpy 2.2 | pandas 2.2 | polars 1.24 | duckdb 1.2 | scikit-learn 1.6" },
        { kind: "out", text: "xgboost 2.1 | lightgbm 4.6 | catboost 1.2 | optuna 4.2 | torch 2.6" }
      );
    } else if (head === "git") {
      const sub = (args[0] || "status").toLowerCase();
      if (sub === "log") {
        next.push(
          { kind: "accent", text: "commit main (HEAD -> origin/main)" },
          { kind: "out", text: "  feat: ZAA'DS 57 Minggu + 38 Notebook + 2 Node HA + CORS RBAC" }
        );
      } else if (sub === "branch") {
        next.push({ kind: "accent", text: "* main" });
      } else {
        next.push(
          { kind: "accent", text: "On branch main (github.com/gauzamf22/ZAA-DS)" },
          { kind: "out", text: "nothing to commit, working tree clean" }
        );
      }
    } else if (head === "docker") {
      next.push(
        { kind: "accent", text: "CONTAINER          IMAGE                         STATUS" },
        { kind: "out", text: "zaa-ds-backend     ghcr.io/gauzamf22/zaa-ds-be   Up 24/7 (healthy)" },
        { kind: "out", text: "zaa-ds-frontend    ghcr.io/gauzamf22/zaa-ds-fe   Up 24/7 (healthy)" }
      );
    } else if (head === "nvidia-smi") {
      setSceneMode("wave");
      next.push(
        { kind: "accent", text: "GPU Mode: Lokal Docker RTX 4050 Ready | Cloud: 2 Node Railway CPU + WASM" },
        { kind: "out", text: "CUDA 12.6 Support | PyTorch, XGBoost GPU, & LightGBM aktif di mode lokal." }
      );
    } else if (head === "exit" || head === "logout") {
      next.push({ kind: "out", text: "Sesi 3D Shell tetap aktif. Klik Daftar atau Masuk di atas untuk membuka Workspace." });
    } else {
      next.push({
        kind: "warn",
        text: `Perintah '${cmd}' tidak dikenal. Ketik 'help' untuk daftar PowerShell, Linux, CMD, dan mode 3D.`,
      });
    }

    setLines((prev) => [...prev.slice(-40), ...next]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmdInput.trim()) return;
    runCommand(cmdInput);
    setCmdInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx = historyIdx === -1 ? cmdHistory.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(nextIdx);
      setCmdInput(cmdHistory[nextIdx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIdx === -1) return;
      const nextIdx = historyIdx + 1;
      if (nextIdx >= cmdHistory.length) {
        setHistoryIdx(-1);
        setCmdInput("");
      } else {
        setHistoryIdx(nextIdx);
        setCmdInput(cmdHistory[nextIdx]);
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const val = cmdInput;
      if (!val.includes(" ")) {
        const match = ALL_COMMAND_NAMES.find((c) => c.startsWith(val.toLowerCase()));
        if (match) setCmdInput(match);
      } else {
        const spaceIdx = val.lastIndexOf(" ");
        const prefix = val.slice(0, spaceIdx + 1);
        const partial = val.slice(spaceIdx + 1).toLowerCase();
        const curDir = getNodeAt(vfsRef.current, cwd);
        if (curDir?.children) {
          const match = Object.keys(curDir.children).find((k) => k.toLowerCase().startsWith(partial));
          if (match) setCmdInput(prefix + match);
        }
      }
    }
  };

  const activePrompt = formatPrompt(shellFlavor, cwd);

  return (
    <div className="overflow-hidden rounded-2xl border border-[#26332d] bg-[#0c1016] text-zinc-100 shadow-lg">
      {/* Multi-Shell Window Titlebar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 bg-[#121720] px-3.5 py-2">
        <div className="flex items-center gap-2">
          <Terminal className="h-3.5 w-3.5 text-[#58c08a]" />
          <span className="font-mono text-[11px] font-semibold text-zinc-200">
            ZAA&apos;DS 3D Shell
          </span>
          <div className="flex items-center gap-1 rounded bg-zinc-900 p-0.5 font-mono text-[10px]">
            {(
              [
                ["pwsh", "PS"],
                ["bash", "Linux"],
                ["cmd", "CMD"],
              ] as const
            ).map(([fl, label]) => (
              <button
                key={fl}
                type="button"
                onClick={() => setShellFlavor(fl)}
                className={`rounded px-1.5 py-0.5 transition cursor-pointer ${
                  shellFlavor === fl ? "bg-[#2f7d57] text-white" : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="rounded bg-[#1a382a] px-1.5 py-0.5 font-mono text-[10px] text-[#7ad3a4]">
            mode: {sceneMode}
          </span>
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#2f7d57]" />
        </div>
      </div>

      {/* Three.js Interactive 3D Viewport (Instant SVG Preview -> Deferred WebGL) */}
      <div className="relative h-44 w-full border-b border-zinc-800/80 bg-[radial-gradient(circle_at_center,_rgba(47,125,87,0.16),_rgba(12,16,22,1)_72%)] sm:h-56 lg:h-60">
        {(!webglReady || !webglOk) && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <svg viewBox="0 0 200 140" className="h-36 w-52 opacity-75" aria-hidden="true">
              <ellipse cx="100" cy="70" rx="76" ry="24" fill="none" stroke="#2f7d57" strokeWidth="1" strokeDasharray="3 3" />
              <polygon points="100,18 148,45 148,95 100,122 52,95 52,45" fill="none" stroke="#58c08a" strokeWidth="1.2" />
              <line x1="100" y1="18" x2="100" y2="122" stroke="#2f7d57" strokeWidth="0.9" />
              <line x1="52" y1="45" x2="148" y2="95" stroke="#2f7d57" strokeWidth="0.9" />
              <line x1="148" y1="45" x2="52" y2="95" stroke="#2f7d57" strokeWidth="0.9" />
              <circle cx="100" cy="18" r="2.6" fill="#7ad3a4" />
              <circle cx="148" cy="45" r="2.6" fill="#7ad3a4" />
              <circle cx="148" cy="95" r="2.6" fill="#7ad3a4" />
              <circle cx="100" cy="122" r="2.6" fill="#7ad3a4" />
              <circle cx="52" cy="95" r="2.6" fill="#7ad3a4" />
              <circle cx="52" cy="45" r="2.6" fill="#7ad3a4" />
            </svg>
          </div>
        )}
        {webglOk && (
          <div
            ref={canvasHostRef}
            className={`h-full w-full cursor-grab transition-opacity duration-500 active:cursor-grabbing ${
              webglReady ? "opacity-100" : "opacity-0"
            }`}
          />
        )}
        <div className="pointer-events-none absolute bottom-2 right-3 rounded bg-black/50 px-2 py-0.5 font-mono text-[10px] text-zinc-400">
          Geser kursor untuk memutar objek 3D
        </div>
      </div>

      {/* Interactive PowerShell / Linux / CMD Console */}
      <div className="p-3.5 font-mono text-[11px]">
        <div ref={logContainerRef} className="h-32 space-y-1 overflow-y-auto pr-1">
          {lines.map((ln, idx) => (
            <p
              key={idx}
              className={
                ln.kind === "cmd"
                  ? "whitespace-pre-wrap text-zinc-100"
                  : ln.kind === "accent"
                  ? "whitespace-pre-wrap text-[#7ad3a4]"
                  : ln.kind === "warn"
                  ? "whitespace-pre-wrap text-amber-400"
                  : "whitespace-pre-wrap text-zinc-400"
              }
            >
              {ln.text}
            </p>
          ))}
        </div>

        {/* Quick Command Pills */}
        <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-zinc-800/90 pt-2.5">
          {QUICK_CMDS.map((q) => (
            <button
              key={q.cmd}
              type="button"
              onClick={() => runCommand(q.cmd)}
              className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[10px] text-zinc-300 transition hover:border-[#2f7d57] hover:text-[#7ad3a4] cursor-pointer"
            >
              {q.label}
            </button>
          ))}
        </div>

        {/* Real Multi-Shell Input Line (Tab autocomplete + Up/Down history) */}
        <form onSubmit={handleSubmit} className="mt-2 flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1.5">
          <span className="max-w-[42%] shrink-0 truncate text-[#58c08a] sm:max-w-none">{activePrompt}</span>
          <input
            type="text"
            value={cmdInput}
            onChange={(e) => setCmdInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="dir, ls, cd notebooks, tree, cat, neofetch, run ml..."
            className="min-w-0 flex-1 bg-transparent text-xs text-zinc-100 outline-none placeholder:text-zinc-600"
          />
        </form>
      </div>
    </div>
  );
}
