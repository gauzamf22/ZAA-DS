"use client";

/**
 * Fallback SQLite WebAssembly (sql.js) di browser saat dibuka di Vercel tanpa backend lokal.
 * Membuka /ds-runtime/data/processed/belajar.db langsung di memori browser.
 */

export interface SqlResult {
  ok: boolean;
  engine?: string;
  columns: string[];
  rows: Array<Array<string | number | boolean | null>>;
  row_count: number;
  elapsed_ms: number;
  error?: string;
}

interface SqlJsDatabase {
  exec: (sql: string) => Array<{ columns: string[]; values: unknown[][] }>;
  close?: () => void;
}

const dbCache = new Map<string, Promise<SqlJsDatabase>>();
let sandboxDbPromise: Promise<SqlJsDatabase> | null = null;

async function getSqlJsModule() {
  const initSqlJs = (await import("sql.js")).default;
  return initSqlJs({ locateFile: () => "/wasm/sql-wasm.wasm" });
}

const SANDBOX_INIT_SQL = `
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS mahasiswa (
  nim TEXT PRIMARY KEY,
  nama TEXT NOT NULL,
  prodi TEXT NOT NULL,
  angkatan INTEGER CHECK(angkatan >= 2018),
  ipk REAL DEFAULT 3.50
);
CREATE TABLE IF NOT EXISTS mata_kuliah (
  kode_mk TEXT PRIMARY KEY,
  nama_mk TEXT NOT NULL,
  sks INTEGER CHECK(sks BETWEEN 1 AND 6),
  dosen_pengampu TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS krs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nim TEXT NOT NULL REFERENCES mahasiswa(nim) ON DELETE CASCADE,
  kode_mk TEXT NOT NULL REFERENCES mata_kuliah(kode_mk),
  nilai_angka REAL CHECK(nilai_angka BETWEEN 0 AND 100),
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS graph_edges (
  src TEXT NOT NULL,
  dst TEXT NOT NULL,
  bobot REAL DEFAULT 1.0,
  relasi TEXT DEFAULT 'terhubung'
);
INSERT OR IGNORE INTO mahasiswa VALUES
  ('25/001', 'Alya Putri', 'Ilmu Komputer', 2025, 3.88),
  ('25/002', 'Bima Pratama', 'Statistika', 2025, 3.65),
  ('25/003', 'Citra Lestari', 'Ilmu Komputer', 2024, 3.92),
  ('25/004', 'Dimas Aditya', 'Matematika', 2024, 3.45);
INSERT OR IGNORE INTO mata_kuliah VALUES
  ('CS101', 'Basis Data & SQL', 3, 'Dr. Hendra'),
  ('CS202', 'Machine Learning', 3, 'Dr. Sinta'),
  ('CS303', 'Pengolahan Citra Digital', 3, 'Dr. Raka');
INSERT OR IGNORE INTO krs (id, nim, kode_mk, nilai_angka) VALUES
  (1, '25/001', 'CS101', 92),
  (2, '25/001', 'CS202', 88),
  (3, '25/002', 'CS101', 81),
  (4, '25/003', 'CS202', 95),
  (5, '25/003', 'CS303', 91),
  (6, '25/004', 'CS101', 76);
INSERT OR IGNORE INTO graph_edges VALUES
  ('Python Dasar', 'Pandas & SQL', 1, 'prasyarat'),
  ('Pandas & SQL', 'Machine Learning', 1, 'prasyarat'),
  ('Pandas & SQL', 'Big Data DuckDB', 1, 'prasyarat'),
  ('Machine Learning', 'Deep Learning', 2, 'prasyarat'),
  ('Machine Learning', 'Tabular Grandmaster', 1, 'prasyarat'),
  ('Deep Learning', 'Computer Vision', 2, 'prasyarat'),
  ('Deep Learning', 'LLM & RAG', 2, 'prasyarat');
`;

async function getSandboxDb(): Promise<SqlJsDatabase> {
  if (!sandboxDbPromise) {
    sandboxDbPromise = (async () => {
      const SQL = await getSqlJsModule();
      const db = new SQL.Database() as unknown as SqlJsDatabase;
      db.exec(SANDBOX_INIT_SQL);
      return db;
    })();
  }
  return sandboxDbPromise;
}

export async function resetSandboxDb(): Promise<void> {
  if (sandboxDbPromise) {
    try {
      const old = await sandboxDbPromise;
      old.close?.();
    } catch {
      // abaikan
    }
  }
  sandboxDbPromise = null;
  await getSandboxDb();
}

export async function runSandboxSql(sql: string): Promise<SqlResult> {
  const t0 = performance.now();
  try {
    const db = await getSandboxDb();
    const res = db.exec(sql);
    if (!res || res.length === 0) {
      return {
        ok: true,
        engine: "sqlite-sandbox-ddl-dml",
        columns: ["status"],
        rows: [["Perintah DDL/DML berhasil dieksekusi di Sandbox Memori SQLite."]],
        row_count: 1,
        elapsed_ms: Math.round(performance.now() - t0),
      };
    }
    const last = res[res.length - 1];
    const rows = last.values
      .slice(0, 500)
      .map((r) => r.map((v) => (v === undefined ? null : (v as string | number | boolean | null))));
    return {
      ok: true,
      engine: "sqlite-sandbox-ddl-dml",
      columns: last.columns,
      rows,
      row_count: rows.length,
      elapsed_ms: Math.round(performance.now() - t0),
    };
  } catch (err) {
    return {
      ok: false,
      engine: "sqlite-sandbox-ddl-dml",
      columns: [],
      rows: [],
      row_count: 0,
      elapsed_ms: Math.round(performance.now() - t0),
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function getSandboxSchema() {
  const db = await getSandboxDb();
  const tblRes = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name");
  const tables: Array<{ name: string; rows: number; columns: Array<{ name: string; type: string; pk: boolean }> }> = [];
  const names = (tblRes[0]?.values || []).map((r) => String(r[0]));
  for (const name of names) {
    const info = db.exec(`PRAGMA table_info('${name}')`)[0]?.values || [];
    const cnt = db.exec(`SELECT COUNT(*) FROM "${name}"`)[0]?.values?.[0]?.[0] ?? 0;
    tables.push({
      name,
      rows: Number(cnt),
      columns: info.map((c) => ({ name: String(c[1]), type: String(c[2] || "TEXT"), pk: Boolean(c[5]) })),
    });
  }
  return { engine: "sqlite-sandbox-ddl-dml", database: "sandbox_mem", tables };
}

async function getDb(database: string): Promise<SqlJsDatabase> {
  if (!dbCache.has(database)) {
    dbCache.set(
      database,
      (async () => {
        const SQL = await getSqlJsModule();
        const res = await fetch(`/ds-runtime/data/processed/${database}`);
        if (!res.ok) throw new Error(`Database ${database} tidak tersedia di mode browser.`);
        const buf = new Uint8Array(await res.arrayBuffer());
        return new SQL.Database(buf) as unknown as SqlJsDatabase;
      })()
    );
  }
  return dbCache.get(database)!;
}

export async function runBrowserSql(sql: string, database = "belajar.db"): Promise<SqlResult> {
  const t0 = performance.now();
  try {
    const db = await getDb(database);
    const res = db.exec(sql);
    if (!res || res.length === 0) {
      return { ok: true, engine: "sql.js-wasm", columns: [], rows: [], row_count: 0, elapsed_ms: Math.round(performance.now() - t0) };
    }
    const first = res[0];
    const rows = first.values.slice(0, 500).map((r) => r.map((v) => (v === undefined ? null : (v as string | number | boolean | null))));
    return {
      ok: true,
      engine: "sql.js-wasm",
      columns: first.columns,
      rows,
      row_count: rows.length,
      elapsed_ms: Math.round(performance.now() - t0),
    };
  } catch (err) {
    return {
      ok: false,
      engine: "sql.js-wasm",
      columns: [],
      rows: [],
      row_count: 0,
      elapsed_ms: Math.round(performance.now() - t0),
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function getBrowserSchema(database = "belajar.db") {
  const tblRes = await runBrowserSql("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name", database);
  const tables: Array<{ name: string; rows: number; columns: Array<{ name: string; type: string; pk: boolean }> }> = [];
  for (const row of tblRes.rows) {
    const name = String(row[0]);
    const info = await runBrowserSql(`PRAGMA table_info('${name}')`, database);
    const cnt = await runBrowserSql(`SELECT COUNT(*) FROM "${name}"`, database);
    tables.push({
      name,
      rows: Number(cnt.rows[0]?.[0] || 0),
      columns: info.rows.map((c) => ({ name: String(c[1]), type: String(c[2]), pk: Boolean(c[5]) })),
    });
  }
  return { engine: "sql.js-wasm", database, tables };
}
