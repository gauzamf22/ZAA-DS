"use client";

/**
 * Klien pintar 3 lapis untuk koneksi otomatis ke:
 * 1. Backend FastAPI Docker lokal (http://localhost:8000) saat Docker Desktop dinyalakan manual
 * 2. Backend Cloud Hugging Face Spaces (https://...hf.space) dengan bangun otomatis (auto wake)
 * 3. Fallback instan Browser WASM (Pyodide + sql.js) saat offline atau sambil menunggu cloud bangun
 */

export type BackendMode = "fastapi-local" | "fastapi-cloud" | "waking-cloud" | "browser-wasm";
export type BackendPreference = "auto" | "local" | "cloud";

export interface BackendHealth {
  ok: boolean;
  mode: BackendMode;
  backendUrl: string;
  waking?: boolean;
  python?: string;
  ram_total_gb?: number;
  cpu_count?: number;
  gpu?: {
    available: boolean;
    name: string;
    vram_used_mb: number;
    vram_total_mb: number;
    utilization_pct: number;
    torch_cuda?: boolean;
  };
  kernel?: {
    active_sessions: number;
    warm_kernels_ready: number;
  };
  knowledge_chunks?: number;
}

const STORAGE_LEGACY_KEY = "ds_custom_backend_url";
const STORAGE_LOCAL_KEY = "ds_local_backend_url";
const STORAGE_CLOUD_KEY = "ds_cloud_backend_url";
const STORAGE_PREF_KEY = "ds_backend_preference";

let _activeBackendUrl: string | null = null;

function cleanUrl(url: string | undefined | null): string {
  return (url || "").trim().replace(/\/+$/, "");
}

function isLocalhostUrl(url: string): boolean {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(cleanUrl(url));
}

export function getLocalBackendUrl(): string {
  if (typeof window !== "undefined") {
    const saved = cleanUrl(window.localStorage.getItem(STORAGE_LOCAL_KEY));
    if (saved) return saved;
    const legacy = cleanUrl(window.localStorage.getItem(STORAGE_LEGACY_KEY));
    if (legacy && isLocalhostUrl(legacy)) return legacy;
  }
  const envUrl = cleanUrl(process.env.NEXT_PUBLIC_BACKEND_URL);
  if (envUrl && isLocalhostUrl(envUrl)) return envUrl;
  return "http://localhost:8000";
}

export function getCloudBackendUrl(): string {
  if (typeof window !== "undefined") {
    const saved = cleanUrl(window.localStorage.getItem(STORAGE_CLOUD_KEY));
    if (saved) return saved;
    const legacy = cleanUrl(window.localStorage.getItem(STORAGE_LEGACY_KEY));
    if (legacy && !isLocalhostUrl(legacy)) return legacy;
  }
  const cloudEnv = cleanUrl(process.env.NEXT_PUBLIC_CLOUD_BACKEND_URL);
  if (cloudEnv) return cloudEnv;
  const fallbackEnv = cleanUrl(process.env.NEXT_PUBLIC_BACKEND_URL);
  if (fallbackEnv && !isLocalhostUrl(fallbackEnv)) return fallbackEnv;
  return "";
}

export function getBackendPreference(): BackendPreference {
  if (typeof window !== "undefined") {
    const saved = window.localStorage.getItem(STORAGE_PREF_KEY);
    if (saved === "auto" || saved === "local" || saved === "cloud") return saved;
  }
  return "auto";
}

export function setBackendPreference(pref: BackendPreference): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_PREF_KEY, pref);
  _activeBackendUrl = null;
}

export function setLocalBackendUrl(url: string): void {
  if (typeof window === "undefined") return;
  const clean = cleanUrl(url);
  if (!clean) window.localStorage.removeItem(STORAGE_LOCAL_KEY);
  else window.localStorage.setItem(STORAGE_LOCAL_KEY, clean);
  _activeBackendUrl = null;
}

export function setCloudBackendUrl(url: string): void {
  if (typeof window === "undefined") return;
  const clean = cleanUrl(url);
  if (!clean) window.localStorage.removeItem(STORAGE_CLOUD_KEY);
  else window.localStorage.setItem(STORAGE_CLOUD_KEY, clean);
  _activeBackendUrl = null;
}

export function setCustomBackendUrl(url: string): void {
  const clean = cleanUrl(url);
  if (!clean) {
    if (typeof window !== "undefined") window.localStorage.removeItem(STORAGE_LEGACY_KEY);
    _activeBackendUrl = null;
    return;
  }
  if (isLocalhostUrl(clean)) setLocalBackendUrl(clean);
  else setCloudBackendUrl(clean);
}

export function getBackendUrl(): string {
  if (_activeBackendUrl) return _activeBackendUrl;
  const pref = getBackendPreference();
  const localUrl = getLocalBackendUrl();
  const cloudUrl = getCloudBackendUrl();
  if (pref === "cloud" && cloudUrl) return cloudUrl;
  if (pref === "local") return localUrl;
  if (typeof window !== "undefined" && !isLocalhostUrl(window.location.origin) && cloudUrl) {
    return cloudUrl;
  }
  return localUrl || cloudUrl || "http://localhost:8000";
}

export function getWsUrl(path: string): string {
  const base = getBackendUrl();
  const wsBase = base.startsWith("https://")
    ? base.replace("https://", "wss://")
    : base.replace("http://", "ws://");
  return `${wsBase}${path}`;
}

interface SingleProbeResult {
  status: "ready" | "waking" | "offline";
  data?: Record<string, unknown>;
}

async function probeSingleEndpoint(url: string, timeoutMs: number, treatSlowAsWaking: boolean): Promise<SingleProbeResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${url}/api/health`, { signal: controller.signal, cache: "no-store" });
    clearTimeout(timer);
    const contentType = res.headers.get("content-type") || "";
    if (res.ok && contentType.includes("application/json")) {
      const data = (await res.json()) as Record<string, unknown>;
      if (data && data.ok) {
        return { status: "ready", data };
      }
    }
    if (
      treatSlowAsWaking &&
      (res.status === 502 || res.status === 503 || res.status === 504 || contentType.includes("text/html"))
    ) {
      return { status: "waking" };
    }
    return { status: "offline" };
  } catch (err) {
    clearTimeout(timer);
    if (treatSlowAsWaking && err instanceof DOMException && err.name === "AbortError") {
      return { status: "waking" };
    }
    return { status: "offline" };
  }
}

export async function probeBackendHealth(timeoutMs = 2000): Promise<BackendHealth> {
  const pref = getBackendPreference();
  const localUrl = getLocalBackendUrl();
  const cloudUrl = getCloudBackendUrl();
  const isHfCloud = /hf\.space|huggingface\.co/i.test(cloudUrl);

  // 1. Coba Docker lokal terlebih dahulu bila mode auto atau local
  if (pref === "auto" || pref === "local") {
    const localProbe = await probeSingleEndpoint(localUrl, Math.min(timeoutMs, 1400), false);
    if (localProbe.status === "ready" && localProbe.data) {
      _activeBackendUrl = localUrl;
      return {
        ...(localProbe.data as Partial<BackendHealth>),
        ok: true,
        mode: "fastapi-local",
        backendUrl: localUrl,
      };
    }
  }

  // 2. Jika Docker lokal tidak menyala, otomatis pakai Backend Cloud Hugging Face Spaces
  if ((pref === "auto" || pref === "cloud") && cloudUrl) {
    const cloudProbe = await probeSingleEndpoint(cloudUrl, Math.max(timeoutMs, 5500), isHfCloud);
    if (cloudProbe.status === "ready" && cloudProbe.data) {
      _activeBackendUrl = cloudUrl;
      return {
        ...(cloudProbe.data as Partial<BackendHealth>),
        ok: true,
        mode: "fastapi-cloud",
        backendUrl: cloudUrl,
      };
    }
    if (cloudProbe.status === "waking") {
      _activeBackendUrl = cloudUrl;
      return {
        ok: false,
        waking: true,
        mode: "waking-cloud",
        backendUrl: cloudUrl,
        gpu: { available: false, name: "Membangunkan HF Spaces", vram_used_mb: 0, vram_total_mb: 0, utilization_pct: 0 },
      };
    }
  }

  // 3. Fallback instan ke Browser WASM (Pyodide + sql.js)
  return {
    ok: false,
    mode: "browser-wasm",
    backendUrl: cloudUrl || localUrl,
    gpu: { available: false, name: "Browser WASM", vram_used_mb: 0, vram_total_mb: 0, utilization_pct: 0 },
  };
}
