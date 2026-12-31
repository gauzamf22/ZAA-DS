"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowRightLeft,
  BarChart3,
  CheckCircle2,
  Database,
  GitBranch,
  HelpCircle,
  Layers,
  Play,
  RotateCcw,
  Sparkles,
  Table2,
  XCircle,
} from "lucide-react";
import type { SqlReferenceQuery } from "@/lib/content";
import { getBackendUrl, probeBackendHealth } from "@/lib/backend-client";
import {
  getBrowserSchema,
  getSandboxSchema,
  resetSandboxDb,
  runBrowserSql,
  runSandboxSql,
  type SqlResult,
} from "@/lib/sqljs-runner";
import { loadProgressHybrid, saveProgressHybrid } from "@/lib/storage";
import { CodeCellEditor } from "./CodeCellEditor";
import { CodeBlock } from "./CodeBlock";
import { AiAssistantPanel } from "./AiAssistantPanel";

export interface SqlChallenge {
  id: string;
  engine: "sqlite" | "duckdb";
  database: string;
  level: string;
  topic: string;
  title: string;
  prompt: string;
  hint1: string;
  hint2: string;
  starter_sql: string;
  solution_sql: string;
  order_sensitive: boolean;
}

interface SqlStudioProps {
  schemaSql: string;
  referenceQueries: SqlReferenceQuery[];
  challenges: SqlChallenge[];
}

const MYSQL_MIGRATION_ROWS = [
  { topik: "Auto ID", mysql: "id INT AUTO_INCREMENT PRIMARY KEY", sqlite: "id INTEGER PRIMARY KEY AUTOINCREMENT", catatan: "Wajib tipe INTEGER tepat (bukan INT)" },
  { topik: "Waktu Sekarang", mysql: "NOW() / CURDATE()", sqlite: "CURRENT_TIMESTAMP / DATE('now')", catatan: "Bawaan standar ANSI SQL di SQLite" },
  { topik: "Format Tanggal", mysql: "DATE_FORMAT(tgl, '%Y-%m')", sqlite: "strftime('%Y-%m', tgl)", catatan: "Urutan argumen format dulu baru kolom" },
  { topik: "Gabung Teks", mysql: "CONCAT(a, ' ', b)", sqlite: "a || ' ' || b", catatan: "Operator || paling aman di SQLite & DuckDB" },
  { topik: "Kondisi Inline", mysql: "IF(x > 0, 'Positif', 'Negatif')", sqlite: "CASE WHEN x > 0 THEN 'Positif' ELSE 'Negatif' END", catatan: "Berlaku universal di semua engine SQL" },
  { topik: "Daftar Tabel", mysql: "SHOW TABLES;", sqlite: "SELECT name FROM sqlite_master WHERE type='table';", catatan: "Metadata SQLite disimpan di sqlite_master" },
  { topik: "Struktur Kolom", mysql: "DESCRIBE orders;", sqlite: "PRAGMA table_info('orders');", catatan: "Menampilkan nama kolom, tipe, notnull, pk" },
  { topik: "Gabung Grup", mysql: "GROUP_CONCAT(nama SEPARATOR ', ')", sqlite: "GROUP_CONCAT(nama, ', ')", catatan: "Tanpa kata kunci SEPARATOR" },
  { topik: "Limit & Offset", mysql: "LIMIT 20, 10", sqlite: "LIMIT 10 OFFSET 20", catatan: "Format eksplisit jauh lebih mudah dibaca" },
  { topik: "ENUM Pilihan", mysql: "status ENUM('paid','cancelled')", sqlite: "status TEXT CHECK(status IN ('paid','cancelled'))", catatan: "Validasi nilai memakai CHECK constraint" },
  { topik: "UPSERT", mysql: "ON DUPLICATE KEY UPDATE ...", sqlite: "ON CONFLICT(id) DO UPDATE SET ...", catatan: "Standar modern SQLite 3.24+ & PostgreSQL" },
  { topik: "Foreign Key", mysql: "Aktif bawaan InnoDB", sqlite: "PRAGMA foreign_keys = ON;", catatan: "Aktifkan di awal sesi agar FK dicek ketat" },
];

const DDL_DML_LABS = [
  {
    id: "ddl-create",
    badge: "DDL Dasar",
    title: "CREATE TABLE dengan Primary Key, Foreign Key & CHECK (Migrasi dari MySQL)",
    desc: "Membuat tabel proyek baru di Sandbox Memori SQLite memakai INTEGER PRIMARY KEY AUTOINCREMENT, CHECK, dan FOREIGN KEY.",
    sql: `PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS proyek_ds (
  proyek_id INTEGER PRIMARY KEY AUTOINCREMENT,
  nim TEXT NOT NULL REFERENCES mahasiswa(nim),
  judul TEXT NOT NULL,
  kategori TEXT CHECK(kategori IN ('Tabular', 'CV', 'NLP', 'SQL')),
  skor_cv REAL CHECK(skor_cv BETWEEN 0 AND 1),
  dibuat_pada TEXT DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO proyek_ds (nim, judul, kategori, skor_cv) VALUES
  ('25/001', 'Deteksi E-Waste ViT', 'CV', 0.954),
  ('25/002', 'Prediksi Churn LightGBM', 'Tabular', 0.892),
  ('25/003', 'Sentimen Layanan Publik', 'NLP', 0.915);

SELECT p.proyek_id, m.nama, p.judul, p.kategori, p.skor_cv
FROM proyek_ds p
JOIN mahasiswa m ON p.nim = m.nim
ORDER BY p.skor_cv DESC;`,
  },
  {
    id: "ddl-alter-index",
    badge: "DDL Lanjut",
    title: "ALTER TABLE, CREATE INDEX & Cek Struktur (Pengganti DESCRIBE MySQL)",
    desc: "Menambah kolom baru pada tabel eksisting, membuat indeks agar pencarian cepat, lalu memeriksa skema dengan PRAGMA table_info.",
    sql: `ALTER TABLE mahasiswa ADD COLUMN status_aktif TEXT DEFAULT 'Aktif';
CREATE INDEX IF NOT EXISTS idx_mahasiswa_prodi ON mahasiswa(prodi);

PRAGMA table_info('mahasiswa');`,
  },
  {
    id: "dml-crud-upsert",
    badge: "DML & UPSERT",
    title: "INSERT, UPDATE, DELETE Aman & UPSERT ON CONFLICT",
    desc: "Contoh lengkap manipulasi data: tambah/perbarui baris dengan ON CONFLICT (pengganti ON DUPLICATE KEY UPDATE di MySQL/MariaDB).",
    sql: `INSERT INTO mahasiswa (nim, nama, prodi, angkatan, ipk)
VALUES ('25/005', 'Eka Wijaya', 'Ilmu Komputer', 2025, 3.79)
ON CONFLICT(nim) DO UPDATE SET ipk = excluded.ipk;

UPDATE mahasiswa
SET ipk = ROUND(ipk + 0.05, 2)
WHERE nim = '25/004' AND ipk < 3.95;

SELECT nim, nama, prodi, angkatan, ipk
FROM mahasiswa
ORDER BY ipk DESC;`,
  },
  {
    id: "mysql-translate",
    badge: "Migrasi MySQL",
    title: "Fungsi Tanggal, Penggabungan Teks ||, dan CASE WHEN di SQLite",
    desc: "Mempraktikkan padanan fungsi MySQL (CONCAT, IF, DATE_FORMAT) langsung di SQLite tanpa error.",
    sql: `SELECT
  m.nim,
  m.nama || ' (' || m.prodi || ')' AS identitas_lengkap,
  ROUND(AVG(k.nilai_angka), 1) AS rata_nilai,
  CASE
    WHEN AVG(k.nilai_angka) >= 90 THEN 'Cumlaude'
    WHEN AVG(k.nilai_angka) >= 80 THEN 'Sangat Baik'
    ELSE 'Baik'
  END AS predikat,
  strftime('%Y-%m', MAX(k.created_at)) AS periode_krs
FROM mahasiswa m
JOIN krs k ON m.nim = k.nim
GROUP BY m.nim, m.nama, m.prodi
ORDER BY rata_nilai DESC;`,
  },
];

const FD_GRAPH_LABS = [
  {
    id: "fd-valid",
    badge: "Functional Dependency",
    title: "Uji Bukti Functional Dependency X -> Y (Valid: nim -> nama, prodi)",
    desc: "Secara matematis X -> Y berlaku jika setiap nilai X hanya memetakan tepat 1 nilai unik Y. Query audit ini mengembalikan 0 baris pelanggaran bila FD valid.",
    sql: `-- Audit FD: apakah nim -> (nama, prodi) terpenuhi 100%?
-- Jika jumlah baris hasil = 0, maka nim -> nama, prodi VALID!
SELECT
  nim AS determinan_X,
  COUNT(DISTINCT nama || '|' || prodi) AS jumlah_nilai_Y_berbeda
FROM mahasiswa
GROUP BY nim
HAVING COUNT(DISTINCT nama || '|' || prodi) > 1;`,
  },
  {
    id: "fd-violation",
    badge: "Deteksi Anomali 2NF/3NF",
    title: "Deteksi Pelanggaran Functional Dependency (prodi -> nama TIDAK Berlaku)",
    desc: "Membuktikan secara kuantitatif bahwa prodi tidak bisa menjadi kunci penentu nama mahasiswa karena 1 prodi dimiliki banyak mahasiswa (pelanggaran > 1).",
    sql: `-- Audit FD: apakah prodi -> nama berlaku?
-- Baris yang muncul adalah bukti pelanggaran Functional Dependency!
SELECT
  prodi AS kandidat_X,
  COUNT(DISTINCT nama) AS jumlah_nama_berbeda,
  GROUP_CONCAT(nama, ', ') AS daftar_mahasiswa
FROM mahasiswa
GROUP BY prodi
HAVING COUNT(DISTINCT nama) > 1;`,
  },
  {
    id: "agg-window",
    badge: "Agregasi & Window",
    title: "Agregasi Multi-Tabel + Ranking Window per Prodi (Visualisasi Grafik)",
    desc: "Menghitung rata-rata nilai dan peringkat mahasiswa per prodi sekaligus menampilkan grafik batang otomatis di bawah tabel.",
    sql: `SELECT
  m.nama,
  m.prodi,
  COUNT(k.kode_mk) AS total_mk,
  ROUND(AVG(k.nilai_angka), 2) AS rata_nilai,
  RANK() OVER (PARTITION BY m.prodi ORDER BY AVG(k.nilai_angka) DESC) AS peringkat_prodi
FROM mahasiswa m
JOIN krs k ON m.nim = k.nim
GROUP BY m.nim, m.nama, m.prodi
ORDER BY rata_nilai DESC;`,
  },
  {
    id: "graph-recursive",
    badge: "SQL Graph (WITH RECURSIVE)",
    title: "Graph Traversal Jalur Kurikulum (BFS / Shortest Path di SQLite)",
    desc: "Menelusuri graf berarah (directed graph) pada tabel graph_edges mulai dari node 'Python Dasar' sampai seluruh topik lanjutan beserta jarak hop dan total bobot.",
    sql: `WITH RECURSIVE jalur_graf(node_saat_ini, hop, total_bobot, lintasan) AS (
  SELECT 'Python Dasar', 0, 0.0, 'Python Dasar'
  UNION ALL
  SELECT
    e.dst,
    g.hop + 1,
    g.total_bobot + e.bobot,
    g.lintasan || ' -> ' || e.dst
  FROM graph_edges e
  JOIN jalur_graf g ON e.src = g.node_saat_ini
  WHERE g.hop < 6
)
SELECT node_saat_ini, hop, total_bobot, lintasan
FROM jalur_graf
ORDER BY hop ASC, total_bobot ASC;`,
  },
];

export function SqlStudio({ schemaSql, referenceQueries, challenges }: SqlStudioProps) {
  const [tab, setTab] = useState<"practice" | "ddl_mysql" | "fd_graph" | "reference" | "schema">("practice");
  const [engine, setEngine] = useState<"sqlite" | "duckdb" | "sandbox">("sqlite");
  const [database, setDatabase] = useState<string>("belajar.db");
  const [sqlCode, setSqlCode] = useState<string>(challenges[0]?.starter_sql || "SELECT * FROM titanic LIMIT 10;");
  const [activeChallengeId, setActiveChallengeId] = useState<string>(challenges[0]?.id || "");
  const [result, setResult] = useState<SqlResult | null>(null);
  const [gradeStatus, setGradeStatus] = useState<{ passed: boolean; feedback: string } | null>(null);
  const [passedIds, setPassedIds] = useState<Record<string, boolean>>({});
  const [showHint, setShowHint] = useState<number>(0);
  const [showSolution, setShowSolution] = useState(false);
  const [running, setRunning] = useState(false);
  const [hasFastApi, setHasFastApi] = useState(false);
  const [tables, setTables] = useState<Array<{ name: string; rows: number; columns: Array<{ name: string; type: string; pk?: boolean }> }>>([]);
  const [previewTableName, setPreviewTableName] = useState<string>("");
  const [aiTrigger, setAiTrigger] = useState<{ text: string; mode?: "guide" | "code" | "debug"; nonce: number } | null>(null);

  const activeChallenge = challenges.find((c) => c.id === activeChallengeId);

  useEffect(() => {
    let active = true;
    (async () => {
      const h = await probeBackendHealth();
      if (!active) return;
      setHasFastApi(h.ok);
      const prog = await loadProgressHybrid();
      if (!active) return;
      const saved: Record<string, boolean> = {};
      for (const [k, v] of Object.entries(prog.sql || {})) {
        if ((v.data as { passed?: boolean })?.passed) saved[k] = true;
      }
      setPassedIds(saved);
    })();
    return () => {
      active = false;
    };
  }, []);

  const refreshSchema = async (eng = engine, db = database) => {
    if (eng === "sandbox") {
      try {
        const s = await getSandboxSchema();
        setTables(s.tables);
      } catch {
        setTables([]);
      }
      return;
    }
    if (hasFastApi) {
      try {
        const res = await fetch(`${getBackendUrl()}/api/sql/schema?engine=${eng}&database=${db}`);
        if (res.ok) {
          const data = await res.json();
          setTables(data.tables || []);
          return;
        }
      } catch {
        // fallback browser
      }
    }
    if (eng === "sqlite") {
      try {
        const s = await getBrowserSchema(db);
        setTables(s.tables);
      } catch {
        setTables([]);
      }
    } else {
      setTables([]);
    }
  };

  useEffect(() => {
    void refreshSchema(engine, database);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine, database, hasFastApi]);

  const executeQuery = async (customSql?: string, overrideEngine?: "sqlite" | "duckdb" | "sandbox", overrideDb?: string) => {
    const q = customSql ?? sqlCode;
    const targetEng = overrideEngine ?? engine;
    const targetDb = overrideDb ?? database;
    setRunning(true);
    setGradeStatus(null);
    try {
      if (targetEng === "sandbox") {
        const res = await runSandboxSql(q);
        setResult(res);
        await refreshSchema("sandbox", "sandbox_mem");
        return;
      }
      if (hasFastApi) {
        try {
          const res = await fetch(`${getBackendUrl()}/api/sql/execute`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sql: q, engine: targetEng, database: targetDb }),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          setResult(await res.json());
          return;
        } catch {
          setHasFastApi(false);
        }
      }
      if (targetEng === "sqlite") {
        setResult(await runBrowserSql(q, targetDb));
      } else {
        setResult({
          ok: false,
          columns: [],
          rows: [],
          row_count: 0,
          elapsed_ms: 0,
          error: "DuckDB Big Data (1,74 juta baris Parquet) membutuhkan Backend FastAPI aktif.",
        });
      }
    } catch (err) {
      setResult({ ok: false, columns: [], rows: [], row_count: 0, elapsed_ms: 0, error: String(err) });
    } finally {
      setRunning(false);
    }
  };

  const runLabInSandbox = async (sqlText: string) => {
    setEngine("sandbox");
    setDatabase("sandbox_mem");
    setSqlCode(sqlText);
    setTab("practice");
    await executeQuery(sqlText, "sandbox", "sandbox_mem");
  };

  const gradeCurrentChallenge = async () => {
    if (!activeChallenge) return;
    setRunning(true);
    try {
      if (hasFastApi) {
        try {
          const res = await fetch(`${getBackendUrl()}/api/sql/grade`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ challenge_id: activeChallenge.id, sql: sqlCode }),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json();
          setGradeStatus({ passed: Boolean(data.passed), feedback: data.feedback });
          if (data.user_result) setResult(data.user_result);
          if (data.passed) {
            setPassedIds((prev) => ({ ...prev, [activeChallenge.id]: true }));
            await saveProgressHybrid("sql", activeChallenge.id, { passed: true });
          }
          return;
        } catch {
          setHasFastApi(false);
        }
      }
      if (activeChallenge.engine === "sqlite") {
        const uRes = await runBrowserSql(sqlCode, activeChallenge.database);
        const eRes = await runBrowserSql(activeChallenge.solution_sql, activeChallenge.database);
        setResult(uRes);
        const same =
          uRes.ok &&
          uRes.columns.length === eRes.columns.length &&
          uRes.row_count === eRes.row_count &&
          JSON.stringify(uRes.rows) === JSON.stringify(eRes.rows);
        setGradeStatus({
          passed: same,
          feedback: same
            ? `Lulus 100 persen di mode browser (${uRes.row_count} baris, ${uRes.elapsed_ms} ms).`
            : "Hasil belum persis sama dengan query rujukan. Periksa jumlah kolom, filter, dan urutan ORDER BY.",
        });
        if (same) {
          setPassedIds((prev) => ({ ...prev, [activeChallenge.id]: true }));
          await saveProgressHybrid("sql", activeChallenge.id, { passed: true });
        }
      } else {
        setGradeStatus({
          passed: false,
          feedback: "Auto Grader DuckDB Big Data (1,74 juta baris Parquet) memerlukan Backend FastAPI aktif.",
        });
      }
    } finally {
      setRunning(false);
    }
  };

  const selectChallenge = (ch: SqlChallenge) => {
    setActiveChallengeId(ch.id);
    setEngine(ch.engine);
    setDatabase(ch.database);
    setSqlCode(ch.starter_sql);
    setGradeStatus(null);
    setShowHint(0);
    setShowSolution(false);
    setTab("practice");
  };

  // Visualisasi grafik batang otomatis dari hasil agregasi SQL (label + kolom numerik pertama)
  const autoChart = useMemo(() => {
    if (!result || !result.ok || result.rows.length < 2 || result.columns.length < 2) return null;
    const sampleRows = result.rows.slice(0, 12);
    let numColIdx = -1;
    for (let ci = 1; ci < result.columns.length; ci++) {
      const nums = sampleRows.map((r) => Number(r[ci])).filter((v) => Number.isFinite(v));
      if (nums.length >= Math.ceil(sampleRows.length * 0.7)) {
        numColIdx = ci;
        break;
      }
    }
    if (numColIdx < 0) return null;
    const items = sampleRows.map((r) => ({
      label: String(r[0] ?? "NULL").slice(0, 28),
      value: Number(r[numColIdx]) || 0,
    }));
    const maxVal = Math.max(...items.map((i) => Math.abs(i.value)), 1);
    return {
      labelCol: result.columns[0],
      valueCol: result.columns[numColIdx],
      items,
      maxVal,
    };
  }, [result]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">SQL Studio Lengkap (DDL, DML, Migrasi MySQL, FD, Graph & DuckDB)</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Eksplorasi dataset & visualisasi tabel instan, Sandbox DDL/DML memori, panduan migrasi MySQL/MariaDB ke SQLite, Functional Dependency, Graph Recursive CTE, dan 30 tantangan Auto Grader.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 font-mono font-semibold text-[var(--accent)]">
            Lulus: {Object.keys(passedIds).length} / {challenges.length}
          </span>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-2 text-sm">
        {(
          [
            ["practice", `Editor, Dataset & Auto Grader (${challenges.length})`],
            ["ddl_mysql", "DDL, DML & Migrasi MySQL -> SQLite"],
            ["fd_graph", "Agregasi, Functional Dependency & Graph"],
            ["reference", `20 Query Rujukan Q01-Q20`],
            ["schema", "Visualisasi ERD & Skema Tabel"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-lg px-3.5 py-1.5 font-semibold cursor-pointer ${
              tab === id ? "bg-[var(--accent)] text-white" : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Strip Dataset & Preview Tabel Cepat (tampil langsung di awal tab practice) */}
      {tab === "practice" && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
                <Database className="h-4 w-4 text-[var(--accent)]" />
                <span>Dataset &amp; Tabel Aktif ({tables.length}):</span>
              </span>
              {(
                [
                  ["sqlite", "belajar.db", "belajar.db (E-Commerce & Dasar)"],
                  ["sqlite", "kaggle_lab.db", "kaggle_lab.db (9 Tabel Kaggle)"],
                  ["sandbox", "sandbox_mem", "Sandbox DDL/DML (Bebas CREATE/INSERT)"],
                  ["duckdb", "bigdata", "DuckDB Parquet (1,74 Juta Baris)"],
                ] as const
              ).map(([eng, db, label]) => (
                <button
                  key={`${eng}:${db}`}
                  type="button"
                  onClick={() => {
                    setEngine(eng);
                    setDatabase(db);
                    setPreviewTableName("");
                  }}
                  className={`rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold cursor-pointer ${
                    engine === eng && database === db
                      ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                      : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {engine === "sandbox" && (
              <button
                type="button"
                onClick={async () => {
                  await resetSandboxDb();
                  await refreshSchema("sandbox", "sandbox_mem");
                  setResult({
                    ok: true,
                    engine: "sqlite-sandbox-ddl-dml",
                    columns: ["status"],
                    rows: [["Sandbox Memori SQLite berhasil direset ke tabel awal (mahasiswa, mata_kuliah, krs, graph_edges)."]],
                    row_count: 1,
                    elapsed_ms: 1,
                  });
                }}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] px-2.5 py-1 text-[11px] font-semibold hover:border-[var(--accent)] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset Sandbox</span>
              </button>
            )}
          </div>

          {tables.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {tables.map((t) => (
                <button
                  key={t.name}
                  type="button"
                  onClick={() => {
                    const q = `SELECT * FROM ${t.name} LIMIT 15;`;
                    setPreviewTableName(t.name);
                    setSqlCode(q);
                    void executeQuery(q);
                  }}
                  title={`Klik untuk langsung melihat isi tabel ${t.name} (${t.columns.map((c) => c.name).join(", ")})`}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] transition cursor-pointer ${
                    previewTableName === t.name
                      ? "border-[var(--accent)] bg-[var(--accent)]/12 font-bold text-[var(--accent)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent)]"
                  }`}
                >
                  <Table2 className="h-3 w-3 text-[var(--accent)]" />
                  <span>{t.name}</span>
                  <span className="rounded bg-[var(--bg-subtle)] px-1 text-[10px] text-[var(--text-secondary)]">
                    {t.rows.toLocaleString()}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab DDL, DML & Migrasi MySQL / MariaDB -> SQLite */}
      {tab === "ddl_mysql" && (
        <div className="space-y-5">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-center gap-2">
              <ArrowRightLeft className="h-5 w-5 text-[var(--accent)]" />
              <h2 className="text-lg font-bold">Kamus Migrasi Cepat: MySQL / MariaDB ke SQLite &amp; DuckDB</h2>
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Kalau kamu terbiasa dengan MySQL atau MariaDB, editor SQL di ZAA&apos;DS juga otomatis memberi tanda <b>kuning</b> beserta saran perbaikannya bila sintaks khas MySQL tertulis di SQLite.
            </p>
            <div className="df-output mt-3 overflow-x-auto rounded-lg border border-[var(--border-subtle)]">
              <table>
                <thead>
                  <tr>
                    <th>Topik</th>
                    <th>MySQL / MariaDB</th>
                    <th>Padanan SQLite / DuckDB</th>
                    <th>Catatan Praktis</th>
                  </tr>
                </thead>
                <tbody>
                  {MYSQL_MIGRATION_ROWS.map((r) => (
                    <tr key={r.topik}>
                      <td className="font-semibold">{r.topik}</td>
                      <td className="text-amber-700 dark:text-amber-300">{r.mysql}</td>
                      <td className="text-emerald-700 dark:text-emerald-400 font-semibold">{r.sqlite}</td>
                      <td className="text-[var(--text-secondary)]">{r.catatan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {DDL_DML_LABS.map((lab) => (
              <div key={lab.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded bg-[var(--accent)]/12 px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--accent)]">
                      {lab.badge}
                    </span>
                    <h3 className="mt-1 text-sm font-bold">{lab.title}</h3>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{lab.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void runLabInSandbox(lab.sql)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95 cursor-pointer"
                  >
                    <Play className="h-3 w-3" />
                    <span>Coba di Sandbox</span>
                  </button>
                </div>
                <CodeBlock code={lab.sql} language="sql" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab Agregasi, Functional Dependency (1NF-BCNF) & SQL Graph (WITH RECURSIVE) */}
      {tab === "fd_graph" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2">
              <div className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-[var(--accent)]" />
                <h2 className="text-base font-bold">Functional Dependency (X -&gt; Y) &amp; Normalisasi (1NF sampai BCNF)</h2>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Ketergantungan fungsional <code>X -&gt; Y</code> berarti setiap nilai <b>determinan X</b> menentukan tepat satu nilai <b>Y</b>. Kamu bisa membuktikannya langsung dengan query agregasi <code>GROUP BY X HAVING COUNT(DISTINCT Y) &gt; 1</code> (0 baris berarti FD valid).
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
                  <p className="font-bold text-[var(--accent)]">1NF (Atomik)</p>
                  <p className="mt-0.5 text-[var(--text-secondary)]">Tiap sel hanya 1 nilai tunggal, tanpa daftar berulang dalam satu kolom.</p>
                </div>
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
                  <p className="font-bold text-[var(--accent)]">2NF (Bebas Parsial)</p>
                  <p className="mt-0.5 text-[var(--text-secondary)]">Atribut non kunci bergantung penuh pada seluruh Primary Key gabungan.</p>
                </div>
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
                  <p className="font-bold text-[var(--accent)]">3NF (Bebas Transitif)</p>
                  <p className="mt-0.5 text-[var(--text-secondary)]">Tidak ada A -&gt; B -&gt; C antar kolom non kunci (misal pisah tabel prodi).</p>
                </div>
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
                  <p className="font-bold text-[var(--accent)]">BCNF (Kunci Super)</p>
                  <p className="mt-0.5 text-[var(--text-secondary)]">Setiap determinan X pada X -&gt; Y wajib berupa candidate/super key.</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2">
              <div className="flex items-center gap-2">
                <GitBranch className="h-5 w-5 text-[var(--accent)]" />
                <h2 className="text-base font-bold">Visualisasi Graf Relasi Kurikulum (Tabel `graph_edges`)</h2>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                SQL modern (MySQL 8+, MariaDB 10.2+, SQLite 3.8+, DuckDB) mendukung penelusuran graf/pohon memakai <code>WITH RECURSIVE</code>.
              </p>
              <svg viewBox="0 0 560 155" className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2">
                <defs>
                  <marker id="sqlArrow" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                    <path d="M0,0 L0,6 L7,3 z" fill="var(--accent)" />
                  </marker>
                </defs>
                {[
                  [95, 78, 155, 78],
                  [250, 78, 305, 42],
                  [250, 78, 305, 118],
                  [408, 42, 455, 25],
                  [408, 42, 455, 65],
                  [408, 118, 455, 118],
                ].map(([x1, y1, x2, y2], idx) => (
                  <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--accent)" strokeWidth="1.6" markerEnd="url(#sqlArrow)" />
                ))}
                {[
                  { x: 10, y: 60, w: 85, label: "Python Dasar" },
                  { x: 158, y: 60, w: 92, label: "Pandas & SQL" },
                  { x: 308, y: 24, w: 100, label: "Machine Learning" },
                  { x: 308, y: 100, w: 100, label: "Big Data DuckDB" },
                  { x: 458, y: 8, w: 92, label: "Deep Learning" },
                  { x: 458, y: 48, w: 92, label: "Tabular GM" },
                  { x: 458, y: 100, w: 92, label: "OLAP Parquet" },
                ].map((n) => (
                  <g key={n.label}>
                    <rect x={n.x} y={n.y} width={n.w} height="34" rx="7" fill="var(--bg-surface)" stroke="var(--accent)" strokeWidth="1.2" />
                    <text x={n.x + n.w / 2} y={n.y + 21} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--text-primary)">
                      {n.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {FD_GRAPH_LABS.map((lab) => (
              <div key={lab.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded bg-[var(--accent)]/12 px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--accent)]">
                      {lab.badge}
                    </span>
                    <h3 className="mt-1 text-sm font-bold">{lab.title}</h3>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{lab.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void runLabInSandbox(lab.sql)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95 cursor-pointer"
                  >
                    <Play className="h-3 w-3" />
                    <span>Jalankan</span>
                  </button>
                </div>
                <CodeBlock code={lab.sql} language="sql" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab Visualisasi ERD & Explorer Skema */}
      {tab === "schema" && (
        <div className="space-y-5">
          {/* Diagram ERD Interaktif Relasi Antar Tabel */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h2 className="text-base font-bold">Visualisasi Relasi Tabel (ERD E-Commerce `belajar.db` &amp; Sandbox Akademik)</h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Panah menunjukkan relasi Foreign Key (1 : N) antar tabel. Klik tombol <b>Preview</b> pada tabel mana saja di bawah untuk langsung melihat datanya.
            </p>
            <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                <p className="mb-2 font-mono text-[11px] font-bold text-[var(--accent)]">ERD 1: belajar.db (E-Commerce)</p>
                <svg viewBox="0 0 540 135" className="w-full">
                  <line x1="120" y1="62" x2="175" y2="62" stroke="var(--accent)" strokeWidth="2" />
                  <line x1="295" y1="62" x2="345" y2="62" stroke="var(--accent)" strokeWidth="2" />
                  <line x1="465" y1="62" x2="465" y2="95" stroke="var(--accent)" strokeWidth="2" />
                  {[
                    { x: 10, y: 20, w: 110, title: "customers", cols: ["PK customer_id", "segment, city"] },
                    { x: 175, y: 20, w: 120, title: "orders", cols: ["PK order_id", "FK customer_id", "order_date, status"] },
                    { x: 345, y: 20, w: 155, title: "order_items", cols: ["PK order_item_id", "FK order_id, product_id", "qty, unit_price"] },
                  ].map((box) => (
                    <g key={box.title}>
                      <rect x={box.x} y={box.y} width={box.w} height="86" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
                      <rect x={box.x} y={box.y} width={box.w} height="22" rx="8" fill="var(--accent)" />
                      <text x={box.x + 8} y={box.y + 15} fontSize="10" fontWeight="700" fill="#fff">{box.title}</text>
                      {box.cols.map((c, ci) => (
                        <text key={c} x={box.x + 8} y={box.y + 39 + ci * 16} fontSize="9" fill="var(--text-secondary)">{c}</text>
                      ))}
                    </g>
                  ))}
                  <text x="145" y="54" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--accent)">1 : N</text>
                  <text x="320" y="54" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--accent)">1 : N</text>
                  <text x="422" y="122" textAnchor="middle" fontSize="9" fill="var(--text-secondary)">FK product_id -&gt; products(product_id)</text>
                </svg>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                <p className="mb-2 font-mono text-[11px] font-bold text-[var(--accent)]">ERD 2: Sandbox DDL/DML (Normalisasi 3NF)</p>
                <svg viewBox="0 0 540 135" className="w-full">
                  <line x1="145" y1="62" x2="195" y2="62" stroke="var(--accent)" strokeWidth="2" />
                  <line x1="345" y1="62" x2="395" y2="62" stroke="var(--accent)" strokeWidth="2" />
                  {[
                    { x: 10, y: 20, w: 135, title: "mahasiswa", cols: ["PK nim", "nama, prodi", "angkatan, ipk"] },
                    { x: 195, y: 20, w: 150, title: "krs (relasi M:N)", cols: ["PK id AUTOINCREMENT", "FK nim, kode_mk", "nilai_angka"] },
                    { x: 395, y: 20, w: 135, title: "mata_kuliah", cols: ["PK kode_mk", "nama_mk, sks", "dosen_pengampu"] },
                  ].map((box) => (
                    <g key={box.title}>
                      <rect x={box.x} y={box.y} width={box.w} height="86" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
                      <rect x={box.x} y={box.y} width={box.w} height="22" rx="8" fill="var(--accent)" />
                      <text x={box.x + 8} y={box.y + 15} fontSize="10" fontWeight="700" fill="#fff">{box.title}</text>
                      {box.cols.map((c, ci) => (
                        <text key={c} x={box.x + 8} y={box.y + 39 + ci * 16} fontSize="9" fill="var(--text-secondary)">{c}</text>
                      ))}
                    </g>
                  ))}
                  <text x="170" y="54" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--accent)">1 : N</text>
                  <text x="370" y="54" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--accent)">N : 1</text>
                </svg>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold">Daftar Tabel Aktif</h2>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  {(
                    [
                      ["sqlite", "belajar.db", "belajar.db"],
                      ["sqlite", "kaggle_lab.db", "kaggle_lab.db"],
                      ["sandbox", "sandbox_mem", "Sandbox DDL/DML"],
                      ["duckdb", "bigdata", "DuckDB Parquet"],
                    ] as const
                  ).map(([eng, db, lbl]) => (
                    <button
                      key={`${eng}:${db}`}
                      type="button"
                      onClick={() => {
                        setEngine(eng);
                        setDatabase(db);
                      }}
                      className={`rounded px-2.5 py-1 cursor-pointer ${
                        engine === eng && database === db ? "bg-[var(--accent)] text-white" : "bg-[var(--bg-subtle)]"
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2.5">
                {tables.map((t) => (
                  <div key={t.name} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-bold text-[var(--accent)]">{t.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-[var(--text-secondary)]">{t.rows.toLocaleString()} baris</span>
                        <button
                          type="button"
                          onClick={() => {
                            const q = `SELECT * FROM ${t.name} LIMIT 15;`;
                            setPreviewTableName(t.name);
                            setSqlCode(q);
                            setTab("practice");
                            void executeQuery(q);
                          }}
                          className="rounded bg-[var(--accent)] px-2 py-0.5 text-[11px] font-medium text-white cursor-pointer"
                        >
                          Preview
                        </button>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {t.columns.map((c) => (
                        <span key={c.name} className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[11px]">
                          {c.pk ? <b className="mr-1 text-amber-600 dark:text-amber-400">PK</b> : null}
                          {c.name} <span className="opacity-60">{c.type}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <h2 className="mb-2 text-base font-bold">Definisi Asli `sql/schema.sql`</h2>
              <CodeBlock code={schemaSql} language="sql" />
            </div>
          </div>
        </div>
      )}

      {tab === "reference" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {referenceQueries.map((q) => (
            <div key={q.code} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold">
                  <span className="mr-1.5 rounded bg-[var(--accent)]/15 px-1.5 py-0.5 font-mono text-xs text-[var(--accent)]">
                    {q.code}
                  </span>
                  {q.title}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setEngine("sqlite");
                    setDatabase("belajar.db");
                    setSqlCode(q.sql);
                    setTab("practice");
                    void executeQuery(q.sql, "sqlite", "belajar.db");
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1 text-xs font-semibold text-white cursor-pointer"
                >
                  <Play className="h-3 w-3" />
                  <span>Jalankan</span>
                </button>
              </div>
              <CodeBlock code={q.sql} language="sql" />
            </div>
          ))}
        </div>
      )}

      {tab === "practice" && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Daftar 30 Tantangan */}
          <div className="xl:col-span-3">
            <div className="max-h-[760px] space-y-1.5 overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
              {challenges.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => selectChallenge(ch)}
                  className={`flex w-full items-start justify-between gap-2 rounded-lg border p-2.5 text-left text-xs transition cursor-pointer ${
                    ch.id === activeChallengeId
                      ? "border-[var(--accent)] bg-[var(--accent)]/10"
                      : "border-transparent hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-[var(--accent)]">{String(idx + 1).padStart(2, "0")}</span>
                      <span className="rounded bg-[var(--bg-subtle)] px-1 py-0.5 text-[10px] font-semibold">
                        {ch.engine === "duckdb" ? "DuckDB BigData" : ch.level}
                      </span>
                    </div>
                    <p className="mt-1 font-medium text-[var(--text-primary)]">{ch.title}</p>
                  </div>
                  {passedIds[ch.id] && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />}
                </button>
              ))}
            </div>
          </div>

          {/* Editor SQL + Hasil + Grafik Visual Otomatis */}
          <div className="space-y-4 xl:col-span-5">
            {activeChallenge && engine !== "sandbox" && (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded bg-[var(--accent)]/15 px-2 py-0.5 font-mono text-xs font-semibold text-[var(--accent)]">
                    {activeChallenge.topic} ({activeChallenge.engine.toUpperCase()})
                  </span>
                  <div className="flex gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setShowHint((h) => Math.min(h + 1, 2))}
                      className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] px-2 py-1 hover:bg-[var(--bg-subtle)] cursor-pointer"
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      <span>Petunjuk ({showHint}/2)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSolution((s) => !s)}
                      className="rounded border border-[var(--border-subtle)] px-2 py-1 hover:bg-[var(--bg-subtle)] cursor-pointer"
                    >
                      {showSolution ? "Sembunyikan Kunci" : "Lihat Kunci"}
                    </button>
                  </div>
                </div>
                <h2 className="mt-2 text-base font-bold">{activeChallenge.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">{activeChallenge.prompt}</p>
                {showHint >= 1 && (
                  <p className="mt-2 rounded-lg bg-amber-500/10 p-2.5 text-xs text-amber-900 dark:text-amber-200">
                    <b>Petunjuk 1:</b> {activeChallenge.hint1}
                  </p>
                )}
                {showHint >= 2 && (
                  <p className="mt-1.5 rounded-lg bg-amber-500/10 p-2.5 text-xs text-amber-900 dark:text-amber-200">
                    <b>Petunjuk 2:</b> {activeChallenge.hint2}
                  </p>
                )}
                {showSolution && <CodeBlock code={activeChallenge.solution_sql} language="sql" onInsert={(c) => setSqlCode(c)} insertLabel="Pakai di Editor" />}
              </div>
            )}

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <Database className="h-4 w-4 text-[var(--accent)]" />
                  <select
                    value={`${engine}:${database}`}
                    onChange={(e) => {
                      const [eng, db] = e.target.value.split(":");
                      setEngine(eng as "sqlite" | "duckdb" | "sandbox");
                      setDatabase(db);
                    }}
                    className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 font-mono"
                  >
                    <option value="sqlite:belajar.db">SQLite: belajar.db (8 Tabel)</option>
                    <option value="sqlite:kaggle_lab.db">SQLite: kaggle_lab.db (9 Tabel Kaggle)</option>
                    <option value="sandbox:sandbox_mem">Sandbox DDL/DML Memori (CREATE/INSERT/Graph)</option>
                    <option value="duckdb:bigdata">DuckDB OLAP: Parquet 1,74 Juta Baris</option>
                  </select>
                </div>
                <div className="flex gap-1.5 text-xs">
                  <button
                    type="button"
                    disabled={running}
                    onClick={() => void executeQuery()}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--accent)] px-3 py-1.5 font-semibold text-[var(--accent)] hover:bg-[var(--accent)]/10 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Jalankan</span>
                  </button>
                  {activeChallenge && engine !== "sandbox" && (
                    <button
                      type="button"
                      disabled={running}
                      onClick={() => void gradeCurrentChallenge()}
                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 font-semibold text-white hover:opacity-90 cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Uji Auto Grader</span>
                    </button>
                  )}
                </div>
              </div>

              <CodeCellEditor
                value={sqlCode}
                onChange={setSqlCode}
                language="sql"
                minHeight="155px"
                sqlTables={tables}
                onRunShortcut={() => void executeQuery()}
              />

              {gradeStatus && (
                <div
                  className={`mt-3 flex items-start gap-2 rounded-lg border p-3 text-xs ${
                    gradeStatus.passed
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
                      : "border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-200"
                  }`}
                >
                  {gradeStatus.passed ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <XCircle className="h-4 w-4 shrink-0" />}
                  <p>{gradeStatus.feedback}</p>
                </div>
              )}

              {result && (
                <div className="mt-3 space-y-3">
                  {!result.ok ? (
                    <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 font-mono text-xs text-rose-700 dark:text-rose-300">
                      {result.error}
                    </div>
                  ) : (
                    <>
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                          <span className="inline-flex items-center gap-1 font-mono">
                            <Table2 className="h-3.5 w-3.5" />
                            {result.row_count} baris | {result.elapsed_ms} ms ({result.engine})
                          </span>
                        </div>
                        <div className="df-output max-h-80 overflow-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                          <table>
                            <thead>
                              <tr>
                                {result.columns.map((c) => (
                                  <th key={c}>{c}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {result.rows.map((r, ri) => (
                                <tr key={ri}>
                                  {r.map((val, ci) => (
                                    <td key={ci}>{val === null ? "NULL" : String(val)}</td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Visualisasi Grafik Otomatis untuk hasil agregasi numerik */}
                      {autoChart && (
                        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold">
                            <BarChart3 className="h-3.5 w-3.5 text-[var(--accent)]" />
                            <span>
                              Visualisasi Otomatis ({autoChart.valueCol} per {autoChart.labelCol})
                            </span>
                          </div>
                          <div className="space-y-1.5">
                            {autoChart.items.map((item, idx) => {
                              const pct = Math.max(4, Math.round((Math.abs(item.value) / autoChart.maxVal) * 100));
                              return (
                                <div key={`${item.label}-${idx}`} className="grid grid-cols-12 items-center gap-2 text-[11px]">
                                  <span className="col-span-4 truncate font-mono text-[var(--text-secondary)]" title={item.label}>
                                    {item.label}
                                  </span>
                                  <div className="col-span-6 h-2.5 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                                    <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${pct}%` }} />
                                  </div>
                                  <span className="col-span-2 text-right font-mono font-semibold">{item.value}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* AI Guide & Query Writer */}
          <div className="xl:col-span-4">
            <AiAssistantPanel
              title="AI SQL Guide & Migrasi MySQL"
              compact
              activeContext={{
                page: "SQL Studio",
                dataset: `${engine}:${database}`,
                sql_query: sqlCode,
                cell_error: result && !result.ok ? result.error : activeChallenge?.prompt || "",
              }}
              externalPrompt={aiTrigger}
              onInsertCode={(code) => setSqlCode(code)}
              quickPrompts={[
                {
                  label: "Konversi MySQL -> SQLite",
                  prompt: "Ubah query SQL saya di editor dari gaya MySQL/MariaDB menjadi sintaks SQLite yang bersih beserta penjelasan perbedaannya.",
                  mode: "code",
                },
                {
                  label: "Bimbing query ini",
                  prompt: `Bantu saya menyusun logika langkah demi langkah untuk tantangan SQL ini: ${activeChallenge?.prompt || ""}`,
                  mode: "guide",
                },
                {
                  label: "Cek Functional Dependency",
                  prompt: "Jelaskan cara mengecek Functional Dependency (1NF, 2NF, 3NF, BCNF) menggunakan query GROUP BY HAVING di SQLite.",
                  mode: "guide",
                },
              ]}
            />
          </div>
        </div>
      )}
    </div>
  );
}
