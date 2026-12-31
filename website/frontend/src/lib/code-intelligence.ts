"use client";

import type { Completion, CompletionContext, CompletionResult } from "@codemirror/autocomplete";
import type { Diagnostic } from "@codemirror/lint";

export interface LiveDiagnosticItem {
  line: number;
  severity: "error" | "warning";
  message: string;
}

const PYTHON_COMPLETIONS: Completion[] = [
  { label: "import numpy as np", type: "keyword", detail: "Numerik & array", boost: 95 },
  { label: "import pandas as pd", type: "keyword", detail: "Tabel DataFrame", boost: 96 },
  { label: "import matplotlib.pyplot as plt", type: "keyword", detail: "Grafik & plot", boost: 94 },
  { label: "import seaborn as sns", type: "keyword", detail: "Visualisasi statistik", boost: 88 },
  { label: "import cv2", type: "keyword", detail: "OpenCV PCD & CV", boost: 90 },
  { label: "from PIL import Image", type: "keyword", detail: "Muat & olah gambar", boost: 90 },
  { label: "import requests", type: "keyword", detail: "HTTP scraping", boost: 89 },
  { label: "from bs4 import BeautifulSoup", type: "keyword", detail: "Parser HTML", boost: 89 },
  { label: "import duckdb", type: "keyword", detail: "SQL OLAP Parquet", boost: 85 },
  { label: "import polars as pl", type: "keyword", detail: "Big Data cepat", boost: 85 },
  { label: "from pathlib import Path", type: "keyword", detail: "Path file aman", boost: 88 },
  { label: "from sklearn.model_selection import StratifiedKFold, train_test_split", type: "keyword", detail: "Split CV", boost: 86 },
  { label: "from sklearn.metrics import roc_auc_score, f1_score, classification_report", type: "keyword", detail: "Metrik evaluasi", boost: 85 },
  { label: "from lightgbm import LGBMClassifier, LGBMRegressor", type: "keyword", detail: "Gradient Boosting", boost: 86 },
  { label: "from xgboost import XGBClassifier, XGBRegressor", type: "keyword", detail: "XGBoost", boost: 84 },
  { label: "pd.read_csv('data/raw/titanic.csv')", type: "function", detail: "Baca CSV ke DataFrame", boost: 92 },
  { label: "pd.DataFrame()", type: "class", detail: "Buat DataFrame baru", boost: 82 },
  { label: "df.head(10)", type: "method", detail: "10 baris teratas", boost: 90 },
  { label: "df.info()", type: "method", detail: "Ringkasan tipe & null", boost: 86 },
  { label: "df.describe()", type: "method", detail: "Statistik deskriptif", boost: 85 },
  { label: "df.isna().sum()", type: "method", detail: "Hitung missing value", boost: 87 },
  { label: "df.groupby('kolom')['target'].agg(['count', 'mean'])", type: "method", detail: "Agregasi kelompok", boost: 84 },
  { label: "plt.subplots(1, 2, figsize=(10, 4))", type: "function", detail: "Kanvas 2 grafik", boost: 84 },
  { label: "plt.tight_layout(); plt.show()", type: "function", detail: "Tampilkan plot", boost: 88 },
  { label: "cv2.imread(path, cv2.IMREAD_GRAYSCALE)", type: "function", detail: "Baca citra grayscale", boost: 83 },
  { label: "cv2.Canny(gray, 50, 150)", type: "function", detail: "Deteksi tepi Canny", boost: 82 },
  { label: "cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))", type: "function", detail: "Kontras CLAHE", boost: 80 },
  { label: "def nama_fungsi(x):", type: "keyword", detail: "Definisi fungsi", boost: 80 },
  { label: "for item in daftar:", type: "keyword", detail: "Perulangan for", boost: 80 },
  { label: "if kondisi:", type: "keyword", detail: "Percabangan if", boost: 80 },
  { label: "print()", type: "function", detail: "Cetak output", boost: 91 },
];

const SQL_COMPLETIONS: Completion[] = [
  { label: "SELECT * FROM ", type: "keyword", detail: "Ambil semua kolom", boost: 98 },
  { label: "SELECT kolom, COUNT(*) AS total FROM ", type: "keyword", detail: "Agregasi hitung baris", boost: 94 },
  { label: "WHERE ", type: "keyword", detail: "Filter baris", boost: 95 },
  { label: "GROUP BY ", type: "keyword", detail: "Kelompokkan agregasi", boost: 94 },
  { label: "HAVING COUNT(*) > 1", type: "keyword", detail: "Filter hasil agregasi", boost: 90 },
  { label: "ORDER BY ", type: "keyword", detail: "Urutkan ASC / DESC", boost: 93 },
  { label: "LIMIT 20;", type: "keyword", detail: "Batasi baris tampil", boost: 92 },
  { label: "INNER JOIN ", type: "keyword", detail: "Gabung irisan tabel", boost: 90 },
  { label: "LEFT JOIN ", type: "keyword", detail: "Gabung simpan kiri", boost: 91 },
  { label: "WITH cte AS (\n  SELECT *\n  FROM tabel\n)\nSELECT * FROM cte;", type: "keyword", detail: "Common Table Expression", boost: 88 },
  { label: "WITH RECURSIVE graph_walk AS (\n  SELECT id, parent_id, 0 AS depth FROM nodes WHERE parent_id IS NULL\n  UNION ALL\n  SELECT n.id, n.parent_id, g.depth + 1 FROM nodes n JOIN graph_walk g ON n.parent_id = g.id\n)\nSELECT * FROM graph_walk;", type: "keyword", detail: "Traversal Graph / Pohon", boost: 87 },
  { label: "CREATE TABLE IF NOT EXISTS ", type: "keyword", detail: "DDL buat tabel baru", boost: 91 },
  { label: "INTEGER PRIMARY KEY AUTOINCREMENT", type: "type", detail: "Pengganti MySQL AUTO_INCREMENT", boost: 89 },
  { label: "ALTER TABLE ", type: "keyword", detail: "DDL ubah struktur tabel", boost: 86 },
  { label: "DROP TABLE IF EXISTS ", type: "keyword", detail: "DDL hapus tabel", boost: 84 },
  { label: "CREATE INDEX IF NOT EXISTS ", type: "keyword", detail: "DDL percepat pencarian", boost: 84 },
  { label: "INSERT INTO ", type: "keyword", detail: "DML tambah baris", boost: 90 },
  { label: "UPDATE tabel SET kolom = nilai WHERE id = 1;", type: "keyword", detail: "DML ubah baris aman", boost: 88 },
  { label: "DELETE FROM tabel WHERE id = 1;", type: "keyword", detail: "DML hapus baris aman", boost: 87 },
  { label: "ON CONFLICT(id) DO UPDATE SET ", type: "keyword", detail: "UPSERT SQLite (pengganti ON DUPLICATE KEY)", boost: 84 },
  { label: "ROW_NUMBER() OVER (PARTITION BY kolom ORDER BY nilai DESC)", type: "function", detail: "Window ranking", boost: 87 },
  { label: "SUM(nilai) OVER (ORDER BY tanggal)", type: "function", detail: "Running total", boost: 85 },
  { label: "LAG(nilai, 1) OVER (ORDER BY tanggal)", type: "function", detail: "Nilai baris sebelumnya", boost: 84 },
  { label: "strftime('%Y-%m', tanggal)", type: "function", detail: "Pengganti MySQL DATE_FORMAT", boost: 88 },
  { label: "CURRENT_TIMESTAMP", type: "constant", detail: "Pengganti MySQL NOW()", boost: 86 },
  { label: "CASE WHEN kondisi THEN 'Ya' ELSE 'Tidak' END", type: "keyword", detail: "Pengganti MySQL IF()", boost: 88 },
  { label: "COALESCE(kolom, 0)", type: "function", detail: "Ganti NULL dengan nilai", boost: 87 },
  { label: "GROUP_CONCAT(kolom, ', ')", type: "function", detail: "Gabung teks grup", boost: 85 },
  { label: "PRAGMA table_info('nama_tabel');", type: "keyword", detail: "Pengganti MySQL DESCRIBE", boost: 86 },
  { label: "PRAGMA foreign_keys = ON;", type: "keyword", detail: "Aktifkan cek Foreign Key SQLite", boost: 85 },
];

export function createCustomCompletionSource(
  language: "python" | "sql",
  sqlTables?: Array<{ name: string; columns: Array<{ name: string; type?: string }> }>
) {
  return (context: CompletionContext): CompletionResult | null => {
    const word = context.matchBefore(/[\w.$]+/);
    if (!word || (word.from === word.to && !context.explicit)) return null;

    const base = language === "sql" ? [...SQL_COMPLETIONS] : [...PYTHON_COMPLETIONS];
    if (language === "sql" && sqlTables && sqlTables.length > 0) {
      for (const tbl of sqlTables) {
        base.push({ label: tbl.name, type: "class", detail: "Tabel SQL", boost: 97 });
        for (const col of tbl.columns) {
          base.push({
            label: col.name,
            type: "property",
            detail: `${tbl.name}.${col.name}${col.type ? ` (${col.type})` : ""}`,
            boost: 89,
          });
        }
      }
    }

    return {
      from: word.from,
      options: base,
      validFor: /^[\w.$]*$/,
    };
  };
}

/**
 * Prediksi baris kode berikutnya bergaya VS Code Copilot/IntelliSense yang bisa langsung diterima dengan tombol Tab.
 */
export function predictNextLineSuggestion(code: string, language: "python" | "sql"): string {
  const lines = code.split(/\r?\n/);
  const lastRaw = lines[lines.length - 1] ?? "";
  const prevNonEmpty = [...lines]
    .reverse()
    .find((l) => l.trim().length > 0)
    ?.trim() || "";

  if (language === "python") {
    const t = lastRaw.trim();
    if (!t) {
      if (/^import numpy as np\b/.test(prevNonEmpty) && !code.includes("import pandas")) {
        return "import pandas as pd";
      }
      if (/^import pandas as pd\b/.test(prevNonEmpty) && !code.includes("read_csv")) {
        return "df = pd.read_csv('data/raw/titanic.csv')";
      }
      if (/=\s*pd\.read_csv\(/.test(prevNonEmpty) && !code.includes(".head(")) {
        return "print(df.shape); df.head()";
      }
      if (/^import cv2\b/.test(prevNonEmpty) && !code.includes("matplotlib")) {
        return "import matplotlib.pyplot as plt";
      }
      if (/^from bs4 import BeautifulSoup/.test(prevNonEmpty) && !code.includes("import requests")) {
        return "import requests";
      }
      if (/plt\.(imshow|plot|bar|hist|scatter)\(/.test(prevNonEmpty) && !code.includes("plt.show")) {
        return "plt.tight_layout(); plt.show()";
      }
      if (/:\s*$/.test(prevNonEmpty)) {
        return "    pass";
      }
      return "";
    }
    if (/^imp(o(r(t)?)?)?$/.test(t)) return "import pandas as pd";
    if (/^import p(a(n(d(a(s)?)?)?)?)?$/.test(t)) return "import pandas as pd";
    if (/^import n(u(m(p(y)?)?)?)?$/.test(t)) return "import numpy as np";
    if (/^import m(a(t(p(l(o(t(l(i(b)?)?)?)?)?)?)?)?)?$/.test(t)) return "import matplotlib.pyplot as plt";
    if (/^df\.g(r(o(u(p)?)?)?)?$/.test(t)) return "df.groupby('kolom').agg(['count', 'mean'])";
    if (/^plt\.s(u(b(p(l(o(t(s)?)?)?)?)?)?)?$/.test(t)) return "fig, ax = plt.subplots(1, 2, figsize=(10, 4))";
    return "";
  }

  // SQL suggestion
  const t = lastRaw.trim();
  const upperPrev = prevNonEmpty.toUpperCase();
  if (!t) {
    if (upperPrev.startsWith("SELECT ") && !upperPrev.includes("FROM ")) {
      return "FROM orders";
    }
    if (upperPrev.startsWith("FROM ") && !code.toUpperCase().includes("WHERE")) {
      return "WHERE status != 'cancelled'";
    }
    if (upperPrev.startsWith("GROUP BY ") && !code.toUpperCase().includes("ORDER BY")) {
      return "ORDER BY 2 DESC LIMIT 15;";
    }
    if (upperPrev.startsWith("CREATE TABLE ")) {
      return "  id INTEGER PRIMARY KEY AUTOINCREMENT,\n  nama TEXT NOT NULL\n);";
    }
    return "";
  }
  const ut = t.toUpperCase();
  if (ut === "SEL" || ut === "SELE" || ut === "SELEC") return "SELECT * FROM titanic LIMIT 10;";
  if (ut === "CREA" || ut === "CREAT" || ut === "CREATE") {
    return "CREATE TABLE IF NOT EXISTS produk (\n  id INTEGER PRIMARY KEY AUTOINCREMENT,\n  nama TEXT NOT NULL,\n  harga REAL CHECK(harga >= 0)\n);";
  }
  if (ut === "INS" || ut === "INSE" || ut === "INSERT") {
    return "INSERT INTO produk (nama, harga) VALUES ('Laptop', 12500000);";
  }
  if (ut === "WITH" || ut === "WITH R") {
    return "WITH RECURSIVE seq(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM seq WHERE n < 10) SELECT * FROM seq;";
  }
  return "";
}

/**
 * Linter real time ala VS Code:
 * - Merah (error): tanda kurung/kutip belum tutup, missing colon ':', klausa SQL terbalik, dsb.
 * - Kuning (warning): hampir benar / ada yang kurang, typo umum, atau sintaks MySQL yang perlu diubah ke SQLite.
 */
export function lintCodeDiagnostics(
  code: string,
  language: "python" | "sql"
): { cmDiagnostics: Diagnostic[]; summary: LiveDiagnosticItem[] } {
  const cmDiagnostics: Diagnostic[] = [];
  const summary: LiveDiagnosticItem[] = [];
  if (!code.trim()) return { cmDiagnostics, summary };

  const lines = code.split(/\r?\n/);
  const lineStarts: number[] = [];
  let offset = 0;
  for (const ln of lines) {
    lineStarts.push(offset);
    offset += ln.length + 1;
  }

  const pushDiag = (lineIdx: number, severity: "error" | "warning", message: string, colStart = 0, colEnd?: number) => {
    const lnText = lines[lineIdx] || "";
    const from = Math.min(code.length, (lineStarts[lineIdx] ?? 0) + Math.max(0, colStart));
    const to = Math.min(
      code.length,
      colEnd !== undefined ? (lineStarts[lineIdx] ?? 0) + colEnd : (lineStarts[lineIdx] ?? 0) + Math.max(1, lnText.length)
    );
    cmDiagnostics.push({ from, to: Math.max(from, to), severity, message });
    summary.push({ line: lineIdx + 1, severity, message });
  };

  // 1. Cek keseimbangan kurung (), [], {} & tanda kutip (berlaku untuk Python & SQL)
  const stack: Array<{ ch: string; line: number; col: number }> = [];
  const pairs: Record<string, string> = { "(": ")", "[": "]", "{": "}" };
  const closers: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  let inTriple: string | null = null;

  for (let li = 0; li < lines.length; li++) {
    const ln = lines[li];
    let inSingle = false;
    let inDouble = false;

    for (let ci = 0; ci < ln.length; ci++) {
      const ch = ln[ci];
      const next3 = ln.slice(ci, ci + 3);

      if (language === "python" && !inSingle && !inDouble && (next3 === '"""' || next3 === "'''")) {
        if (inTriple === next3) inTriple = null;
        else if (!inTriple) inTriple = next3;
        ci += 2;
        continue;
      }
      if (inTriple) continue;

      if (!inSingle && !inDouble) {
        if (language === "python" && ch === "#") break;
        if (language === "sql" && ch === "-" && ln[ci + 1] === "-") break;
      }

      if (ch === "\\" && (inSingle || inDouble)) {
        ci += 1;
        continue;
      }
      if (ch === "'" && !inDouble) {
        if (language === "sql" && ln[ci + 1] === "'") {
          ci += 1;
          continue;
        }
        inSingle = !inSingle;
        continue;
      }
      if (ch === '"' && !inSingle) {
        inDouble = !inDouble;
        continue;
      }
      if (inSingle || inDouble) continue;

      if (pairs[ch]) {
        stack.push({ ch, line: li, col: ci });
      } else if (closers[ch]) {
        const top = stack[stack.length - 1];
        if (!top || top.ch !== closers[ch]) {
          pushDiag(li, "error", `Kurung tutup '${ch}' tidak memiliki pasangan pembuka yang cocok.`, ci, ci + 1);
        } else {
          stack.pop();
        }
      }
    }

    if (!inTriple && (inSingle || inDouble)) {
      pushDiag(li, "error", `Tanda kutip ${inSingle ? "'" : '"'} belum ditutup di baris ${li + 1}.`);
    }
  }

  for (const unclosed of stack.slice(0, 3)) {
    pushDiag(
      unclosed.line,
      "error",
      `Kurung '${unclosed.ch}' dibuka pada baris ${unclosed.line + 1} tetapi belum ditutup dengan '${pairs[unclosed.ch]}'.`,
      unclosed.col,
      unclosed.col + 1
    );
  }

  // 2. Pemeriksaan khusus Python
  if (language === "python") {
    for (let li = 0; li < lines.length; li++) {
      const ln = lines[li];
      const trimmed = ln.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;

      // Error: blok kontrol Python lupa titik dua ':'
      if (
        /^(def|class|if|elif|else|for|while|try|except|finally|with)\b/.test(trimmed) &&
        !trimmed.endsWith(":") &&
        !trimmed.endsWith("\\") &&
        !trimmed.includes("#") &&
        !/[([{,]$/.test(trimmed)
      ) {
        pushDiag(li, "error", "Pernyataan blok Python membutuhkan tanda titik dua ':' di akhir baris.");
      }

      // Error: memakai '=' tunggal di dalam if/elif/while
      if (/^(if|elif|while)\s+[^=!:]+[^=!<>]=\s*[^=]+:/.test(trimmed) && !trimmed.includes(":=")) {
        pushDiag(li, "error", "Di dalam kondisi if/while gunakan '==' untuk membandingkan, bukan '='.");
      }

      // Error: Python 2 print tanpa tanda kurung
      if (/^print\s+["']/.test(trimmed)) {
        pushDiag(li, "error", "Python 3 mewajibkan tanda kurung pada print(...).");
      }

      // Warning: typo umum
      if (/^(improt|imoprt|pritn|form\s+\w+\s+import)\b/.test(trimmed)) {
        pushDiag(li, "warning", "Kemungkinan salah ketik kata kunci Python (import / from / print).");
      }

      // Warning: bare except
      if (/^except\s*:\s*$/.test(trimmed)) {
        pushDiag(li, "warning", "Hampir rapi: sebaiknya tangkap jenis error spesifik seperti 'except Exception as e:'.");
      }

      // Warning: setelah baris ':' baris berikutnya tidak diindentasi
      if (
        /^(def|class|if|elif|else|for|while|try|except|finally|with)\b.*:\s*$/.test(trimmed) &&
        li + 1 < lines.length
      ) {
        const nextLn = lines[li + 1];
        if (nextLn.trim() && !nextLn.trim().startsWith("#")) {
          const curIndent = ln.length - ln.trimStart().length;
          const nextIndent = nextLn.length - nextLn.trimStart().length;
          if (nextIndent <= curIndent) {
            pushDiag(li + 1, "warning", "Perhatikan indentasi: baris setelah ':' seharusnya menjorok 4 spasi ke kanan.");
          }
        }
      }
    }

    if (/\bplt\.(imshow|plot|bar|hist|scatter)\(/.test(code) && !/\bplt\.show\s*\(/.test(code)) {
      pushDiag(lines.length - 1, "warning", "Hampir lengkap: tambahkan plt.show() agar grafik tampil rapi di output.");
    }
  }

  // 3. Pemeriksaan khusus SQL + Deteksi Migrasi MySQL / MariaDB -> SQLite
  if (language === "sql") {
    const cleanSql = code.replace(/--.*$/gm, " ");
    for (let li = 0; li < lines.length; li++) {
      const ln = lines[li];
      const trimmed = ln.trim();
      if (!trimmed || trimmed.startsWith("--")) continue;

      // Error: koma berlebih tepat sebelum FROM
      if (/,\s+FROM\b/i.test(ln)) {
        pushDiag(li, "error", "Ada tanda koma ',' berlebih tepat sebelum kata kunci FROM.");
      }
      // Error: SELECT , kosong
      if (/\bSELECT\s*,/i.test(ln)) {
        pushDiag(li, "error", "Nama kolom setelah SELECT masih kosong sebelum tanda koma.");
      }
      // Error: salah ketik umum SQL
      if (/^\s*(SELEC|SLECT|FORM|WHER|GROPU\s+BY|ODER\s+BY)\b/i.test(ln)) {
        pushDiag(li, "error", "Salah ketik kata kunci SQL (periksa SELECT / FROM / WHERE / GROUP BY / ORDER BY).");
      }

      // Warning: Migrasi MySQL / MariaDB -> SQLite (kuning!)
      if (/\bAUTO_INCREMENT\b/i.test(ln)) {
        pushDiag(li, "warning", "Sintaks MySQL: di SQLite ganti AUTO_INCREMENT menjadi INTEGER PRIMARY KEY AUTOINCREMENT.");
      }
      if (/^\s*SHOW\s+TABLES\b/i.test(ln)) {
        pushDiag(li, "warning", "Sintaks MySQL: di SQLite gunakan SELECT name FROM sqlite_master WHERE type='table';");
      }
      if (/^\s*(DESCRIBE|DESC)\s+[a-zA-Z_]/i.test(ln)) {
        pushDiag(li, "warning", "Sintaks MySQL: di SQLite gunakan PRAGMA table_info('nama_tabel');");
      }
      if (/\bNOW\s*\(\s*\)/i.test(ln)) {
        pushDiag(li, "warning", "Sintaks MySQL: di SQLite gunakan CURRENT_TIMESTAMP atau datetime('now').");
      }
      if (/\bCURDATE\s*\(\s*\)/i.test(ln)) {
        pushDiag(li, "warning", "Sintaks MySQL: di SQLite gunakan DATE('now').");
      }
      if (/\bDATE_FORMAT\s*\(/i.test(ln)) {
        pushDiag(li, "warning", "Sintaks MySQL: di SQLite gunakan strftime('%Y-%m', kolom_tanggal).");
      }
      if (/\bCONCAT\s*\(/i.test(ln)) {
        pushDiag(li, "warning", "Sintaks MySQL: di SQLite gunakan operator penggabung string || (misal: a || ' ' || b).");
      }
      if (/\bIF\s*\([^)]+,[^)]+,[^)]+\)/i.test(ln)) {
        pushDiag(li, "warning", "Sintaks MySQL IF(kondisi, a, b): di SQLite gunakan CASE WHEN kondisi THEN a ELSE b END.");
      }
      if (/\bLIMIT\s+\d+\s*,\s*\d+/i.test(ln)) {
        pushDiag(li, "warning", "Sintaks MySQL LIMIT offset, count: di SQLite lebih aman menulis LIMIT count OFFSET offset.");
      }
      if (/\bJOIN\b/i.test(ln) && !/\b(ON|USING|CROSS\s+JOIN|NATURAL\s+JOIN)\b/i.test(cleanSql)) {
        pushDiag(li, "warning", "Hampir lengkap: JOIN biasanya membutuhkan klausa ON atau USING agar tidak terjadi Cartesian product.");
      }
    }

    // Error: urutan klausa WHERE setelah GROUP BY atau ORDER BY
    const idxWhere = cleanSql.search(/\bWHERE\b/i);
    const idxGroup = cleanSql.search(/\bGROUP\s+BY\b/i);
    const idxOrder = cleanSql.search(/\bORDER\s+BY\b/i);
    if (idxWhere >= 0 && idxGroup >= 0 && idxWhere > idxGroup && !/\(\s*SELECT\b/i.test(cleanSql)) {
      pushDiag(0, "error", "Urutan klausa SQL keliru: WHERE harus ditulis sebelum GROUP BY (untuk filter hasil agregasi pakai HAVING).");
    } else if (idxWhere >= 0 && idxOrder >= 0 && idxWhere > idxOrder && !/\(\s*SELECT\b/i.test(cleanSql)) {
      pushDiag(0, "error", "Urutan klausa SQL keliru: WHERE harus ditulis sebelum ORDER BY.");
    }

    // Warning: UPDATE / DELETE tanpa WHERE
    if (/\b(UPDATE|DELETE\s+FROM)\b/i.test(cleanSql) && !/\bWHERE\b/i.test(cleanSql)) {
      pushDiag(0, "warning", "Perhatian: UPDATE atau DELETE tanpa klausa WHERE akan memengaruhi seluruh baris tabel!");
    }
  }

  return { cmDiagnostics, summary: summary.slice(0, 8) };
}
