"use client";

import { getBackendUrl } from "./backend-client";

const LS_KEY = "belajar_ds_progress_v1";

export type ProgressMap = Record<string, Record<string, { data: unknown; updated_at: string }>>;

export function readLocalProgress(): ProgressMap {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(LS_KEY) || "{}") as ProgressMap;
  } catch {
    return {};
  }
}

export function writeLocalProgress(namespace: string, itemKey: string, data: unknown): ProgressMap {
  const cur = readLocalProgress();
  if (!cur[namespace]) cur[namespace] = {};
  cur[namespace][itemKey] = { data, updated_at: new Date().toISOString() };
  if (typeof window !== "undefined") {
    window.localStorage.setItem(LS_KEY, JSON.stringify(cur));
  }
  return cur;
}

export async function saveProgressHybrid(namespace: string, itemKey: string, data: unknown): Promise<void> {
  writeLocalProgress(namespace, itemKey, data);
  try {
    await fetch(`${getBackendUrl()}/api/progress`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ namespace, item_key: itemKey, data }),
    });
  } catch {
    // Aman di mode Vercel (tersimpan di localStorage)
  }
}

export async function loadProgressHybrid(): Promise<ProgressMap> {
  const local = readLocalProgress();
  try {
    const res = await fetch(`${getBackendUrl()}/api/progress`, { cache: "no-store" });
    if (res.ok) {
      const { progress } = (await res.json()) as { progress: ProgressMap };
      const merged: ProgressMap = { ...local };
      for (const [ns, items] of Object.entries(progress || {})) {
        merged[ns] = { ...(merged[ns] || {}), ...items };
      }
      if (typeof window !== "undefined") {
        window.localStorage.setItem(LS_KEY, JSON.stringify(merged));
      }
      return merged;
    }
  } catch {
    // fallback ke localStorage
  }
  return local;
}
