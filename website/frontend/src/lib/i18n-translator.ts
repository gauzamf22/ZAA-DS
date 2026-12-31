"use client";

export type SiteLang = "id" | "en";

const LANG_KEY = "zaads_site_lang_v1";
const EN_CACHE_KEY = "zaads_en_cache_v1";
const MAX_LOCAL_CACHE = 1600;

export const LANG_CHANGE_EVENT = "zaads-lang-change";
export const LANG_BUSY_EVENT = "zaads-lang-busy";

// Tier 1: Curated natural, idiomatic English translations (instant 0ms, zero AI slop) for core UI & navigation.
const EXACT_ID_TO_EN: Record<string, string> = {
  // Navbar & Navigation
  "Cara Pakai": "How It Works",
  "Fitur": "Features",
  "Kurikulum": "Curriculum",
  "Masuk": "Sign In",
  "Daftar": "Sign Up",
  "Masuk / Daftar": "Sign In / Sign Up",
  "Masuk / Daftar Akun": "Sign In / Create Account",
  "Kembali ke Landing Page": "Back to Landing Page",
  "Utama": "Main",
  "Lanjut dan Produksi": "Advanced & Production",
  "Referensi dan AI": "References & AI",
  "Panduan Alur Fitur": "Feature Walkthrough",
  "Workspace & File Baru": "Workspace & New Files",
  "Peta Progres 1 Tahun": "1-Year Progress Map",
  "Kurikulum 57 Minggu": "57-Week Curriculum",
  "Notebook Lab (44+)": "Notebook Lab (44+)",
  "Dataset Hub (35+)": "Dataset Hub (35+)",
  "SQL Studio & Big Data": "SQL Studio & Big Data",
  "Kompetisi & Kasus": "Competitions & Cases",
  "Algoritma & Arsitektur": "Algorithms & Architecture",
  "Big Data & GPU Lab": "Big Data & GPU Lab",
  "MLOps & HF Spaces": "MLOps & HF Spaces",
  "CV, DL & AI Maxing": "CV, DL & Modern AI",
  "Dokumen & Diagram": "Docs & Diagrams",
  "Cheatsheet Warna": "Visual Cheatsheet",
  "Glosarium Analogi": "Analogy Glossary",
  "100+++ Repo GitHub": "100+ GitHub Repos",
  "AI Tutor": "AI Tutor",
  "Pengaturan & Profil": "Settings & Profile",
  "Panel Admin & User": "Admin & User Panel",
  "Cari materi, notebook, SQL, atau algoritma...": "Search lessons, notebooks, SQL, or algorithms...",
  "Tutup": "Close",
  "Simpan dan Uji": "Save & Test",
  "Trace Ulang": "Re-trace",
  "Otomatis": "Automatic",
  "Docker Lokal": "Local Docker",
  "Server Cloud": "Cloud Server",

  // Landing Page
  "Belajar": "Learn",
  "Daftar Akun": "Create Account",
  "Minggu": "Weeks",
  "Kuis": "Quizzes",
  "Mulai dalam": "Start in",
  "tiga langkah.": "three steps.",
  "Ikuti Panduan": "Follow the Guide",
  "Mulai Praktik": "Start Practicing",
  "Semua dalam satu ruang.": "Everything in one workspace.",
  "Workspace & Notebook": "Workspace & Notebooks",
  "SQL & Big Data": "SQL & Big Data",
  "5 Lapis": "5-Layer",
  "4 tahap, 1 tahun.": "4 stages, 1 year.",
  "Siap mulai?": "Ready to start?",
  "Buka Workspace": "Open Workspace",
  "Masuk ke Workspace": "Go to Workspace",
  "Fitur Utama": "Core Features",
  "Kurikulum Singkat": "Curriculum Overview",
  "Pemula": "Beginner",
  "Menengah": "Intermediate",
  "Lanjut": "Advanced",
  "Semua": "All",

  // Streak, Badges, Notifications, Settings & Ranking
  "Streak Belajar": "Study Streak",
  "Hari": "Days",
  "Hari Berturut-turut": "Days in a Row",
  "Lencana Pencapaian": "Achievement Badges",
  "Notifikasi & Update": "Notifications & Updates",
  "Tandai semua dibaca": "Mark all read",
  "Aktif Hari Ini": "Active Today",
  "Terkunci": "Locked",
  "Terbuka": "Unlocked",
  "Lanjutkan Belajar": "Keep Learning",
  "Pengaturan Akun & Profil": "Account & Profile Settings",
  "Profil Publik & Foto": "Public Profile & Photo",
  "Unggah Foto Profil": "Upload Profile Photo",
  "Simpan Perubahan Profil": "Save Profile Changes",
  "Keamanan & Kata Sandi": "Security & Password",
  "Konfirmasi Kata Sandi Baru": "Confirm New Password",
  "Perbarui Kata Sandi": "Update Password",
  "Peringkat Pengguna Global": "Global User Rankings",
  "Peringkat Global Peserta ZAA'DS": "ZAA'DS Global Participant Rankings",
  "Ranking Submission Kompetisi": "Competition Submission Rankings",
  "Ranking Streak Belajar": "Study Streak Rankings",
  "Segarkan Ranking": "Refresh Rankings",
  "Tambah Kompetisi Baru": "Add New Competition",
  "Kembali ke Daftar Kompetisi": "Back to Competition List",
  "Buka Arena →": "Open Arena →",
  "Semua Kompetisi": "All Competitions",
  "Hanya Saya": "Only Me",
  "Hanya Saya ✓": "Only Me ✓",
  "Skor Tertinggi": "Highest Score",
  "Skor Terendah": "Lowest Score",
  "Terbaru": "Most Recent",
  "Segarkan": "Refresh",
  "Hapus": "Delete",
  "Simpan": "Save",
  "Jalankan": "Run",
  "Kembali": "Back",
  "Selesai": "Done",
  "Host Kompetisi Live": "Host Live Competition",
  "Notifikasi Web": "Web Notifications",
  "Section User": "Users",
  "Log Aktivitas": "Activity Log",
  "CORS & Keamanan": "CORS & Security",
  "Ringkasan & Online": "Overview & Online",
};

const SKIP_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "NOSCRIPT",
  "CODE",
  "PRE",
  "TEXTAREA",
  "INPUT",
  "SVG",
  "MATH",
  "KBD",
]);

// Jangan pernah kirim angka murni, simbol, path file, URL, email, atau token sangat pendek ke API translate
const NON_TRANSLATABLE_RE =
  /^(?:[\d.,:%+\-–—/()[\]{}|•·→←↑↓#*$€£¥°!?@#&_=~^\\'"` ]+|https?:\/\/\S+|\/[a-z0-9._\-/]+|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}|(?:Ctrl|Cmd|Shift|Alt)\s+[A-Z]|STEP\s+\d+|MOD\.\d+|RANK\s+#\d+|#\d+|v\d+\.\d+(?:\.\d+)?|\d+\s*(?:ms|KB|MB|GB|s|hr))$/i;

const originalTextMap = new WeakMap<Text, string>();
const originalPlaceholderMap = new WeakMap<HTMLElement, string>();
const memoryCache = new Map<string, string>();
let localCacheLoaded = false;

let activeLang: SiteLang = "id";
let langEpoch = 0;
let observer: MutationObserver | null = null;
let scheduleTimer: number | null = null;
let inFlightCount = 0;
const pendingSet = new Set<string>();

function loadLocalCache(): void {
  if (localCacheLoaded || typeof window === "undefined") return;
  localCacheLoaded = true;
  try {
    const raw = window.localStorage.getItem(EN_CACHE_KEY);
    if (!raw) return;
    const obj = JSON.parse(raw) as Record<string, string>;
    for (const [k, v] of Object.entries(obj)) {
      if (typeof v === "string") memoryCache.set(k, v);
    }
  } catch {
    // abaikan cache korup
  }
}

function persistLocalCache(): void {
  if (typeof window === "undefined") return;
  try {
    const entries = Array.from(memoryCache.entries()).slice(-MAX_LOCAL_CACHE);
    window.localStorage.setItem(EN_CACHE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // kuota localStorage penuh — tetap jalan dari memoryCache
  }
}

function emitBusy(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(LANG_BUSY_EVENT, { detail: { busy: inFlightCount > 0 } }));
  }
}

export function getStoredLang(): SiteLang {
  if (typeof window === "undefined") return "id";
  const v = window.localStorage.getItem(LANG_KEY);
  return v === "en" ? "en" : "id";
}

function shouldSkipElement(el: Element | null): boolean {
  let cur: Element | null = el;
  while (cur) {
    if (SKIP_TAGS.has(cur.tagName)) return true;
    if (cur.getAttribute("data-no-translate") === "true") return true;
    const cls = typeof cur.className === "string" ? cur.className : "";
    if (
      cls.includes("cm-editor") ||
      cls.includes("katex") ||
      cls.includes("mermaid") ||
      cls.includes("shiki")
    ) {
      return true;
    }
    cur = cur.parentElement;
  }
  return false;
}

function needsRemoteTranslation(trimmed: string): boolean {
  if (trimmed.length < 2) return false;
  if (NON_TRANSLATABLE_RE.test(trimmed)) return false;
  if (EXACT_ID_TO_EN[trimmed]) return false;
  if (memoryCache.has(trimmed)) return false;
  // Harus mengandung setidaknya 2 huruf alfabet
  if (!/[A-Za-z]{2}/.test(trimmed)) return false;
  return true;
}

function lookupLocal(trimmed: string): string | null {
  if (EXACT_ID_TO_EN[trimmed]) return EXACT_ID_TO_EN[trimmed];
  const cached = memoryCache.get(trimmed);
  if (cached !== undefined) return cached;
  return null;
}

function applyCachedOrCollect(root: Node, targetLang: SiteLang): {
  missingTexts: string[];
  textTargets: Array<{ node: Text; orig: string; trimmed: string }>;
  placeholderTargets: Array<{ el: HTMLElement; orig: string; trimmed: string }>;
} {
  const missingSet = new Set<string>();
  const textTargets: Array<{ node: Text; orig: string; trimmed: string }> = [];
  const placeholderTargets: Array<{ el: HTMLElement; orig: string; trimmed: string }> = [];

  if (typeof document === "undefined") {
    return { missingTexts: [], textTargets, placeholderTargets };
  }

  // 1. Walk seluruh Text Nodes
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode() as Text | null;
  while (node) {
    const parent = node.parentElement;
    if (parent && !shouldSkipElement(parent)) {
      const currentVal = node.nodeValue || "";
      if (targetLang === "en") {
        if (!originalTextMap.has(node)) {
          originalTextMap.set(node, currentVal);
        }
        const orig = originalTextMap.get(node) || currentVal;
        const trimmed = orig.trim();
        if (trimmed) {
          const hit = lookupLocal(trimmed);
          if (hit !== null) {
            const nextVal = orig.replace(trimmed, hit);
            if (nextVal !== currentVal) node.nodeValue = nextVal;
          } else if (needsRemoteTranslation(trimmed) && !pendingSet.has(trimmed)) {
            missingSet.add(trimmed);
            textTargets.push({ node, orig, trimmed });
          } else if (needsRemoteTranslation(trimmed)) {
            textTargets.push({ node, orig, trimmed });
          }
        }
      } else {
        const orig = originalTextMap.get(node);
        if (orig !== undefined && orig !== currentVal) {
          node.nodeValue = orig;
        }
      }
    }
    node = walker.nextNode() as Text | null;
  }

  // 2. Walk atribut placeholder pada input & textarea
  if (root instanceof Element || root instanceof Document) {
    const fields = root.querySelectorAll<HTMLElement>("input[placeholder], textarea[placeholder]");
    fields.forEach((el) => {
      if (el.getAttribute("data-no-translate") === "true") return;
      const curPh = el.getAttribute("placeholder") || "";
      if (targetLang === "en") {
        if (!originalPlaceholderMap.has(el)) {
          originalPlaceholderMap.set(el, curPh);
        }
        const orig = originalPlaceholderMap.get(el) || curPh;
        const trimmed = orig.trim();
        if (trimmed) {
          const hit = lookupLocal(trimmed);
          if (hit !== null) {
            if (hit !== curPh) el.setAttribute("placeholder", hit);
          } else if (needsRemoteTranslation(trimmed)) {
            if (!pendingSet.has(trimmed)) missingSet.add(trimmed);
            placeholderTargets.push({ el, orig, trimmed });
          }
        }
      } else {
        const orig = originalPlaceholderMap.get(el);
        if (orig !== undefined && orig !== curPh) {
          el.setAttribute("placeholder", orig);
        }
      }
    });
  }

  return {
    missingTexts: Array.from(missingSet),
    textTargets,
    placeholderTargets,
  };
}

async function fetchMissingTranslations(
  missing: string[],
  epoch: number
): Promise<void> {
  if (missing.length === 0 || activeLang !== "en" || epoch !== langEpoch) return;

  for (const s of missing) pendingSet.add(s);
  inFlightCount += 1;
  emitBusy();

  try {
    // Kirim per batch 50 segmen secara paralel (maks 3 batch bersamaan) agar halaman panjang langsung tuntas < 1 dtk
    const batches: string[][] = [];
    for (let i = 0; i < missing.length; i += 50) {
      batches.push(missing.slice(i, i + 50));
    }

    await Promise.all(
      batches.map(async (batch) => {
        try {
          const res = await fetch("/api/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ texts: batch }),
          });
          if (!res.ok) return;
          const data = (await res.json()) as { translations?: string[] };
          if (!Array.isArray(data.translations)) return;
          for (let i = 0; i < batch.length; i += 1) {
            const tr = data.translations[i];
            if (typeof tr === "string" && tr.trim()) {
              memoryCache.set(batch[i], tr.trim());
            }
          }
        } catch {
          // gagal jaringan — biarkan teks asli tanpa error
        }
      })
    );

    persistLocalCache();

    // Terapkan hasil terjemahan terbaru ke DOM jika user masih di mode EN
    if (activeLang === "en" && epoch === langEpoch && document.body) {
      applyCachedOrCollect(document.body, "en");
    }
  } finally {
    for (const s of missing) pendingSet.delete(s);
    inFlightCount = Math.max(0, inFlightCount - 1);
    emitBusy();
  }
}

function runFullPass(epoch: number): void {
  if (typeof document === "undefined" || !document.body) return;
  loadLocalCache();
  const { missingTexts } = applyCachedOrCollect(document.body, activeLang);
  if (activeLang === "en" && missingTexts.length > 0) {
    void fetchMissingTranslations(missingTexts, epoch);
  }
}

function ensureObserver(): void {
  if (typeof window === "undefined" || observer) return;
  observer = new MutationObserver(() => {
    if (activeLang !== "en") return;
    if (scheduleTimer !== null) window.clearTimeout(scheduleTimer);
    scheduleTimer = window.setTimeout(() => {
      scheduleTimer = null;
      if (activeLang === "en") {
        runFullPass(langEpoch);
      }
    }, 120);
  });
  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true });
  }
}

export function applySiteLanguage(lang: SiteLang): void {
  activeLang = lang;
  langEpoch += 1;
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LANG_KEY, lang);
  document.documentElement.lang = lang;
  ensureObserver();
  runFullPass(langEpoch);
  window.dispatchEvent(new CustomEvent(LANG_CHANGE_EVENT, { detail: { lang } }));
}
