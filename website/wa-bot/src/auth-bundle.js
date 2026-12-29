import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_AUTH_DIR = path.resolve(__dirname, "..", "auth_info");

/**
 * Pulihkan sesi login WhatsApp (auth_info) dari env WA_AUTH_BUNDLE (gzip + base64)
 * agar deployment di Railway langsung tersambung tanpa perlu scan QR ulang.
 */
export function restoreAuthBundleIfPresent(authDir = DEFAULT_AUTH_DIR) {
  const b64 = (process.env.WA_AUTH_BUNDLE || "").trim();
  if (!b64) return false;
  const credsPath = path.join(authDir, "creds.json");
  if (fs.existsSync(credsPath)) return false;

  try {
    const raw = zlib.gunzipSync(Buffer.from(b64, "base64")).toString("utf8");
    const files = JSON.parse(raw);
    fs.mkdirSync(authDir, { recursive: true });
    let count = 0;
    for (const [name, content] of Object.entries(files)) {
      if (name.includes("..") || name.includes("/") || name.includes("\\")) continue;
      fs.writeFileSync(path.join(authDir, name), String(content), "utf8");
      count += 1;
    }
    console.log(`[WA BOT] Berhasil memulihkan ${count} berkas sesi WhatsApp dari WA_AUTH_BUNDLE.`);
    return count > 0;
  } catch (err) {
    console.error("[WA BOT] Gagal membaca WA_AUTH_BUNDLE:", err?.message || err);
    return false;
  }
}

/**
 * Kemas berkas creds.json (dan kunci penting) di auth_info menjadi string base64 ringkas
 * untuk ditempel ke Railway Environment Variable WA_AUTH_BUNDLE.
 */
export function exportAuthBundle(authDir = DEFAULT_AUTH_DIR) {
  if (!fs.existsSync(path.join(authDir, "creds.json"))) {
    throw new Error("Sesi auth_info/creds.json belum ada. Jalankan pnpm start dan scan QR terlebih dahulu.");
  }
  const files = {};
  for (const name of fs.readdirSync(authDir)) {
    const fp = path.join(authDir, name);
    if (!fs.statSync(fp).isFile()) continue;
    // Utamakan creds.json & app-state/session agar ukuran env variable tetap kecil di Railway (< 32 KB)
    if (name === "creds.json" || name.startsWith("app-state-sync-key")) {
      files[name] = fs.readFileSync(fp, "utf8");
    }
  }
  const payload = JSON.stringify(files);
  return zlib.gzipSync(Buffer.from(payload, "utf8")).toString("base64");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const b64 = exportAuthBundle();
    console.log("=== SALIN NILAI INI KE RAILWAY VARIABLE: WA_AUTH_BUNDLE ===\n");
    console.log(b64);
    console.log(`\n(Ukuran: ${b64.length} karakter. Jangan bagikan nilai ini ke siapa pun!)`);
  } catch (err) {
    console.error("[ERROR]", err?.message || err);
    process.exit(1);
  }
}
