import fs from "node:fs";
import path from "node:path";

const FRONTEND_DIR = path.resolve(import.meta.dirname, "..");
const WEBSITE_DIR = path.resolve(FRONTEND_DIR, "..");
const REPO_ROOT = path.resolve(WEBSITE_DIR, "..");

const DEST_SOURCE = path.join(FRONTEND_DIR, "content", "source");
const DEST_SHARED = path.join(FRONTEND_DIR, "content", "shared");
const DEST_RUNTIME = path.join(FRONTEND_DIR, "public", "ds-runtime");
const KNOWLEDGE_OUT = path.join(FRONTEND_DIR, "content", "knowledge-index.json");

function copyRecursive(src, dest, filterFn = () => true) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      if (entry === "__pycache__" || entry === ".ipynb_checkpoints" || entry.endsWith(".pyc")) continue;
      const sPath = path.join(src, entry);
      const dPath = path.join(dest, entry);
      if (filterFn(sPath, entry)) {
        copyRecursive(sPath, dPath, filterFn);
      }
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

function syncAll() {
  // Jika dijalankan di lingkungan terisolasi tanpa parent repo (misal build standalone yang sudah punya content/source), lewati salin ulang
  if (!fs.existsSync(path.join(REPO_ROOT, "kurikulum"))) {
    if (fs.existsSync(DEST_SOURCE)) {
      console.log("sync-source: memakai snapshot content/source yang sudah ada.");
      return;
    }
    throw new Error(`Folder sumber kurikulum tidak ditemukan di ${REPO_ROOT}`);
  }

  fs.rmSync(DEST_SOURCE, { recursive: true, force: true });
  fs.rmSync(DEST_SHARED, { recursive: true, force: true });
  fs.rmSync(DEST_RUNTIME, { recursive: true, force: true });

  // 1. Materi teks 100% verbatim untuk SSR/SSG dan Vercel
  copyRecursive(path.join(REPO_ROOT, "README.md"), path.join(DEST_SOURCE, "README.md"));
  copyRecursive(path.join(REPO_ROOT, "requirements.txt"), path.join(DEST_SOURCE, "requirements.txt"));
  copyRecursive(path.join(REPO_ROOT, "kurikulum"), path.join(DEST_SOURCE, "kurikulum"));
  copyRecursive(path.join(REPO_ROOT, "notebooks"), path.join(DEST_SOURCE, "notebooks"));
  copyRecursive(path.join(REPO_ROOT, "sql"), path.join(DEST_SOURCE, "sql"));
  copyRecursive(path.join(REPO_ROOT, "src"), path.join(DEST_SOURCE, "src"));
  copyRecursive(path.join(REPO_ROOT, "docs"), path.join(DEST_SOURCE, "docs"), (_full, name) => {
    return name !== "handbook.md" && name !== "pdf" && name !== "assets";
  });

  // 2. Konten shared (kuis, SQL challenges, kasus, algoritma, mlops, bigdata, mastery, github, adv notebooks)
  copyRecursive(path.join(WEBSITE_DIR, "shared"), DEST_SHARED);

  // 3. Runtime aset publik untuk diagram, PDF, Pyodide WASM & sql.js (Vercel fallback)
  copyRecursive(path.join(REPO_ROOT, "docs", "assets"), path.join(DEST_RUNTIME, "docs", "assets"));
  copyRecursive(path.join(REPO_ROOT, "docs", "pdf"), path.join(DEST_RUNTIME, "docs", "pdf"));
  copyRecursive(path.join(REPO_ROOT, "data", "raw"), path.join(DEST_RUNTIME, "data", "raw"));
  copyRecursive(path.join(REPO_ROOT, "data", "ara_practice"), path.join(DEST_RUNTIME, "data", "ara_practice"));
  copyRecursive(path.join(REPO_ROOT, "data", "kaggle"), path.join(DEST_RUNTIME, "data", "kaggle"));
  copyRecursive(path.join(REPO_ROOT, "data", "images_pcd"), path.join(DEST_RUNTIME, "data", "images_pcd"));
  copyRecursive(path.join(REPO_ROOT, "data", "processed"), path.join(DEST_RUNTIME, "data", "processed"));
  copyRecursive(path.join(REPO_ROOT, "src"), path.join(DEST_RUNTIME, "src"));
  copyRecursive(path.join(REPO_ROOT, "requirements.txt"), path.join(DEST_RUNTIME, "requirements.txt"));

  // Salin file sql-wasm.wasm dari node_modules agar sql.js jalan offline/Vercel tanpa CDN error
  const sqlWasm = path.join(FRONTEND_DIR, "node_modules", "sql.js", "dist", "sql-wasm.wasm");
  if (fs.existsSync(sqlWasm)) {
    fs.mkdirSync(path.join(FRONTEND_DIR, "public", "wasm"), { recursive: true });
    fs.copyFileSync(sqlWasm, path.join(FRONTEND_DIR, "public", "wasm", "sql-wasm.wasm"));
  }

  // Bangun manifest file untuk Pyodide virtual FS
  const pyodideFiles = [];
  function walkRuntime(dir) {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir)) {
      const full = path.join(dir, e);
      if (fs.statSync(full).isDirectory()) {
        walkRuntime(full);
      } else {
        const rel = path.relative(DEST_RUNTIME, full).replace(/\\/g, "/");
        if (!rel.endsWith(".pdf") && !rel.endsWith(".svg")) {
          pyodideFiles.push(rel);
        }
      }
    }
  }
  walkRuntime(DEST_RUNTIME);
  fs.writeFileSync(path.join(DEST_RUNTIME, "manifest.json"), JSON.stringify({ files: pyodideFiles }, null, 2));

  // 4. Bangun knowledge-index.json ringkas untuk pencarian cepat & RAG Vercel
  const chunks = [];
  function addDoc(id, title, type, url, text) {
    const clean = text.replace(/\s+/g, " ").trim();
    if (!clean) return;
    for (let i = 0; i < clean.length; i += 1400) {
      chunks.push({
        id: `${id}#${Math.floor(i / 1400)}`,
        title,
        type,
        url,
        text: clean.slice(i, i + 1400),
      });
    }
  }

  // Kurikulum
  const kurDir = path.join(DEST_SOURCE, "kurikulum");
  for (const entry of fs.readdirSync(kurDir).sort()) {
    const full = path.join(kurDir, entry);
    if (fs.statSync(full).isDirectory() && entry.startsWith("minggu-")) {
      const rm = path.join(full, "README.md");
      if (fs.existsSync(rm)) addDoc(entry, `Pertemuan ${entry}`, "kurikulum", `/kurikulum/${entry}`, fs.readFileSync(rm, "utf-8"));
    }
  }
  // Docs
  function walkDocs(dir) {
    for (const e of fs.readdirSync(dir).sort()) {
      const full = path.join(dir, e);
      if (fs.statSync(full).isDirectory()) walkDocs(full);
      else if (e.endsWith(".md")) {
        const rel = path.relative(path.join(DEST_SOURCE, "docs"), full).replace(/\\/g, "/").replace(/\.md$/, "");
        addDoc(`doc-${rel}`, `Dokumen ${rel}`, "docs", `/docs/${rel}`, fs.readFileSync(full, "utf-8"));
      }
    }
  }
  walkDocs(path.join(DEST_SOURCE, "docs"));
  // Notebooks (markdown + judul)
  function walkNb(dir, prefix) {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir).sort()) {
      const full = path.join(dir, e);
      if (fs.statSync(full).isDirectory()) walkNb(full, `${prefix}/${e}`);
      else if (e.endsWith(".ipynb")) {
        const nb = JSON.parse(fs.readFileSync(full, "utf-8"));
        const txt = (nb.cells || [])
          .map((c) => (Array.isArray(c.source) ? c.source.join("") : c.source || ""))
          .join("\n");
        const slug = `${prefix}/${e.replace(/\.ipynb$/, "")}`;
        addDoc(`nb-${slug}`, `Notebook ${e}`, "notebook", `/notebook/${slug}`, txt.slice(0, 6000));
      }
    }
  }
  walkNb(path.join(DEST_SOURCE, "notebooks"), "notebooks");
  walkNb(path.join(DEST_SHARED, "advanced-notebooks"), "advanced");
  // SQL
  const qSql = path.join(DEST_SOURCE, "sql", "queries.sql");
  if (fs.existsSync(qSql)) addDoc("sql-queries", "20 Query SQL Rujukan", "sql", "/sql", fs.readFileSync(qSql, "utf-8"));

  fs.writeFileSync(KNOWLEDGE_OUT, JSON.stringify({ total: chunks.length, chunks }), "utf-8");
  console.log(`sync-source OK: ${pyodideFiles.length} runtime files, ${chunks.length} knowledge chunks.`);
}

syncAll();
