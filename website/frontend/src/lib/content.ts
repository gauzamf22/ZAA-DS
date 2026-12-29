import fs from "node:fs";
import path from "node:path";

const FRONTEND_DIR = process.cwd();
const SOURCE_DIR = path.join(FRONTEND_DIR, "content", "source");
const SHARED_DIR = path.join(FRONTEND_DIR, "content", "shared");

export interface MonthItem {
  number: number;
  slug: string;
  title: string;
  markdown: string;
}

export interface MeetingSummary {
  slug: string;
  number: number;
  month: number;
  title: string;
  tema: string;
  deliverable: string;
  notebooks: string[];
  docs: string[];
  isAraMode: boolean;
}

export interface MeetingDetail extends MeetingSummary {
  readmeMarkdown: string;
  checklistMarkdown: string;
  checklistItems: string[];
}

export interface NotebookMeta {
  id: string;
  relPath: string;
  slugParts: string[];
  group: "wajib" | "opsional" | "advanced";
  order: number;
  title: string;
  codeCells: number;
  markdownCells: number;
  isAraMode: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  reference: string;
}

export interface DocMeta {
  slug: string;
  title: string;
  group: "inti" | "deep-dive";
  order: number;
}

export interface SqlReferenceQuery {
  code: string;
  title: string;
  sql: string;
}

const OFFICIAL_NB_ORDER = [
  "00_mulai_di_sini.ipynb",
  "01_python_untuk_data.ipynb",
  "02_numpy.ipynb",
  "03_pandas_dasar.ipynb",
  "04_data_cleaning.ipynb",
  "05_visualisasi_dan_eda.ipynb",
  "06_statistika_dan_ab_testing.ipynb",
  "07_sql_dasar_sampai_window.ipynb",
  "08_ml_fondasi_dan_pipeline.ipynb",
  "09_regresi_end_to_end.ipynb",
  "10_klasifikasi_dan_metrik_bisnis.ipynb",
  "11_feature_engineering_gbdt_explainability.ipynb",
  "16_simulasi_ara_its.ipynb",
  "17_template_notebook_ara.ipynb",
  "12_unsupervised_clustering_pca_anomaly.ipynb",
  "13_time_series_forecasting.ipynb",
  "14_nlp_dasar_tfidf.ipynb",
  "15_deep_learning_dasar_mlp.ipynb",
  "18_ai_modern_rag_demo.ipynb",
  "19_computer_vision_pipeline_lengkap.ipynb",
  "20_nlp_pipeline_lengkap.ipynb",
  "21_llm_tokenizer_attention_rag_evaluasi.ipynb",
];

const ARA_NOTEBOOKS = new Set([
  "00_mulai_di_sini.ipynb",
  "03_pandas_dasar.ipynb",
  "05_visualisasi_dan_eda.ipynb",
  "06_statistika_dan_ab_testing.ipynb",
  "08_ml_fondasi_dan_pipeline.ipynb",
  "09_regresi_end_to_end.ipynb",
  "10_klasifikasi_dan_metrik_bisnis.ipynb",
  "11_feature_engineering_gbdt_explainability.ipynb",
  "16_simulasi_ara_its.ipynb",
  "17_template_notebook_ara.ipynb",
]);

function readText(filePath: string): string {
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf-8") : "";
}

function readJson<T>(filePath: string): T {
  return JSON.parse(fs.readFileSync(filePath, "utf-8")) as T;
}

export function getRootReadme(): string {
  return readText(path.join(SOURCE_DIR, "README.md"));
}

export function getMonths(): MonthItem[] {
  const kurDir = path.join(SOURCE_DIR, "kurikulum");
  if (!fs.existsSync(kurDir)) return [];
  return fs
    .readdirSync(kurDir)
    .filter((f) => /^bulan-\d+\.md$/.test(f))
    .sort()
    .map((f) => {
      const md = readText(path.join(kurDir, f));
      const num = parseInt(f.match(/\d+/)?.[0] || "1", 10);
      const first = md.split("\n").find((l) => l.startsWith("# "))?.replace(/^#\s*/, "").trim() || f;
      return { number: num, slug: f.replace(/\.md$/, ""), title: first, markdown: md };
    });
}

function parseMeetingMd(slug: string, md: string): MeetingSummary {
  const lines = md.split(/\r?\n/).map((l) => l.trim());
  const num = parseInt(slug.split("-")[1] || "1", 10);
  const title = lines[0]?.replace(/^#\s*/, "").trim() || slug;
  const bulanLine = lines.find((l) => l.startsWith("Bulan ")) || "Bulan 1";
  const month = parseInt(bulanLine.match(/Bulan\s+(\d+)/)?.[1] || "1", 10);

  const readSection = (prefix: string) => {
    const idx = lines.findIndex((l) => l.toLowerCase().startsWith(`## ${prefix.toLowerCase()}`));
    if (idx < 0) return [];
    const out: string[] = [];
    for (let i = idx + 1; i < lines.length; i++) {
      if (lines[i].startsWith("## ")) break;
      if (lines[i]) out.push(lines[i]);
    }
    return out;
  };

  const tema = readSection("Tema").join(" ") || title;
  const deliverable = readSection("Deliverable").join(" ") || "";
  const notebooks = readSection("Notebook")
    .filter((l) => l.startsWith("*"))
    .map((l) => l.replace(/^\*\s*/, "").replace(/`/g, "").trim())
    .filter((n) => n.endsWith(".ipynb"));
  const docs = readSection("Bahan Bacaan")
    .filter((l) => l.startsWith("*"))
    .map((l) => l.replace(/^\*\s*/, "").replace(/`/g, "").trim());

  return {
    slug,
    number: num,
    month,
    title,
    tema,
    deliverable,
    notebooks,
    docs,
    isAraMode: num <= 7 || num === 53,
  };
}

export function getAllMeetings(): MeetingSummary[] {
  const kurDir = path.join(SOURCE_DIR, "kurikulum");
  if (!fs.existsSync(kurDir)) return [];
  return fs
    .readdirSync(kurDir)
    .filter((d) => d.startsWith("minggu-") && fs.statSync(path.join(kurDir, d)).isDirectory())
    .sort()
    .map((slug) => parseMeetingMd(slug, readText(path.join(kurDir, slug, "README.md"))));
}

export function getMeetingDetail(slug: string): MeetingDetail | null {
  const dir = path.join(SOURCE_DIR, "kurikulum", slug);
  const rm = path.join(dir, "README.md");
  if (!fs.existsSync(rm)) return null;
  const readmeMarkdown = readText(rm);
  const checklistMarkdown = readText(path.join(dir, "checklist.md"));
  const checklistItems = checklistMarkdown
    .split(/\r?\n/)
    .filter((l) => /^\*\s*\[\s*\]/.test(l.trim()))
    .map((l) => l.trim().replace(/^\*\s*\[\s*\]\s*/, ""));
  return {
    ...parseMeetingMd(slug, readmeMarkdown),
    readmeMarkdown,
    checklistMarkdown,
    checklistItems,
  };
}

export function getMeetingQuiz(slug: string): QuizQuestion[] {
  const p = path.join(SHARED_DIR, "quizzes", "meetings", `${slug}.json`);
  if (!fs.existsSync(p)) return [];
  return readJson<{ questions: QuizQuestion[] }>(p).questions || [];
}

function readNbMeta(fullPath: string, relPath: string, group: "wajib" | "opsional" | "advanced", order: number): NotebookMeta {
  const nb = readJson<{ cells: Array<{ cell_type: string; source: string | string[] }> }>(fullPath);
  const cells = nb.cells || [];
  let title = path.basename(relPath, ".ipynb");
  for (const c of cells) {
    if (c.cell_type === "markdown") {
      const txt = Array.isArray(c.source) ? c.source.join("") : c.source;
      const h1 = txt.split(/\r?\n/).find((l) => l.startsWith("# "));
      if (h1) {
        title = h1.replace(/^#\s*/, "").trim();
        break;
      }
    }
  }
  const slugParts = relPath.replace(/\.ipynb$/, "").split("/");
  return {
    id: relPath,
    relPath,
    slugParts,
    group,
    order,
    title,
    codeCells: cells.filter((c) => c.cell_type === "code").length,
    markdownCells: cells.filter((c) => c.cell_type === "markdown").length,
    isAraMode: ARA_NOTEBOOKS.has(path.basename(relPath)),
  };
}

export function getAllNotebooks(): NotebookMeta[] {
  const list: NotebookMeta[] = [];
  const nbRoot = path.join(SOURCE_DIR, "notebooks");
  if (fs.existsSync(nbRoot)) {
    OFFICIAL_NB_ORDER.forEach((fname, idx) => {
      const full = path.join(nbRoot, fname);
      if (fs.existsSync(full)) {
        list.push(readNbMeta(full, `notebooks/${fname}`, "wajib", idx + 1));
      }
    });
    const optDir = path.join(nbRoot, "optional");
    if (fs.existsSync(optDir)) {
      fs.readdirSync(optDir)
        .filter((f) => f.endsWith(".ipynb"))
        .sort()
        .forEach((fname, idx) => {
          list.push(readNbMeta(path.join(optDir, fname), `notebooks/optional/${fname}`, "opsional", 100 + idx + 1));
        });
    }
  }
  const advDir = path.join(SHARED_DIR, "advanced-notebooks");
  if (fs.existsSync(advDir)) {
    fs.readdirSync(advDir)
      .filter((f) => f.endsWith(".ipynb"))
      .sort()
      .forEach((fname, idx) => {
        list.push(readNbMeta(path.join(advDir, fname), `advanced/${fname}`, "advanced", 200 + idx + 1));
      });
  }
  return list;
}

export function loadNotebookJson(slugParts: string[]): { relPath: string; notebook: Record<string, unknown> } | null {
  const joined = slugParts.join("/");
  const relWithExt = joined.endsWith(".ipynb") ? joined : `${joined}.ipynb`;
  let fullPath: string;
  if (relWithExt.startsWith("advanced/")) {
    fullPath = path.join(SHARED_DIR, "advanced-notebooks", relWithExt.slice("advanced/".length));
  } else {
    const clean = relWithExt.startsWith("notebooks/") ? relWithExt.slice("notebooks/".length) : relWithExt;
    fullPath = path.join(SOURCE_DIR, "notebooks", clean);
  }
  if (!fs.existsSync(fullPath)) return null;
  return {
    relPath: relWithExt.startsWith("advanced/") || relWithExt.startsWith("notebooks/") ? relWithExt : `notebooks/${relWithExt}`,
    notebook: readJson<Record<string, unknown>>(fullPath),
  };
}

export function getNotebookQuiz(relPath: string): QuizQuestion[] {
  const clean = relPath.replace(/^notebooks\//, "").replace(/\.ipynb$/, "").replace(/\//g, "__");
  const p = path.join(SHARED_DIR, "quizzes", "notebooks", `${clean}.json`);
  if (!fs.existsSync(p)) return [];
  return readJson<{ questions: QuizQuestion[] }>(p).questions || [];
}

export function getAllDocs(): DocMeta[] {
  const docsRoot = path.join(SOURCE_DIR, "docs");
  if (!fs.existsSync(docsRoot)) return [];
  const out: DocMeta[] = [];

  for (const f of fs.readdirSync(docsRoot).filter((x) => x.endsWith(".md") && x !== "README.md").sort()) {
    const md = readText(path.join(docsRoot, f));
    const title = md.split(/\r?\n/).find((l) => l.startsWith("# "))?.replace(/^#\s*/, "").trim() || f;
    out.push({ slug: f.replace(/\.md$/, ""), title, group: "inti", order: parseInt(f.slice(0, 2), 10) || 99 });
  }

  const deepDir = path.join(docsRoot, "12-materi-tambahan");
  if (fs.existsSync(deepDir)) {
    for (const f of fs.readdirSync(deepDir).filter((x) => x.endsWith(".md")).sort()) {
      const md = readText(path.join(deepDir, f));
      const title = md.split(/\r?\n/).find((l) => l.startsWith("# "))?.replace(/^#\s*/, "").trim() || f;
      out.push({ slug: `12-materi-tambahan/${f.replace(/\.md$/, "")}`, title, group: "deep-dive", order: 100 + (parseInt(f.slice(0, 2), 10) || 0) });
    }
  }
  return out;
}

export function getDocContent(slugParts: string[]): { slug: string; title: string; markdown: string } | null {
  const joined = slugParts.join("/").replace(/\.md$/, "");
  if (joined === "README") {
    return { slug: "README", title: "README Utama Repositori", markdown: getRootReadme() };
  }
  const full = path.join(SOURCE_DIR, "docs", `${joined}.md`);
  if (!fs.existsSync(full)) return null;
  const markdown = readText(full);
  const title = markdown.split(/\r?\n/).find((l) => l.startsWith("# "))?.replace(/^#\s*/, "").trim() || joined;
  return { slug: joined, title, markdown };
}

export function getSqlAssets(): { schema: string; readme: string; queries: SqlReferenceQuery[] } {
  const sqlDir = path.join(SOURCE_DIR, "sql");
  const schema = readText(path.join(sqlDir, "schema.sql"));
  const readme = readText(path.join(sqlDir, "README.md"));
  const rawQueries = readText(path.join(sqlDir, "queries.sql"));

  const queries: SqlReferenceQuery[] = [];
  const blocks = rawQueries.split(/(?=^--\s*Q\d+:)/m);
  for (const b of blocks) {
    const trimmed = b.trim();
    const m = trimmed.match(/^--\s*(Q\d+):\s*([^\n]+)\n([\s\S]+)$/);
    if (m) {
      queries.push({ code: m[1], title: m[2].trim(), sql: m[3].trim() });
    }
  }
  return { schema, readme, queries };
}

export function getSharedJson<T>(filename: string): T {
  return readJson<T>(path.join(SHARED_DIR, filename));
}

export function getMasteryQuiz(phaseId: string): QuizQuestion[] {
  const p = path.join(SHARED_DIR, "quizzes", "mastery", `${phaseId}.json`);
  if (!fs.existsSync(p)) return [];
  return readJson<{ questions: QuizQuestion[] }>(p).questions || [];
}

export function getDiagramsList(): Array<{ file: string; title: string }> {
  const names = [
    ["01-flow-data-science.png", "01. Alur Data Science"],
    ["02-crisp-dm.png", "02. Siklus CRISP DM"],
    ["03-train-validation-test.png", "03. Train Validation Test"],
    ["04-bias-variance.png", "04. Bias Variance Tradeoff"],
    ["05-confusion-matrix.png", "05. Confusion Matrix"],
    ["06-roc-pr.png", "06. Kurva ROC dan PR"],
    ["07-kmeans.png", "07. K Means Clustering"],
    ["08-pca.png", "08. Principal Component Analysis"],
    ["09-neural-network.png", "09. Neural Network MLP"],
    ["10-rag-flow.png", "10. Alur RAG"],
    ["11-ara-timeline.png", "11. Timeline Lomba ARA"],
    ["12-notebook-architecture.png", "12. Arsitektur Notebook"],
    ["13-cv-pipeline.png", "13. Computer Vision 12 Tahap"],
    ["14-nlp-pipeline.png", "14. NLP Pipeline 11 Tahap"],
    ["15-llm-lifecycle.png", "15. Siklus LLM 13 Tahap"],
  ];
  return names.map(([file, title]) => ({ file, title }));
}
