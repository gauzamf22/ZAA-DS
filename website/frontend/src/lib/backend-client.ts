"use client";

/**
 * Klien pintar 3 lapis dengan fitur trace latensi untuk koneksi otomatis:
 * 1. Prioritas 1: Klaster Backend Cloud Railway (Node 1 & Node 2, probe paralel + failover otomatis)
 * 2. Prioritas 2: Backend FastAPI Docker Lokal (http://localhost:8000) bila seluruh node Cloud sedang off
 * 3. Prioritas 3: Browser WASM (Pyodide + sql.js) yang selalu standby ON di browser sebagai cadangan instan bila Railway dan Docker off semua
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
  status: "online" | "waking" | "offline" | "unconfigured" | "standby";
  latencyMs: number;
  detail: string;
}

export interface DualBackendTrace {
  checkedAt: string;
  activeMode: BackendMode;
  activeUrl: string;
  cloud: EndpointTraceItem;
  local: EndpointTraceItem;
  wasm: EndpointTraceItem;
}

const STORAGE_LEGACY_KEY = "ds_custom_backend_url";
const STORAGE_LOCAL_KEY = "ds_local_backend_url";
const STORAGE_CLOUD_KEY = "ds_cloud_backend_url";
const STORAGE_PREF_KEY = "ds_backend_preference";

let _activeBackendUrl: string | null = null;
let _lastBackendOnline = false;
let _lastHealthyHealth: BackendHealth | null = null;
let _lastHealthyAt = 0;
let _rrIndex = 0;
const _nodeCooldownUntil = new Map<string, number>();

export function isBackendOnlineCached(): boolean {
  return _lastBackendOnline;
}

export function reportBackendFailure(url: string, cooldownMs = 20_000): void {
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
  if (_activeBackendUrl && !isNodeCooling(_activeBackendUrl)) {
    if (!isLocalhostUrl(_activeBackendUrl) && pool.length > 1) {
      return getNextCloudBackendUrl();
    }
    return _activeBackendUrl;
  }
  // Prioritas utama: Railway Cloud Cluster -> fallback Docker Lokal
  if (pool.length > 0) return getNextCloudBackendUrl();
  return localUrl || "http://localhost:8000";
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

async function probeCloudPoolParallel(
  cloudPool: string[],
  timeoutMs: number
): Promise<{
  ready?: { url: string; res: SingleProbeResult };
  waking?: { url: string; res: SingleProbeResult };
  all: Array<{ url: string; res: SingleProbeResult }>;
}> {
  if (cloudPool.length === 0) return { all: [] };
  const results = await Promise.all(
    cloudPool.map(async (u) => {
      const wakeable = /hf\.space|huggingface\.co|onrender\.com|up\.railway\.app|koyeb\.app/i.test(u);
      const res = await probeSingleEndpoint(u, Math.max(timeoutMs, 6500), wakeable);
      if (res.status === "ready") {
        _nodeCooldownUntil.delete(u);
      } else if (res.status === "offline") {
        reportBackendFailure(u, 20_000);
      }
      return { url: u, res };
    })
  );

  const readyNodes = results
    .filter((r) => r.res.status === "ready")
    .sort((a, b) => a.res.latencyMs - b.res.latencyMs);
  if (readyNodes.length > 0) {
    return { ready: readyNodes[0], all: results };
  }

  const wakingNodes = results.filter((r) => r.res.status === "waking");
  if (wakingNodes.length > 0) {
    return { waking: wakingNodes[0], all: results };
  }

  return { all: results };
}

async function _probeOnce(timeoutMs: number): Promise<BackendHealth> {
  const pref = getBackendPreference();
  const localUrl = getLocalBackendUrl();
  const cloudPool = getCloudBackendPool();
  const primaryCloudUrl = cloudPool[0] || "";
  const checkedAt = nowTimeLabel();

  const tryCloud = async (): Promise<BackendHealth | null> => {
    if (cloudPool.length === 0) return null;
    const cloudCheck = await probeCloudPoolParallel(cloudPool, timeoutMs);
    if (cloudCheck.ready && cloudCheck.ready.res.data) {
      _activeBackendUrl = cloudCheck.ready.url;
      _lastBackendOnline = true;
      const out: BackendHealth = {
        ...(cloudCheck.ready.res.data as Partial<BackendHealth>),
        ok: true,
        mode: "fastapi-cloud",
        backendUrl: cloudCheck.ready.url,
        latencyMs: cloudCheck.ready.res.latencyMs,
        checkedAt,
      };
      _lastHealthyHealth = out;
      _lastHealthyAt = Date.now();
      return out;
    }
    if (cloudCheck.waking) {
      _activeBackendUrl = cloudCheck.waking.url;
      return {
        ok: false,
        waking: true,
        mode: "waking-cloud",
        backendUrl: cloudCheck.waking.url,
        latencyMs: cloudCheck.waking.res.latencyMs,
        checkedAt,
        gpu: { available: false, name: "Membangunkan Railway Cloud", vram_used_mb: 0, vram_total_mb: 0, utilization_pct: 0 },
      };
    }
    return null;
  };

  const tryLocal = async (): Promise<BackendHealth | null> => {
    const localProbe = await probeSingleEndpoint(localUrl, Math.min(Math.max(timeoutMs, 1600), 2200), false);
    if (localProbe.status === "ready" && localProbe.data) {
      _activeBackendUrl = localUrl;
      _lastBackendOnline = true;
      const out: BackendHealth = {
        ...(localProbe.data as Partial<BackendHealth>),
        ok: true,
        mode: "fastapi-local",
        backendUrl: localUrl,
        latencyMs: localProbe.latencyMs,
        checkedAt,
      };
      _lastHealthyHealth = out;
      _lastHealthyAt = Date.now();
      return out;
    }
    return null;
  };

  if (pref === "local") {
    const localHit = await tryLocal();
    if (localHit) return localHit;
  } else if (pref === "cloud") {
    const cloudHit = await tryCloud();
    if (cloudHit) return cloudHit;
  } else {
    // Mode Otomatis: Prioritas 1 Railway Cloud -> Prioritas 2 Docker Lokal -> Prioritas 3 Browser WASM (selalu standby)
    const cloudHit = await tryCloud();
    if (cloudHit && cloudHit.ok) return cloudHit;

    // Jika Railway offline atau sedang bangun, coba Docker Lokal sebelum jatuh ke WASM
    const localHit = await tryLocal();
    if (localHit) return localHit;

    // Jika Docker Lokal juga off sementara Railway sedang waking, tampilkan waking-cloud
    if (cloudHit) return cloudHit;
  }

  // Prioritas 3: Fallback instan ke Browser WASM (Pyodide + sql.js) yang selalu standby ON
  _lastBackendOnline = false;
  return {
    ok: false,
    mode: "browser-wasm",
    backendUrl: primaryCloudUrl || localUrl,
    checkedAt,
    gpu: { available: false, name: "Browser WASM (Standby Aktif)", vram_used_mb: 0, vram_total_mb: 0, utilization_pct: 0 },
  };
}

export async function probeBackendHealth(timeoutMs = 6500): Promise<BackendHealth> {
  const first = await _probeOnce(timeoutMs);
  if (first.ok || first.mode === "waking-cloud") {
    return first;
  }

  // Anti flapping: jika baru saja sehat dalam 90 detik terakhir, lakukan 1 kali verifikasi cepat
  // agar gangguan jaringan sesaat tidak langsung menurunkan jalur aktif ke Browser WASM
  if (_lastHealthyHealth && Date.now() - _lastHealthyAt < 90_000) {
    const retry = await _probeOnce(Math.max(timeoutMs, 7000));
    if (retry.ok || retry.mode === "waking-cloud") {
      return retry;
    }
  }

  return first;
}

export async function traceAllBackends(): Promise<DualBackendTrace> {
  const localUrl = getLocalBackendUrl();
  const cloudPool = getCloudBackendPool();
  const checkedAt = nowTimeLabel();

  const [cloudCheck, localRes] = await Promise.all([
    probeCloudPoolParallel(cloudPool, 6500),
    probeSingleEndpoint(localUrl, 1800, false),
  ]);

  const localGpu = (localRes.data?.gpu as BackendHealth["gpu"]) || undefined;
  const localItem: EndpointTraceItem = {
    label: "Docker Lokal (Prioritas 2)",
    url: localUrl,
    status: localRes.status === "ready" ? "online" : "offline",
    latencyMs: localRes.latencyMs,
    detail:
      localRes.status === "ready"
        ? localGpu?.available
          ? `${localGpu.name} (${localGpu.vram_used_mb}/${localGpu.vram_total_mb} MB) | ${localRes.data?.knowledge_chunks ?? 0} chunk RAG`
          : `Python ${localRes.data?.python ?? "3.13"} | ${localRes.data?.knowledge_chunks ?? 0} chunk RAG`
        : "Docker Desktop mati atau kontainer lokal belum menyala",
  };

  let cloudItem: EndpointTraceItem;
  const primaryCloudUrl = cloudPool[0] || "";
  const cloudResults = cloudCheck.all;
  const readyNodes = cloudResults.filter((c) => c.res.status === "ready");
  const wakingNodes = cloudResults.filter((c) => c.res.status === "waking");
  const bestReady = cloudCheck.ready;

  const cloudLabel =
    cloudPool.length > 1
      ? `Klaster Cloud Railway · Prioritas 1 (${readyNodes.length}/${cloudPool.length} Node Online)`
      : /railway\.app/i.test(primaryCloudUrl)
      ? "Cloud Backend Railway (Prioritas 1)"
      : /onrender\.com/i.test(primaryCloudUrl)
      ? "Cloud Backend Render (Prioritas 1)"
      : "Cloud Backend (Prioritas 1)";

  if (cloudPool.length === 0) {
    cloudItem = {
      label: cloudLabel,
      url: "Belum diset",
      status: "unconfigured",
      latencyMs: 0,
      detail: "Isi URL Cloud Backend untuk mengaktifkan klaster cloud utama",
    };
  } else if (bestReady) {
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
      detail: "Server cloud sedang menyelesaikan deploy atau bangun otomatis",
    };
  } else {
    cloudItem = {
      label: cloudLabel,
      url: primaryCloudUrl,
      status: "offline",
      latencyMs: cloudResults[0]?.res.latencyMs ?? 0,
      detail: "Seluruh node cloud sedang offline; otomatis beralih ke Docker Lokal lalu Browser WASM",
    };
  }

  const pref = getBackendPreference();
  let activeMode: BackendMode = "browser-wasm";
  let activeUrl = bestReady?.url || primaryCloudUrl || localUrl;

  if (pref === "local") {
    if (localItem.status === "online") {
      activeMode = "fastapi-local";
      activeUrl = localUrl;
      _activeBackendUrl = localUrl;
      _lastBackendOnline = true;
    }
  } else if (pref === "cloud") {
    if (cloudItem.status === "online") {
      activeMode = "fastapi-cloud";
      activeUrl = bestReady?.url || primaryCloudUrl;
      _activeBackendUrl = activeUrl;
      _lastBackendOnline = true;
    } else if (cloudItem.status === "waking") {
      activeMode = "waking-cloud";
      activeUrl = wakingNodes[0]?.url || primaryCloudUrl;
      _activeBackendUrl = activeUrl;
    }
  } else {
    // Mode Otomatis: 1. Railway Cloud -> 2. Docker Lokal -> 3. Browser WASM
    if (cloudItem.status === "online") {
      activeMode = "fastapi-cloud";
      activeUrl = bestReady?.url || primaryCloudUrl;
      _activeBackendUrl = activeUrl;
      _lastBackendOnline = true;
    } else if (localItem.status === "online") {
      activeMode = "fastapi-local";
      activeUrl = localUrl;
      _activeBackendUrl = localUrl;
      _lastBackendOnline = true;
    } else if (cloudItem.status === "waking") {
      activeMode = "waking-cloud";
      activeUrl = wakingNodes[0]?.url || primaryCloudUrl;
      _activeBackendUrl = activeUrl;
    }
  }

  const wasmItem: EndpointTraceItem = {
    label: "Browser WASM · Pyodide & sql.js (Prioritas 3)",
    url: "browser://pyodide-wasm+sql.js",
    status: activeMode === "browser-wasm" ? "online" : "standby",
    latencyMs: 1,
    detail:
      activeMode === "browser-wasm"
        ? "Sedang aktif penuh karena Railway dan Docker Lokal sedang offline"
        : "Selalu ON standby di browser sebagai cadangan instan bila Railway & Docker mati semua",
  };

  return { checkedAt, activeMode, activeUrl, cloud: cloudItem, local: localItem, wasm: wasmItem };
}
