/**
 * Cloudflare Worker: ZAA'DS Edge Image Compressor -> Backend Forwarder
 * Alur: Browser Workspace -> Cloudflare Edge (env.IMAGES compress ke WebP) -> FastAPI Backend (2 Node Railway HA)
 */

interface ImageTransformOptions {
  width?: number;
  height?: number;
  fit?: "scale-down" | "contain" | "cover" | "crop" | "pad";
}

interface ImageOutputOptions {
  format: "image/webp" | "image/avif" | "image/jpeg" | "image/png";
  quality?: number;
}

interface ImageTransformationBuilder {
  transform(options: ImageTransformOptions): ImageTransformationBuilder;
  output(options: ImageOutputOptions): Promise<{ response(): Response }>;
}

interface ImagesBinding {
  input(stream: ReadableStream<Uint8Array>): ImageTransformationBuilder;
}

export interface Env {
  IMAGES: ImagesBinding;
  BACKEND_ORIGIN_PRIMARY: string;
  BACKEND_ORIGIN_SECONDARY: string;
  MAX_IMAGE_BYTES: string;
  MAX_DIMENSION: string;
  WEBP_QUALITY: string;
}

const ALLOWED_ORIGINS = new Set([
  "https://zaa-ds.vercel.app",
  "https://gauzads-learning.vercel.app",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
]);

const ALLOWED_ORIGIN_RE = /^https:\/\/(zaa-ds|frontend-[a-z0-9-]+-gauzamf22s-projects)\.vercel\.app$/;
const ALLOWED_MIMES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);

function isAllowedOrigin(origin: string | null): boolean {
  if (!origin) return true;
  return ALLOWED_ORIGINS.has(origin) || ALLOWED_ORIGIN_RE.test(origin);
}

function corsHeaders(origin: string | null): Headers {
  const h = new Headers();
  if (origin && isAllowedOrigin(origin)) {
    h.set("Access-Control-Allow-Origin", origin);
  }
  h.set("Vary", "Origin");
  h.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  h.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  h.set("X-Content-Type-Options", "nosniff");
  return h;
}

function jsonResp(body: Record<string, unknown>, status: number, origin: string | null): Response {
  const headers = corsHeaders(origin);
  headers.set("Content-Type", "application/json; charset=utf-8");
  return new Response(JSON.stringify(body), { status, headers });
}

async function forwardToBackend(
  env: Env,
  compressedBlob: Blob,
  fileName: string,
  relPath: string,
  originalBytes: number,
  authHeader: string | null,
  originHeader: string | null
): Promise<Response> {
  const origins = [env.BACKEND_ORIGIN_PRIMARY, env.BACKEND_ORIGIN_SECONDARY].filter(Boolean);
  let lastError = "Backend tidak dapat dijangkau.";

  for (const base of origins) {
    const form = new FormData();
    form.append("file", compressedBlob, fileName);
    form.append("path", relPath);
    form.append("original_bytes", String(originalBytes));
    form.append("compressed_by", "cloudflare-edge");

    const reqHeaders = new Headers();
    if (authHeader) reqHeaders.set("Authorization", authHeader);
    if (originHeader && isAllowedOrigin(originHeader)) reqHeaders.set("Origin", originHeader);
    reqHeaders.set("X-Compressed-By", "cloudflare-edge");

    try {
      const resp = await fetch(`${base.replace(/\/$/, "")}/api/workspace/image`, {
        method: "POST",
        headers: reqHeaders,
        body: form,
      });
      if (resp.status >= 500) {
        lastError = `Backend HTTP ${resp.status}`;
        continue;
      }
      return resp;
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }
  }

  return new Response(JSON.stringify({ ok: false, detail: lastError }), {
    status: 502,
    headers: { "Content-Type": "application/json" },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");

    if (origin && !isAllowedOrigin(origin)) {
      return jsonResp({ ok: false, detail: "Origin tidak diizinkan oleh kebijakan CORS Cloudflare ZAA'DS." }, 403, null);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    const maxBytes = Number(env.MAX_IMAGE_BYTES || "5242880");
    const maxDim = Number(env.MAX_DIMENSION || "1280");
    const quality = Number(env.WEBP_QUALITY || "78");

    if (url.pathname === "/" || url.pathname === "/health") {
      return jsonResp(
        {
          ok: true,
          service: "zaads-image-compressor",
          edge: "cloudflare-workers-images",
          limits: {
            max_bytes: maxBytes,
            max_mb: Math.round((maxBytes / (1024 * 1024)) * 10) / 10,
            max_dimension: maxDim,
            output_format: "image/webp",
            quality,
          },
        },
        200,
        origin
      );
    }

    if (request.method === "POST" && (url.pathname === "/upload" || url.pathname === "/compress")) {
      const contentLen = Number(request.headers.get("Content-Length") || "0");
      if (contentLen > maxBytes + 65536) {
        return jsonResp(
          { ok: false, detail: `Ukuran gambar melebihi batas maksimal ${Math.round(maxBytes / 1048576)} MB.` },
          413,
          origin
        );
      }

      let formData: FormData;
      try {
        formData = await request.formData();
      } catch {
        return jsonResp({ ok: false, detail: "Format unggahan harus multipart/form-data." }, 400, origin);
      }

      const fileEntry = formData.get("file");
      if (!(fileEntry instanceof File)) {
        return jsonResp({ ok: false, detail: "Field 'file' gambar wajib disertakan." }, 400, origin);
      }

      if (!ALLOWED_MIMES.has(fileEntry.type.toLowerCase())) {
        return jsonResp(
          { ok: false, detail: "Format gambar harus PNG, JPG/JPEG, WebP, atau GIF." },
          415,
          origin
        );
      }

      if (fileEntry.size > maxBytes) {
        return jsonResp(
          { ok: false, detail: `Ukuran gambar ${(fileEntry.size / 1048576).toFixed(2)} MB melebihi batas ${Math.round(maxBytes / 1048576)} MB.` },
          413,
          origin
        );
      }

      const rawPath = String(formData.get("path") || fileEntry.name).trim();
      const baseName = fileEntry.name.replace(/\.[^/.]+$/, "") + ".webp";
      const targetRelPath = rawPath.replace(/\.[^/.]+$/, "") + ".webp";

      // 1. Kompresi di Cloudflare Edge memakai env.IMAGES binding
      let compressedBytes: ArrayBuffer;
      try {
        const transformed = await env.IMAGES.input(fileEntry.stream())
          .transform({
            width: maxDim,
            height: maxDim,
            fit: "scale-down",
          })
          .output({
            format: "image/webp",
            quality,
          });
        const imgResp = transformed.response();
        compressedBytes = await imgResp.arrayBuffer();
      } catch (err) {
        return jsonResp(
          {
            ok: false,
            detail: `Kompresi Cloudflare Edge gagal: ${err instanceof Error ? err.message : String(err)}`,
          },
          500,
          origin
        );
      }

      const compressedBlob = new Blob([compressedBytes], { type: "image/webp" });

      // Mode /compress langsung kembalikan hasil WebP
      if (url.pathname === "/compress") {
        const hdrs = corsHeaders(origin);
        hdrs.set("Content-Type", "image/webp");
        hdrs.set("X-Original-Bytes", String(fileEntry.size));
        hdrs.set("X-Compressed-Bytes", String(compressedBlob.size));
        hdrs.set("X-Compressed-By", "cloudflare-edge");
        return new Response(compressedBytes, { status: 200, headers: hdrs });
      }

      // 2. Teruskan gambar terkompresi ke FastAPI Backend (Railway Node 1 -> Node 2)
      const backendResp = await forwardToBackend(
        env,
        compressedBlob,
        baseName,
        targetRelPath,
        fileEntry.size,
        request.headers.get("Authorization"),
        origin
      );
      const rawBody = await backendResp.text();
      const outHeaders = corsHeaders(origin);
      outHeaders.set("Content-Type", "application/json; charset=utf-8");
      outHeaders.set("X-Compressed-By", "cloudflare-edge");
      return new Response(rawBody, { status: backendResp.status, headers: outHeaders });
    }

    return jsonResp({ ok: false, detail: "Endpoint tidak ditemukan. Gunakan GET /health atau POST /upload." }, 404, origin);
  },
};
