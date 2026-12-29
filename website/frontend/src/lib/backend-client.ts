"use client";

/**
 * Klien pintar untuk koneksi langsung tanpa jeda ke Backend FastAPI lokal (http://localhost:8000)
 * dengan deteksi otomatis fallback Browser WASM saat dibuka dari Vercel tanpa Docker lokal.
 */

export interface BackendHealth {
  ok: boolean;
  mode: "fastapi-local" | "browser-wasm";
  backendUrl: string;
  python?: string;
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

const STORAGE_URL_KEY = "ds_custom_backend_url";

export function getBackendUrl(): string {
  if (typeof window !== "undefined") {
    const saved = window.localStorage.getItem(STORAGE_URL_KEY);
    if (saved) return saved.replace(/\/$/, "");
  }
  return (process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000").replace(/\/$/, "");
}

export function setCustomBackendUrl(url: string): void {
  if (typeof window === "undefined") return;
  const clean = url.trim().replace(/\/$/, "");
  if (!clean) window.localStorage.removeItem(STORAGE_URL_KEY);
  else window.localStorage.setItem(STORAGE_URL_KEY, clean);
}

export function getWsUrl(path: string): string {
  const base = getBackendUrl();
  const wsBase = base.startsWith("https://")
    ? base.replace("https://", "wss://")
    : base.replace("http://", "ws://");
  return `${wsBase}${path}`;
}

export async function probeBackendHealth(timeoutMs = 2000): Promise<BackendHealth> {
  const url = getBackendUrl();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${url}/api/health`, { signal: controller.signal, cache: "no-store" });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      return { ...data, ok: true, mode: "fastapi-local", backendUrl: url };
    }
  } catch {
    clearTimeout(timer);
  }
  return {
    ok: false,
    mode: "browser-wasm",
    backendUrl: url,
    gpu: { available: false, name: "Browser WASM", vram_used_mb: 0, vram_total_mb: 0, utilization_pct: 0 },
  };
}
