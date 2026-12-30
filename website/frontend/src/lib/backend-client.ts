"use client";

/**
 * Klien pintar 3 lapis dengan fitur trace latensi untuk koneksi otomatis ke:
 * 1. Backend FastAPI Docker lokal (http://localhost:8000) saat Docker Desktop dinyalakan manual
 * 2. Backend Cloud (Hugging Face Spaces / Render / VPS) dengan bangun otomatis
 * 3. Fallback instan Browser WASM (Pyodide + sql.js) saat offline atau sambil menunggu cloud bangun
 */

export type BackendMode = "fastapi-local" | "fastapi-cloud" | "waking-cloud" | "browser-wasm";
export type BackendPreference = "auto" | "local" | "cloud";

export interface BackendHealth {
  ok: boolean;
  mode: BackendMode;
  backendUrl: string;
  waking?: boolean;
  latencyMs?: number;
  checkedAt?: string;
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

export interface EndpointTraceItem {
  label: string;
  url: string;
  status: "online" | "waking" | "offline" | "unconfigured";
  latencyMs: number;
  detail: string;
}

export interface DualBackendTrace {
  checkedAt: string;
  activeMode: BackendMode;
  activeUrl: string;
  local: EndpointTraceItem;
  cloud: EndpointTraceItem;
}

const STORAGE_LEGACY_KEY = "ds_custom_backend_url";
const STORAGE_LOCAL_KEY = "ds_local_backend_url";
const STORAGE_CLOUD_KEY = "ds_cloud_backend_url";
const STORAGE_PREF_KEY = "ds_backend_preference";

let _activeBackendUrl: string | null = null;
let _lastBackendOnline = false;
let _rrIndex = 0;
const _nodeCooldownUntil = new Map<string, number>();

export function isBackendOnlineCached(): boolean {
  return _lastBackendOnline;
}

export function reportBackendFailure(url: string, cooldownMs = 30_000): void {
  const clean = cleanUrl(url);
  if (!clean) return;
  _nodeCooldownUntil.set(clean, Date.now() + cooldownMs);
  if (_activeBackendUrl === clean) {
    _activeBackendUrl = null;
  }
}

function isNodeCooling(url: string): boolean {
  const until = _nodeCooldownUntil.get(url);
  if (!until) return false;
  if (Date.now() > until) {
    _nodeCooldownUntil.delete(url);
    return false;
  }
  return true;
}

function splitUrlList(raw: string | undefined | null): string[] {
  if (!raw) return [];
  const out: string[] = [];
  for (const part of raw.split(/[\s,;]+/)) {
    const clean = cleanUrl(part);
    if (clean && /^https?:\/\//i.test(clean) && !out.includes(clean)) {
      out.push(clean);
    }
  }
  return out;
}

export function getCloudBackendPool(): string[] {
  const urls: string[] = [];
  const pushAll = (list: string[]) => {
    for (const u of list) {
      if (!isLocalhostUrl(u) && !urls.includes(u)) urls.push(u);
    }
  };
  if (typeof window !== "undefined") {
    pushAll(splitUrlList(window.localStorage.getItem(STORAGE_CLOUD_KEY)));
    pushAll(splitUrlList(window.localStorage.getItem(STORAGE_LEGACY_KEY)));
  }
  pushAll(splitUrlList(process.env.NEXT_PUBLIC_CLOUD_BACKEND_URLS));
  pushAll(splitUrlList(process.env.NEXT_PUBLIC_CLOUD_BACKEND_URL));
  pushAll(splitUrlList(process.env.NEXT_PUBLIC_BACKEND_URL));
  return urls;
}

export function getNextCloudBackendUrl(): string {
  const pool = getCloudBackendPool();
  if (pool.length === 0) return "";
  const healthy = pool.filter((u) => !isNodeCooling(u));
  const candidates = healthy.length > 0 ? healthy : pool;
  const chosen = candidates[_rrIndex % candidates.length];
  _rrIndex = (_rrIndex + 1) % 100000;
  return chosen;
}

function cleanUrl(url: string | undefined | null): string {
  return (url || "").trim().replace(/\/+$/, "");
}

function isLocalhostUrl(url: string): boolean {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(cleanUrl(url));
}

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString("id-ID", { hour12: false });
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
  const pool = getCloudBackendPool();
  return pool[0] || "";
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
  const pref = getBackendPreference();
  const localUrl = getLocalBackendUrl();
  const pool = getCloudBackendPool();
  if (pref === "local") return localUrl;
  // Pada mode cloud dengan banyak replika, lakukan Round Robin antar node sehat
  if ((pref === "cloud" || (_activeBackendUrl && !isLocalhostUrl(_activeBackendUrl))) && pool.length > 1) {
    return getNextCloudBackendUrl();
  }
  if (_activeBackendUrl && !isNodeCooling(_activeBackendUrl)) return _activeBackendUrl;
  if (pref === "cloud" && pool.length > 0) return getNextCloudBackendUrl();
  if (typeof window !== "undefined" && !isLocalhostUrl(window.location.origin) && pool.length > 0) {
    return getNextCloudBackendUrl();
  }
  return localUrl || pool[0] || "http://localhost:8000";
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
  latencyMs: number;
  data?: Record<string, unknown>;
}

async function probeSingleEndpoint(url: string, timeoutMs: number, treatSlowAsWaking: boolean): Promise<SingleProbeResult> {
  const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${url}/api/health`, { signal: controller.signal, cache: "no-store" });
    clearTimeout(timer);
    const latencyMs = Math.max(1, Math.round((typeof performance !== "undefined" ? performance.now() : Date.now()) - t0));
    const contentType = res.headers.get("content-type") || "";
    if (res.ok && contentType.includes("application/json")) {
      const data = (await res.json()) as Record<string, unknown>;
      if (data && data.ok) {
        return { status: "ready", latencyMs, data };
      }
    }
    if (
      treatSlowAsWaking &&
      (res.status === 502 || res.status === 503 || res.status === 504 || contentType.includes("text/html"))
    ) {
      return { status: "waking", latencyMs };
    }
    return { status: "offline", latencyMs };
  } catch (err) {
    clearTimeout(timer);
    const latencyMs = Math.max(1, Math.round((typeof performance !== "undefined" ? performance.now() : Date.now()) - t0));
    if (treatSlowAsWaking && err instanceof DOMException && err.name === "AbortError") {
      return { status: "waking", latencyMs };
    }
    return { status: "offline", latencyMs };
  }
}

export async function probeBackendHealth(timeoutMs = 2000): Promise<BackendHealth> {
  const pref = getBackendPreference();
  const localUrl = getLocalBackendUrl();
  const cloudUrl = getCloudBackendUrl();
  const isWakeableCloud = /hf\.space|huggingface\.co|onrender\.com|up\.railway\.app|koyeb\.app/i.test(cloudUrl);
  const checkedAt = nowTimeLabel();

  // 1. Coba Docker lokal terlebih dahulu bila mode auto atau local
  if (pref === "auto" || pref === "local") {
    const localProbe = await probeSingleEndpoint(localUrl, Math.min(timeoutMs, 1400), false);
    if (localProbe.status === "ready" && localProbe.data) {
      _activeBackendUrl = localUrl;
      _lastBackendOnline = true;
      return {
        ...(localProbe.data as Partial<BackendHealth>),
        ok: true,
        mode: "fastapi-local",
        backendUrl: localUrl,
        latencyMs: localProbe.latencyMs,
        checkedAt,
      };
    }
  }

  // 2. Jika Docker lokal tidak menyala, otomatis pakai Backend Cloud dengan Round Robin & Failover antar replika
  const cloudPool = getCloudBackendPool();
  if ((pref === "auto" || pref === "cloud") && cloudPool.length > 0) {
    // Susun urutan dimulai dari indeks Round Robin agar beban terbagi rata lintas replika
    const startIdx = _rrIndex % cloudPool.length;
    _rrIndex = (_rrIndex + 1) % 100000;
    const rotated = [...cloudPool.slice(startIdx), ...cloudPool.slice(0, startIdx)];
    let wakingCandidate: { url: string; latencyMs: number } | null = null;

    for (const candidateUrl of rotated) {
      const wakeable = /hf\.space|huggingface\.co|onrender\.com|up\.railway\.app|koyeb\.app/i.test(candidateUrl);
      const cloudProbe = await probeSingleEndpoint(candidateUrl, Math.max(timeoutMs, 5000), wakeable);
      if (cloudProbe.status === "ready" && cloudProbe.data) {
        _nodeCooldownUntil.delete(candidateUrl);
        _activeBackendUrl = candidateUrl;
        _lastBackendOnline = true;
        return {
          ...(cloudProbe.data as Partial<BackendHealth>),
          ok: true,
          mode: "fastapi-cloud",
          backendUrl: candidateUrl,
          latencyMs: cloudProbe.latencyMs,
          checkedAt,
        };
      }
      if (cloudProbe.status === "waking" && !wakingCandidate) {
        wakingCandidate = { url: candidateUrl, latencyMs: cloudProbe.latencyMs };
      } else {
        reportBackendFailure(candidateUrl, 30_000);
      }
    }

    if (wakingCandidate) {
      _activeBackendUrl = wakingCandidate.url;
      return {
        ok: false,
        waking: true,
        mode: "waking-cloud",
        backendUrl: wakingCandidate.url,
        latencyMs: wakingCandidate.latencyMs,
        checkedAt,
        gpu: { available: false, name: "Membangunkan Cloud", vram_used_mb: 0, vram_total_mb: 0, utilization_pct: 0 },
      };
    }
  }

  // 3. Fallback instan ke Browser WASM (Pyodide + sql.js)
  _lastBackendOnline = false;
  return {
    ok: false,
    mode: "browser-wasm",
    backendUrl: cloudUrl || localUrl,
    checkedAt,
    gpu: { available: false, name: "Browser WASM", vram_used_mb: 0, vram_total_mb: 0, utilization_pct: 0 },
  };
}

export async function traceAllBackends(): Promise<DualBackendTrace> {
  const localUrl = getLocalBackendUrl();
  const cloudPool = getCloudBackendPool();
  const checkedAt = nowTimeLabel();

  const [localRes, ...cloudResults] = await Promise.all([
    probeSingleEndpoint(localUrl, 1600, false),
    ...cloudPool.map((u) =>
      probeSingleEndpoint(
        u,
        6500,
        /hf\.space|huggingface\.co|onrender\.com|up\.railway\.app|koyeb\.app/i.test(u)
      ).then((res) => ({ url: u, res }))
    ),
  ]);

  const localGpu = (localRes.data?.gpu as BackendHealth["gpu"]) || undefined;
  const localItem: EndpointTraceItem = {
    label: "Docker Lokal",
    url: localUrl,
    status: localRes.status === "ready" ? "online" : "offline",
    latencyMs: localRes.latencyMs,
    detail:
      localRes.status === "ready"
        ? localGpu?.available
          ? `${localGpu.name} (${localGpu.vram_used_mb}/${localGpu.vram_total_mb} MB) | ${localRes.data?.knowledge_chunks ?? 0} chunk RAG`
          : `Python ${localRes.data?.python ?? "3.13"} | ${localRes.data?.knowledge_chunks ?? 0} chunk RAG`
        : "Docker Desktop mati atau kontainer belum menyala",
  };

  let cloudItem: EndpointTraceItem;
  const primaryCloudUrl = cloudPool[0] || "";
  const readyNodes = cloudResults.filter((c) => c.res.status === "ready");
  const wakingNodes = cloudResults.filter((c) => c.res.status === "waking");
  const bestReady = readyNodes.sort((a, b) => a.res.latencyMs - b.res.latencyMs)[0];

  const cloudLabel =
    cloudPool.length > 1
      ? `Klaster Cloud (${readyNodes.length}/${cloudPool.length} Node Online)`
      : /railway\.app/i.test(primaryCloudUrl)
      ? "Cloud Backend (Railway)"
      : /onrender\.com/i.test(primaryCloudUrl)
      ? "Cloud Backend (Render.com)"
      : /hf\.space/i.test(primaryCloudUrl)
      ? "Cloud Backend (HF Spaces)"
      : "Cloud Backend (Railway / Render)";

  if (cloudPool.length === 0) {
    cloudItem = {
      label: cloudLabel,
      url: "Belum diset",
      status: "unconfigured",
      latencyMs: 0,
      detail: "Isi URL Cloud Backend untuk mengaktifkan mode cloud otomatis",
    };
  } else if (bestReady) {
    _nodeCooldownUntil.delete(bestReady.url);
    _lastBackendOnline = true;
    const nodeSummary = cloudResults
      .map((c, i) => `Node ${i + 1}: ${c.res.status === "ready" ? `${c.res.latencyMs}ms` : c.res.status}`)
      .join(" · ");
    cloudItem = {
      label: cloudLabel,
      url: bestReady.url,
      status: "online",
      latencyMs: bestReady.res.latencyMs,
      detail: `${nodeSummary} | Python ${bestReady.res.data?.python ?? "3.13"} | ${bestReady.res.data?.knowledge_chunks ?? 0} chunk RAG`,
    };
  } else if (wakingNodes.length > 0) {
    cloudItem = {
      label: cloudLabel,
      url: wakingNodes[0].url,
      status: "waking",
      latencyMs: wakingNodes[0].res.latencyMs,
      detail: "Server cloud sedang menyelesaikan deploy atau bangun otomatis (tunggu beberapa detik)",
    };
  } else {
    cloudItem = {
      label: cloudLabel,
      url: primaryCloudUrl,
      status: "offline",
      latencyMs: cloudResults[0]?.res.latencyMs ?? 0,
      detail: "Seluruh node cloud sedang memuat ulang; cadangan Browser WASM tetap aktif penuh",
    };
  }

  const pref = getBackendPreference();
  let activeMode: BackendMode = "browser-wasm";
  let activeUrl = bestReady?.url || primaryCloudUrl || localUrl;
  if ((pref === "auto" || pref === "local") && localItem.status === "online") {
    activeMode = "fastapi-local";
    activeUrl = localUrl;
    _activeBackendUrl = localUrl;
    _lastBackendOnline = true;
  } else if ((pref === "auto" || pref === "cloud") && cloudItem.status === "online") {
    activeMode = "fastapi-cloud";
    activeUrl = bestReady?.url || primaryCloudUrl;
    _activeBackendUrl = activeUrl;
    _lastBackendOnline = true;
  } else if ((pref === "auto" || pref === "cloud") && cloudItem.status === "waking") {
    activeMode = "waking-cloud";
    activeUrl = wakingNodes[0]?.url || primaryCloudUrl;
    _activeBackendUrl = activeUrl;
  }

  return { checkedAt, activeMode, activeUrl, local: localItem, cloud: cloudItem };
}
