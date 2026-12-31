"use client";

import { getBackendUrl, getCloudBackendPool, reportBackendFailure } from "./backend-client";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: "owner" | "member";
  created_at?: number;
  avatar_data?: string;
  bio?: string;
  institution?: string;
}

export interface OwnerPresenceItem {
  actor_key: string;
  user_id?: string | null;
  email?: string | null;
  name: string;
  role: string;
  is_guest: number;
  current_path: string;
  current_action: string;
  device: string;
  ip_masked: string;
  first_seen_at: number;
  last_seen_at: number;
  total_events: number;
}

export interface OwnerUserItem {
  id: string;
  email: string;
  name: string;
  role: string;
  created_at: number;
  last_login_at: number;
  current_path?: string | null;
  current_action?: string | null;
  device?: string | null;
  ip_masked?: string | null;
  last_seen_at?: number | null;
  total_events?: number | null;
  is_online: boolean;
}

export interface OwnerEventItem {
  id: number;
  actor_key: string;
  user_id?: string | null;
  email?: string | null;
  name: string;
  role: string;
  event_type: string;
  path: string;
  detail: string;
  device: string;
  ip_masked: string;
  created_at: number;
}

export interface OwnerOverviewData {
  ok: boolean;
  storage: string;
  server_time_ms: number;
  summary: {
    total_users: number;
    online_now: number;
    online_members: number;
    online_guests: number;
    events_24h: number;
    total_events: number;
  };
  online_users: OwnerPresenceItem[];
  users: OwnerUserItem[];
  recent_events: OwnerEventItem[];
  top_pages: Array<{ path: string; hits: number }>;
  security?: {
    cors_enforced: boolean;
    rbac_enforced: boolean;
    request_origin: string;
    allowed_origins: string[];
    admin_email: string;
  };
}

const TOKEN_KEY = "zaads_auth_token_v1";
const USER_KEY = "zaads_auth_user_v1";
const LAST_ACTIVE_KEY = "zaads_last_active_v1";
const VISITOR_KEY = "zaads_visitor_id_v1";
const LEGACY_CLIENT_KEY = "ds_chat_client_id_v1";
const IDLE_EXPIRE_MS = 7 * 24 * 60 * 60 * 1000; // 7 hari tidak aktif -> wajib login ulang

export const AUTH_CHANGE_EVENT = "zaads-auth-change";

function emitAuthChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  }
}

function isIdleExpired(): boolean {
  if (typeof window === "undefined") return false;
  const raw = window.localStorage.getItem(LAST_ACTIVE_KEY);
  if (!raw) return false;
  const ts = Number(raw);
  if (!Number.isFinite(ts) || ts <= 0) return false;
  return Date.now() - ts > IDLE_EXPIRE_MS;
}

export function touchAuthActivity(): void {
  if (typeof window === "undefined") return;
  if (window.localStorage.getItem(TOKEN_KEY)) {
    window.localStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()));
  }
}

export function getAuthToken(): string {
  if (typeof window === "undefined") return "";
  if (isIdleExpired()) {
    signOutUser();
    return "";
  }
  return window.localStorage.getItem(TOKEN_KEY) || "";
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  if (isIdleExpired()) {
    signOutUser();
    return null;
  }
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    return parsed && parsed.id && parsed.email ? parsed : null;
  } catch {
    return null;
  }
}

export function saveAuthSession(user: AuthUser, token: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  window.localStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()));
  emitAuthChange();
}

export function signOutUser(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
  window.localStorage.removeItem(LAST_ACTIVE_KEY);
  emitAuthChange();
}

export function getVisitorId(): string {
  if (typeof window === "undefined") return "ssr";
  try {
    const existing = window.localStorage.getItem(VISITOR_KEY);
    if (existing && existing.length >= 6) return existing;
    const fresh = `vis_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(VISITOR_KEY, fresh);
    return fresh;
  } catch {
    return "vis_local";
  }
}

export function getEffectiveClientId(): string {
  const user = getStoredUser();
  if (user?.id) return user.id;
  if (typeof window === "undefined") return "ssr";
  try {
    const existing = window.localStorage.getItem(LEGACY_CLIENT_KEY);
    if (existing && existing.length >= 6) return existing;
    const fresh = `zaa_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(LEGACY_CLIENT_KEY, fresh);
    return fresh;
  } catch {
    return "zaa_local";
  }
}

function detectDeviceSummary(): string {
  if (typeof navigator === "undefined") return "Web";
  const ua = navigator.userAgent || "";
  const isMobile = /Android|iPhone|iPad|Mobile/i.test(ua);
  const os = /Windows/i.test(ua)
    ? "Windows"
    : /Mac OS X|Macintosh/i.test(ua)
    ? "macOS"
    : /Android/i.test(ua)
    ? "Android"
    : /iPhone|iPad/i.test(ua)
    ? "iOS"
    : /Linux/i.test(ua)
    ? "Linux"
    : "OS";
  const browser = /Edg\//i.test(ua)
    ? "Edge"
    : /Chrome\//i.test(ua)
    ? "Chrome"
    : /Firefox\//i.test(ua)
    ? "Firefox"
    : /Safari\//i.test(ua)
    ? "Safari"
    : "Browser";
  return `${isMobile ? "Mobile" : "Desktop"} · ${os} · ${browser}`;
}

async function fetchAuthBackend(path: string, init: RequestInit): Promise<Response> {
  const candidates: string[] = [];
  const primary = getBackendUrl();
  if (primary) candidates.push(primary);
  for (const u of getCloudBackendPool()) {
    if (!candidates.includes(u)) candidates.push(u);
  }
  let lastErr: unknown = null;
  for (const base of candidates) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
    try {
      const res = await fetch(`${base}${path}`, { ...init, signal: ctrl.signal });
      clearTimeout(timer);
      if (res.status >= 500) {
        reportBackendFailure(base, 25_000);
        lastErr = new Error(`HTTP ${res.status}`);
        continue;
      }
      return res;
    } catch (err) {
      clearTimeout(timer);
      reportBackendFailure(base, 25_000);
      lastErr = err;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("Server autentikasi tidak dapat dihubungi.");
}

export async function signUpWithEmail(name: string, email: string, password: string): Promise<AuthUser> {
  const res = await fetchAuthBackend("/api/auth/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data.detail === "string" ? data.detail : "Pendaftaran gagal. Coba periksa data kamu.");
  }
  saveAuthSession(data.user, data.token);
  return data.user as AuthUser;
}

export async function signInWithEmail(email: string, password: string): Promise<AuthUser> {
  const res = await fetchAuthBackend("/api/auth/signin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data.detail === "string" ? data.detail : "Email atau kata sandi salah.");
  }
  saveAuthSession(data.user, data.token);
  return data.user as AuthUser;
}

export async function refreshAuthMe(): Promise<AuthUser | null> {
  const token = getAuthToken();
  if (!token) return null;
  try {
    const res = await fetchAuthBackend("/api/auth/me", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) {
      signOutUser();
      return null;
    }
    if (!res.ok) return getStoredUser();
    const data = await res.json();
    if (data?.user) {
      saveAuthSession(data.user, typeof data.token === "string" && data.token ? data.token : token);
      return data.user as AuthUser;
    }
    return getStoredUser();
  } catch {
    return getStoredUser();
  }
}

export async function sendTelemetry(eventType: string, path: string, detail: string): Promise<void> {
  if (typeof window === "undefined") return;
  const token = getAuthToken();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  try {
    await fetchAuthBackend("/api/auth/telemetry", {
      method: "POST",
      headers,
      body: JSON.stringify({
        visitor_id: getVisitorId(),
        event_type: eventType,
        path: path || window.location.pathname,
        detail,
        device: detectDeviceSummary(),
      }),
    });
  } catch {
    // telemetri tidak boleh mengganggu pengalaman belajar pengguna
  }
}

export async function fetchOwnerOverview(): Promise<OwnerOverviewData> {
  const token = getAuthToken();
  if (!token) throw new Error("Silakan login dengan akun Admin terlebih dahulu.");
  const res = await fetchAuthBackend("/api/auth/admin/overview", {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data.detail === "string" ? data.detail : `Gagal memuat pantauan (${res.status})`);
  }
  return data as OwnerOverviewData;
}

export async function deleteAdminUser(targetUserId: string): Promise<{ ok: boolean; deleted_email?: string }> {
  const token = getAuthToken();
  if (!token) throw new Error("Sesi Admin tidak ditemukan.");
  const res = await fetchAuthBackend(`/api/auth/admin/users/${encodeURIComponent(targetUserId)}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data.detail === "string" ? data.detail : `Gagal menghapus user (${res.status})`);
  }
  return data as { ok: boolean; deleted_email?: string };
}

export async function updateOwnProfile(payload: {
  name?: string;
  avatar_data?: string;
  bio?: string;
  institution?: string;
}): Promise<AuthUser> {
  const token = getAuthToken();
  if (!token) throw new Error("Silakan login terlebih dahulu.");
  const res = await fetchAuthBackend("/api/auth/profile", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data.detail === "string" ? data.detail : `Gagal memperbarui profil (${res.status})`);
  }
  if (data?.user) {
    saveAuthSession(data.user, typeof data.token === "string" && data.token ? data.token : token);
    return data.user as AuthUser;
  }
  throw new Error("Respons profil tidak valid.");
}

export async function changeOwnPassword(oldPassword: string, newPassword: string): Promise<void> {
  const token = getAuthToken();
  if (!token) throw new Error("Silakan login terlebih dahulu.");
  const res = await fetchAuthBackend("/api/auth/change-password", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ old_password: oldPassword, new_password: newPassword }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data.detail === "string" ? data.detail : `Gagal memperbarui kata sandi (${res.status})`);
  }
}
