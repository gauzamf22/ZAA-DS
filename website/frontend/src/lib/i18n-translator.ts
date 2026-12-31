"use client";

export type SiteLang = "id" | "en";

const LANG_KEY = "zaads_site_lang_v1";
export const LANG_CHANGE_EVENT = "zaads-lang-change";

// Curated natural, idiomatic English translations (zero AI slop) mapped directly from Indonesian UI text.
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
  "AI Tutor OVHcloud": "OVHcloud AI Tutor",
  "Pengaturan & Profil": "Settings & Profile",
  "Panel Admin & User": "Admin & User Panel",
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
  "Cari materi, notebook, SQL, atau algoritma...": "Search lessons, notebooks, SQL, or algorithms...",
  "Masuk Terlebih Dahulu": "Sign In Required",
  "Memeriksa Sesi Akun ZAA'DS...": "Checking your ZAA'DS session...",
  "Silakan masuk atau daftar akun gratis untuk membuka Workspace, Notebook, SQL Studio, dan AI Tutor ZAA'DS.":
    "Sign in or create a free account to open your ZAA'DS Workspace, Notebooks, SQL Studio, and AI Tutor.",
  "Mohon tunggu sebentar, sedang memuat akses Workspace pribadimu.":
    "Hold on while we load your personal Workspace.",
  "Tidak ditemukan hasil cocok.": "No matching results found.",
  "Tutup": "Close",
  "Simpan dan Uji": "Save & Test",
  "Trace Ulang": "Re-trace",
  "Melacak...": "Tracing...",
  "Menguji...": "Testing...",
  "Otomatis": "Automatic",
  "Docker Lokal": "Local Docker",
  "Server Cloud": "Cloud Server",
  "Koneksi Backend Docker Lokal & Server Cloud": "Local Docker & Cloud Server Connection",
  "Trace Koneksi Real Time": "Real-Time Connection Trace",
  "BELUM DISET": "NOT SET",
  "BANGUN...": "WAKING...",

  // Landing Page
  "Belajar": "Learn",
  "Baca. Praktik. Tanya AI.": "Read. Code. Ask AI.",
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
  "Mulai Belajar": "Start Learning",
  "Mulai Sekarang": "Get Started",
  "Coba Sekarang": "Try Now",
  "Lihat di GitHub": "View on GitHub",
  "Cara Menggunakan ZAA'DS": "How to Use ZAA'DS",
  "Fitur Utama": "Core Features",
  "Kurikulum Singkat": "Curriculum Overview",
  "Dari Nol ke Mahir": "From Beginner to Advanced",
  "Daftar Gratis": "Sign Up Free",
  "Masuk ke Workspace": "Go to Workspace",
  "Semua Materi Terstruktur": "Structured Curriculum",
  "Praktik Langsung di Browser": "Run Code in Browser",
  "SQL Studio & Big Data OLAP": "SQL Studio & Big Data OLAP",
  "Kompetisi & Leaderboard": "Competitions & Leaderboard",
  "AI Tutor Gratis": "Free AI Tutor",
  "Workspace Seperti Colab & Kaggle": "Colab & Kaggle-Style Workspace",
  "Pemula": "Beginner",
  "Menengah": "Intermediate",
  "Lanjut": "Advanced",
  "Semua": "All",

  // Auth Page
  "Masuk ke ZAA'DS": "Sign In to ZAA'DS",
  "Buat Akun ZAA'DS": "Create a ZAA'DS Account",
  "Nama Lengkap": "Full Name",
  "Alamat Email": "Email Address",
  "Kata Sandi": "Password",
  "Konfirmasi Kata Sandi": "Confirm Password",
  "Belum punya akun?": "Don't have an account?",
  "Sudah punya akun?": "Already have an account?",
  "Daftar sekarang": "Sign up",
  "Masuk di sini": "Sign in",
  "Keluar": "Sign Out",
  "Sedang masuk...": "Signing in...",
  "Membuat akun...": "Creating account...",

  // Streak, Badges, Mascot & Notifications
  "Streak Belajar": "Study Streak",
  "Hari": "Days",
  "Hari Berturut-turut": "Days in a Row",
  "Lencana Pencapaian": "Achievement Badges",
  "Simulasi 50 Streak": "Preview 50-Day Streak",
  "Notifikasi & Update": "Notifications & Updates",
  "Tandai semua dibaca": "Mark all read",
  "Belum ada pengumuman baru.": "No new announcements yet.",
  "Update Terbaru dari Admin ZAA'DS": "Latest Updates from ZAA'DS Admin",
  "Pemula Api": "First Spark",
  "Konsisten 7 Hari": "7-Day Consistent",
  "Tekun 14 Hari": "14-Day Dedicated",
  "Master 30 Hari": "30-Day Master",
  "Legenda Api 50 Streak": "50-Day Fire Legend",
  "Grandmaster 100 Hari": "100-Day Grandmaster",
  "Lanjutkan Belajar": "Keep Learning",
  "Luar Biasa!": "Outstanding!",
  "Aktif Hari Ini": "Active Today",
  "Terkunci": "Locked",
  "Terbuka": "Unlocked",

  // Competition Arena & Cases
  "Kompetisi & Ranking": "Competitions & Ranking",
  "Data Sense, Rumus & Write Up Juara": "Data Sense, Formulas & Winning Write-Up",
  "Bank Soal Interview": "Interview Question Bank",
  "Tingkat Kesulitan:": "Difficulty:",
  "Metrik Evaluasi": "Evaluation Metric",
  "Target Crack Baseline": "Baseline Target",
  "Submission Gauza (Rank 1)": "Submission Gauza (Rank 1)",
  "Deskripsi Soal & Tantangan": "Problem Statement",
  "Aturan & Kriteria Evaluasi": "Rules & Evaluation Criteria",
  "Pembahasan Mendalam & Metodologi Submission Gauza": "Deep Dive & Submission Gauza Methodology",
  "Kode Solusi & Eksperimen Siap Jalan (Docker RTX / Railway Cloud / WASM)":
    "Runnable Solution & Experiment Code (Local RTX / Railway Cloud / WASM)",
  "Jalankan Eksperimen": "Run Experiment",
  "Menjalankan...": "Running...",
  "Papan Peringkat & Submission": "Leaderboard & Submissions",
  "↓ Makin Kecil Makin Baik": "↓ Lower is Better",
  "↑ Makin Besar Makin Baik": "↑ Higher is Better",
  "Catat Skor": "Record Score",
  "Unggah Submission CSV (Penilaian Otomatis)": "Upload Submission CSV (Auto-Scoring)",
  "Unduh Train": "Download Train",
  "Unduh Test": "Download Test",
  "Mode Penilaian Otomatis: Unggah file submission.csv untuk langsung dihitung skornya terhadap kunci jawaban Admin.":
    "Auto-Scoring Mode: Upload submission.csv to get instant automated grading against the hidden solution key.",
  "Diagram Alur Berpikir Data Sense (Dari Pemula Menuju Rank 1)":
    "Data Sense Workflow Diagram (From Beginner to Rank 1)",
  "Logika Case & Penjelasan Lengkap 16 Tabel Dataset (GDGoC UGM 2026)":
    "Case Logic & Complete Guide to the 16 Dataset Tables (GDGoC UGM 2026)",
  "Arsitektur 6 Langkah & Hasil Validasi Submission Gauza (Rank 1 Reference)":
    "6-Step Architecture & Validation Results — Submission Gauza (Rank 1 Reference)",
  "Template 7 Bab Membuat Write Up Kompetisi Berkelas Juara (Submission Gauza)":
    "7-Chapter Winning Competition Write-Up Template (Submission Gauza)",
  "100% Open Source": "100% Open Source",
  "Lisensi MIT": "MIT License",
  "Arena Kompetisi": "Competition Arena",
  "Dwibahasa": "Bilingual",
  "ID & EN Instan": "Instant ID & EN",
  "Workspace Solusi Python": "Python Solution Workspace",
  "Jalankan & Verifikasi": "Run & Verify",
  "Rubrik Penilaian:": "Evaluation Rubric:",

  // Admin Panel
  "Panel Admin ZAA'DS": "ZAA'DS Admin Panel",
  "Pusat Pantauan Admin & Manajemen User": "Admin Monitoring & User Management",
  "Ringkasan & Online": "Overview & Online",
  "Section User": "Users",
  "Log Aktivitas": "Activity Log",
  "Host Kompetisi Live": "Host Live Competition",
  "Notifikasi Web": "Web Notifications",
  "CORS & Keamanan": "CORS & Security",
  "Segarkan": "Refresh",
  "Online Sekarang": "Online Now",
  "Total User": "Total Users",
  "Aktivitas 24 Jam": "24h Activity",
  "Total Event DB": "Total DB Events",
  "Halaman Paling Ramai (24 Jam)": "Most Visited Pages (24h)",
  "Ubah Kata Sandi Admin": "Change Admin Password",
  "Kata Sandi Lama": "Current Password",
  "Kata Sandi Baru (minimal 8 karakter)": "New Password (min. 8 characters)",
  "Simpan Kata Sandi Baru": "Save New Password",
  "Publikasikan Kompetisi Live": "Publish Live Competition",
  "Kirim Notifikasi ke Semua Pengguna": "Broadcast Notification to All Users",
  "Hapus": "Delete",

  // Workspace, SQL Studio, Datasets, Notebooks
  "Folder Baru": "New Folder",
  "Skrip Baru (.py)": "New Script (.py)",
  "Notebook Baru (.ipynb)": "New Notebook (.ipynb)",
  "Simpan": "Save",
  "Jalankan": "Run",
  "Jalankan Semua": "Run All",
  "Bersihkan Output": "Clear Outputs",
  "Unggah File": "Upload File",
  "Unggah Gambar": "Upload Image",
  "Unduh ZIP": "Download ZIP",
  "Import Google Drive": "Import Google Drive",
  "Riwayat": "History",
  "Kembali": "Back",
  "Lanjutkan": "Continue",
  "Berikutnya": "Next",
  "Selesai": "Done",
  "Aktif": "Active",
  "Memuat...": "Loading...",
};

// Phrase-level clean replacements for longer Indonesian UI prose & headings (ordered longest-first at runtime)
const PHRASE_PATTERNS: Array<[RegExp, string]> = [
  [/\bArena (\d+) Kompetisi Nasional & Kaggle, Data Sense, serta (\d+) Studi Kasus\b/g, "Arena of $1 National & Kaggle Competitions, Data Sense, and $2 Case Studies"],
  [/\bKompetisi \((\d+)\) & Ranking\b/g, "Competitions ($1) & Ranking"],
  [/\b(\d+) Studi Kasus Data Science\b/g, "$1 Data Science Case Studies"],
  [/\bBank Soal Interview \((\d+)\)\b/g, "Interview Questions ($1)"],
  [/\bSedang Aktif Sekarang \((\d+)\)\b/g, "Currently Online ($1)"],
  [/\bSection Manajemen User \((\d+)\)\b/g, "User Management ($1)"],
  [/\bLog Aktivitas Terbaru \((\d+)\)\b/g, "Recent Activity Log ($1)"],
  [/\b(\d+) Hari Berturut-turut\b/g, "$1-Day Streak"],
  [/\b(\d+) Hari\b/g, "$1 Days"],
  [/\bLive (\d+) dtk\b/g, "Live $1s"],
  [/\bJeda Live\b/g, "Live Paused"],
  [/\b(\d+) dtk lalu\b/g, "$1s ago"],
  [/\b(\d+) mnt lalu\b/g, "$1m ago"],
  [/\b(\d+) jam lalu\b/g, "$1h ago"],
  [/\bbaru saja\b/g, "just now"],
  [/\bbelum ada\b/g, "none yet"],
  [/\bOtomatis tiap (\d+) detik\b/g, "Auto-refreshes every $1s"],
  [/\bMinggu (\d+) s\.d\. (\d+)\b/g, "Weeks $1–$2"],
  [/\bFase (\d+)\b/g, "Stage $1"],
  [/\b(\d+) Pertemuan\b/g, "$1 Lessons"],
  [/\b(\d+) Modul\b/g, "$1 Modules"],
  [/\b(\d+) Tantangan\b/g, "$1 Challenges"],
  [/\bMinggu (\d+)\b/g, "Week $1"],
  [/\bKasus (\d+)\b/g, "Case $1"],
  [/\bBab (\d+)\b/g, "Chapter $1"],
  [/\bTahap (\d+)\b/g, "Phase $1"],
  [/\bLangkah (\d+)\b/g, "Step $1"],
  [/\bKurikulum 57 Minggu\b/g, "57-Week Curriculum"],
  [/\bPembahasan Mendalam\b/g, "In-Depth Breakdown"],
  [/\bPengolahan Citra Digital\b/g, "Digital Image Processing"],
  [/\bPapan Peringkat\b/g, "Leaderboard"],
  [/\bKunci Jawaban\b/g, "Solution Key"],
  [/\bRumus Statistika\b/g, "Statistical Formulas"],
  [/\bStudi Kasus\b/g, "Case Studies"],
  [/\bUnduh Dataset\b/g, "Download Dataset"],
  [/\bUnggah File\b/g, "Upload File"],
  [/\bCari nama, email, halaman\.\.\./g, "Search name, email, page..."],
  [/\bKetik kata kunci\b/g, "Type keywords"],
  [/\bMulai mengetik untuk mencari\b/g, "Start typing to search"],
  [/\bSelamat datang di\b/g, "Welcome to"],
  [/\bBelajar Data Science\b/g, "Learn Data Science"],
  [/\bPlatform Open Source\b/g, "Open-Source Platform"],
  [/\bGratis selamanya\b/gi, "Free forever"],
  [/\bTersimpan otomatis\b/gi, "Auto-saved"],
  [/\bSemua hak akses\b/gi, "All permissions"],
  [/\bPengguna\b/g, "User"],
  [/\bHalaman\b/g, "Page"],
  [/\bStatus & Peran\b/g, "Status & Role"],
  [/\bHalaman & Aktivitas Terakhir\b/g, "Last Page & Activity"],
  [/\bTotal Aksi\b/g, "Total Actions"],
  [/\bTerakhir Aktif\b/g, "Last Active"],
  [/\bAksi Admin\b/g, "Admin Action"],
  [/\bKunjungan, kode, kuis, & AI chat\b/g, "Visits, code runs, quizzes & AI chat"],
  [/\bTercatat persisten di PostgreSQL\b/g, "Persisted in PostgreSQL"],
  [/\bJalur aktif sekarang:\b/g, "Active route:"],
  [/\bSolusi referensi terbaik ZAA'DS\b/g, "Best ZAA'DS reference solution"],
  [/\bTarget minimal untuk lulus tantangan\b/g, "Minimum target to beat the challenge"],
  [/\bBaseline Resmi \(Target Crack\)\b/g, "Official Baseline (Target to Beat)"],
];

const SKIP_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "NOSCRIPT",
  "CODE",
  "PRE",
  "TEXTAREA",
  "INPUT",
  "SELECT",
  "OPTION",
  "SVG",
  "MATH",
  "KBD",
]);

const originalTextMap = new WeakMap<Text, string>();
let activeLang: SiteLang = "id";
let observer: MutationObserver | null = null;
let rafScheduled = false;

export function getStoredLang(): SiteLang {
  if (typeof window === "undefined") return "id";
  const v = window.localStorage.getItem(LANG_KEY);
  return v === "en" ? "en" : "id";
}

export function translateIdToEn(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return raw;

  const exact = EXACT_ID_TO_EN[trimmed];
  if (exact) {
    return raw.replace(trimmed, exact);
  }

  let out = raw;
  for (const [pattern, replacement] of PHRASE_PATTERNS) {
    out = out.replace(pattern, replacement);
  }
  return out;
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

function walkAndApply(root: Node, targetLang: SiteLang): void {
  if (typeof document === "undefined") return;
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
        const nextVal = translateIdToEn(orig);
        if (nextVal !== currentVal) {
          node.nodeValue = nextVal;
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
}

function ensureObserver(): void {
  if (typeof window === "undefined" || observer) return;
  observer = new MutationObserver(() => {
    if (activeLang !== "en" || rafScheduled) return;
    rafScheduled = true;
    window.requestAnimationFrame(() => {
      rafScheduled = false;
      if (activeLang === "en" && document.body) {
        walkAndApply(document.body, "en");
      }
    });
  });
  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true });
  }
}

export function applySiteLanguage(lang: SiteLang): void {
  activeLang = lang;
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LANG_KEY, lang);
  document.documentElement.lang = lang;
  ensureObserver();
  if (document.body) {
    walkAndApply(document.body, lang);
  }
  window.dispatchEvent(new CustomEvent(LANG_CHANGE_EVENT, { detail: { lang } }));
}
