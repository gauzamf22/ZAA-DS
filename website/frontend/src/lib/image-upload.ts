"use client";

import { getAuthToken } from "./auth-client";
import { getBackendUrl, getCloudBackendPool, reportBackendFailure } from "./backend-client";

export const MAX_IMAGE_RAW_BYTES = 5 * 1024 * 1024; // 5 MB maksimal per gambar
export const MAX_IMAGE_DIMENSION = 1280;
export const MAX_IMAGES_PER_WORKSPACE = 30;
export const MAX_GDRIVE_DATASET_MB = 25;
export const IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp"]);

export interface GDriveImportResult {
  ok: boolean;
  kind: "zip" | "file";
  file_name: string;
  saved_dir: string;
  disk_path?: string;
  total_bytes: number;
  total_files: number;
  files: Array<{ name: string; rel_path: string; disk_path: string; size: number }>;
  python_snippet: string;
}

export interface CompressedImageRecord {
  __zaads_image__: true;
  mime: string;
  width: number;
  height: number;
  original_bytes: number;
  compressed_bytes: number;
  saved_pct: number;
  compressed_by: string;
  backend_path?: string;
  data_url: string;
}

export function isImageExt(ext: string): boolean {
  return IMAGE_EXTS.has(ext.toLowerCase());
}

export function parseImageRecord(raw: string): CompressedImageRecord | null {
  if (!raw || !raw.startsWith("{")) return null;
  try {
    const obj = JSON.parse(raw) as Partial<CompressedImageRecord>;
    if (obj && obj.__zaads_image__ === true && typeof obj.data_url === "string") {
      return obj as CompressedImageRecord;
    }
  } catch {
    // bukan JSON image record
  }
  return null;
}

export function getCloudflareWorkerUrl(): string {
  const fromEnv = (process.env.NEXT_PUBLIC_CLOUDFLARE_IMAGE_WORKER_URL || "").trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  if (typeof window !== "undefined") {
    const custom = (window.localStorage.getItem("zaads_cf_image_worker_url") || "").trim();
    if (custom) return custom.replace(/\/$/, "");
  }
  return "";
}

async function compressInBrowserToWebp(
  file: File,
  maxDim = MAX_IMAGE_DIMENSION,
  quality = 0.78
): Promise<{ blob: Blob; width: number; height: number; dataUrl: string }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("Canvas 2D tidak tersedia untuk kompresi gambar.");
  }
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();

  const blob: Blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error("Gagal mengonversi gambar ke WebP."));
      },
      "image/webp",
      quality
    );
  });

  const dataUrl: string = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Gagal membaca hasil kompresi WebP."));
    reader.readAsDataURL(blob);
  });

  return { blob, width: w, height: h, dataUrl };
}

/**
 * Pipeline unggah gambar Workspace:
 * 1. Validasi batas maksimal (5 MB).
 * 2. Prioritas 1: Kirim ke Cloudflare Edge Worker (/upload) -> kompres WebP di Cloudflare -> teruskan ke Backend FastAPI.
 * 3. Prioritas 2 (fallback otomatis jika Cloudflare Worker URL belum dipasang): kompres WebP lokal (maks 1280px) -> kirim ke Backend FastAPI (/api/workspace/image).
 */
export async function uploadAndCompressWorkspaceImage(
  file: File,
  relPath: string
): Promise<{ finalPath: string; record: CompressedImageRecord }> {
  if (file.size > MAX_IMAGE_RAW_BYTES) {
    throw new Error(
      `Ukuran '${file.name}' (${(file.size / 1048576).toFixed(2)} MB) melebihi batas maksimal 5 MB.`
    );
  }

  const token = getAuthToken();
  const webpRelPath = relPath.replace(/\.[^/.]+$/, "") + ".webp";
  const webpFileName = (webpRelPath.split("/").pop() || "gambar.webp");
  const cfWorker = getCloudflareWorkerUrl();

  // Jalur 1: Cloudflare Edge Worker (kompres di Cloudflare -> lanjut otomatis ke Backend FastAPI)
  if (cfWorker) {
    try {
      const form = new FormData();
      form.append("file", file, file.name);
      form.append("path", webpRelPath);

      const headers: Record<string, string> = {};
      if (token) headers.Authorization = `Bearer ${token}`;

      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 18000);
      const res = await fetch(`${cfWorker}/upload`, {
        method: "POST",
        headers,
        body: form,
        signal: ctrl.signal,
      });
      clearTimeout(timer);

      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.ok && data?.data_url) {
        return {
          finalPath: webpRelPath,
          record: {
            __zaads_image__: true,
            mime: data.mime || "image/webp",
            width: Number(data.width) || 0,
            height: Number(data.height) || 0,
            original_bytes: Number(data.original_bytes) || file.size,
            compressed_bytes: Number(data.compressed_bytes) || 0,
            saved_pct: Number(data.saved_pct) || 0,
            compressed_by: data.compressed_by || "cloudflare-edge -> backend",
            backend_path: data.path || webpRelPath,
            data_url: data.data_url,
          },
        };
      }
      if (res.status >= 400 && res.status < 500) {
        throw new Error(typeof data.detail === "string" ? data.detail : `Cloudflare menolak unggahan (${res.status}).`);
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes("melebihi batas")) throw err;
      // lanjut ke fallback kompresi WebP -> backend
    }
  }

  // Jalur 2: Kompresi WebP ringan dulu di browser -> kirim ke Backend FastAPI (/api/workspace/image)
  const localComp = await compressInBrowserToWebp(file, MAX_IMAGE_DIMENSION, 0.78);
  const candidates: string[] = [];
  const primary = getBackendUrl();
  if (primary) candidates.push(primary);
  for (const u of getCloudBackendPool()) {
    if (!candidates.includes(u)) candidates.push(u);
  }

  for (const base of candidates) {
    try {
      const form = new FormData();
      form.append("file", localComp.blob, webpFileName);
      form.append("path", webpRelPath);
      form.append("original_bytes", String(file.size));
      form.append("compressed_by", "browser-canvas");

      const headers: Record<string, string> = {};
      if (token) headers.Authorization = `Bearer ${token}`;

      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 14000);
      const res = await fetch(`${base}/api/workspace/image`, {
        method: "POST",
        headers,
        body: form,
        signal: ctrl.signal,
      });
      clearTimeout(timer);

      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.ok && data?.data_url) {
        return {
          finalPath: webpRelPath,
          record: {
            __zaads_image__: true,
            mime: data.mime || "image/webp",
            width: Number(data.width) || localComp.width,
            height: Number(data.height) || localComp.height,
            original_bytes: Number(data.original_bytes) || file.size,
            compressed_bytes: Number(data.compressed_bytes) || localComp.blob.size,
            saved_pct:
              Number(data.saved_pct) ||
              Math.max(0, Math.round((1 - localComp.blob.size / Math.max(1, file.size)) * 100)),
            compressed_by: data.compressed_by || "webp-compress -> backend",
            backend_path: data.path || webpRelPath,
            data_url: data.data_url,
          },
        };
      }
      if (res.status >= 500 || (res.status === 404 && typeof data.detail !== "string")) {
        reportBackendFailure(base, 25_000);
        continue;
      }
      if (res.status >= 400 && res.status < 500) {
        throw new Error(typeof data.detail === "string" ? data.detail : `Upload gambar gagal (${res.status}).`);
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes("Batas maksimal")) throw err;
      reportBackendFailure(base, 25_000);
    }
  }

  // Fallback offline penuh (WASM / tanpa backend)
  const savedPct = Math.max(0, Math.round((1 - localComp.blob.size / Math.max(1, file.size)) * 100));
  return {
    finalPath: webpRelPath,
    record: {
      __zaads_image__: true,
      mime: "image/webp",
      width: localComp.width,
      height: localComp.height,
      original_bytes: file.size,
      compressed_bytes: localComp.blob.size,
      saved_pct: savedPct,
      compressed_by: "browser-webp (offline fallback)",
      data_url: localComp.dataUrl,
    },
  };
}

export async function importDatasetFromGoogleDrive(
  url: string,
  folder = ""
): Promise<GDriveImportResult> {
  const token = getAuthToken();
  const candidates: string[] = [];
  const primary = getBackendUrl();
  if (primary) candidates.push(primary);
  for (const u of getCloudBackendPool()) {
    if (!candidates.includes(u)) candidates.push(u);
  }

  let lastErr = "Server backend sedang tidak terjangkau.";
  for (const base of candidates) {
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 50000);
      const res = await fetch(`${base}/api/workspace/gdrive-import`, {
        method: "POST",
        headers,
        body: JSON.stringify({ url, folder }),
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.ok) {
        return data as GDriveImportResult;
      }
      if (res.status === 404 && typeof data.detail !== "string") {
        reportBackendFailure(base, 25_000);
        lastErr = "Node backend sedang memulai ulang, mencoba node cadangan...";
        continue;
      }
      if (res.status >= 400 && res.status < 500) {
        throw new Error(typeof data.detail === "string" ? data.detail : `Impor Google Drive gagal (${res.status}).`);
      }
      reportBackendFailure(base, 25_000);
      lastErr = typeof data.detail === "string" ? data.detail : `HTTP ${res.status}`;
    } catch (err) {
      if (
        err instanceof Error &&
        (err.message.includes("publik") ||
          err.message.includes("Maksimal") ||
          err.message.includes("melebihi") ||
          err.message.includes("Format link") ||
          err.message.includes("Gunakan tautan"))
      ) {
        throw err;
      }
      reportBackendFailure(base, 25_000);
      const rawMsg = err instanceof Error ? err.message : String(err);
      lastErr = /failed to fetch|networkerror|abort/i.test(rawMsg)
        ? "Server cloud sedang sibuk atau memulai ulang. Coba lagi 10 detik lagi."
        : rawMsg;
    }
  }
  throw new Error(lastErr);
}
