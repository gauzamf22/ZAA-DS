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
}

const dbCache = new Map<string, Promise<SqlJsDatabase>>();

async function getDb(database: string): Promise<SqlJsDatabase> {
  if (!dbCache.has(database)) {
    dbCache.set(
      database,
      (async () => {
        const initSqlJs = (await import("sql.js")).default;
        const SQL = await initSqlJs({
          locateFile: () => "/wasm/sql-wasm.wasm",
        });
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
