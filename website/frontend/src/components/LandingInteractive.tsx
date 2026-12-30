"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Brain,
  CheckCircle2,
  ChevronDown,
  Code2,
  Cpu,
  Database,
  FolderGit2,
  GraduationCap,
  Layers,
  LogIn,
  Play,
  RotateCcw,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trophy,
  UserPlus,
  XCircle,
} from "lucide-react";
import { AUTH_CHANGE_EVENT, AuthUser, getStoredUser } from "@/lib/auth-client";
import { PowerShellThreeHero } from "./PowerShellThreeHero";
import { TechBrandIcon, TechIconKey } from "./TechBrandIcon";

interface LandingStats {
  meetings: number;
  notebooks: number;
  datasets: number;
  sqlChallenges: number;
  algorithms: number;
  quizzes: number;
}

const MARQUEE_ROW_1: Array<{ label: string; icon: TechIconKey }> = [
  { label: "Python 3.13", icon: "python" },
  { label: "NumPy & Pandas", icon: "pandas" },
  { label: "SQLite Studio", icon: "sqlite" },
  { label: "DuckDB OLAP", icon: "duckdb" },
  { label: "Polars Big Data", icon: "polars" },
  { label: "Scikit Learn", icon: "sklearn" },
  { label: "XGBoost", icon: "xgboost" },
  { label: "LightGBM", icon: "lightgbm" },
  { label: "CatBoost", icon: "catboost" },
  { label: "Optuna Tuning", icon: "optuna" },
  { label: "SHAP Explainability", icon: "shap" },
  { label: "OOF Target Encoding", icon: "oof" },
  { label: "Tabular Deep Learning", icon: "tabular-dl" },
];

const MARQUEE_ROW_2: Array<{ label: string; icon: TechIconKey }> = [
  { label: "Pengolahan Citra Digital", icon: "opencv" },
  { label: "CLAHE & Canny", icon: "canny" },
  { label: "HOG & SVM", icon: "hog" },
  { label: "PyTorch CNN", icon: "pytorch" },
  { label: "ResNet & ViT", icon: "vit" },
  { label: "Transformer NLP", icon: "transformer" },
  { label: "Embeddings & RAG", icon: "rag" },
  { label: "Fine Tuning LoRA", icon: "lora" },
  { label: "AI Agents", icon: "agents" },
  { label: "FastAPI & ONNX", icon: "fastapi" },
  { label: "Docker GPU RTX", icon: "docker" },
  { label: "Hugging Face Spaces", icon: "huggingface" },
  { label: "MLOps Drift PSI", icon: "mlops" },
];

const PAIN_POINTS = [
  {
    id: "terpencar",
    label: "Materi Terpencar & Bingung Mulai",
    pain: "Loncat antar puluhan video dan artikel membuat kamu sering mengulang dasar tanpa tahu progres nyata.",
    solutionTitle: "Kurikulum 57 Minggu Runtut dari Nol",
    solution:
      "Semua urutan belajar sudah tersusun dari Minggu 01 sampai Minggu 57, lengkap dengan penjelasan 4 lapis, checklist mingguan, dan kuis koreksi langsung.",
    metric: "57 Minggu + 470 Kuis",
    target: "/kurikulum",
  },
  {
    id: "tanpa-praktik",
    label: "Cuma Nonton, Jarang Praktik Kode",
    pain: "Paham saat menonton tutorial, tapi langsung bingung begitu membuka editor kode kosong.",
    solutionTitle: "Workspace Interaktif & 38 Notebook Siap Jalan",
    solution:
      "Buat folder proyek dan file .ipynb sendiri di Workspace, jalankan kode Python, SQLite, hingga DuckDB langsung di browser tanpa ribet pindah aplikasi.",
    metric: "38 Notebook + 30 SQL",
    target: "/workspace",
  },
  {
    id: "mentok-error",
    label: "Mentok Error & Tidak Ada Mentor",
    pain: "Satu pesan error traceback bisa membuang waktu berjam jam dan bikin malas melanjutkan belajar.",
    solutionTitle: "AI Tutor 5 Lapis Anti Macet + Histori Sesi",
    solution:
      "Tanya AI Tutor langsung dalam mode Guide, Tulis Kode, atau Debug Error. Sesi chat tersimpan rapi per akun agar kamu bisa melanjutkan diskusi kapan saja.",
    metric: "Router AI 5 Lapis",
    target: "/ai-tutor",
  },
  {
    id: "rumus-kode",
    label: "Bingung Hubungan Rumus ke Sintaks",
    pain: "Tahu rumus matematika di buku, tapi tidak paham bagaimana rumus itu berubah menjadi kode Python.",
    solutionTitle: "Ensiklopedia Algoritma KaTeX + Peta Simbol",
    solution:
      "Setiap algoritma menampilkan persamaan matematika KaTeX yang rapi, tabel pemetaan simbol rumus ke baris sintaks Python, dan kode yang bisa langsung dijalankan.",
    metric: "14 Algoritma + Rumus",
    target: "/algoritma",
  },
  {
    id: "setup-ribet",
    label: "Laptop Lemah / Ribet Setup GPU",
    pain: "Instalasi environment Python, CUDA, dan library sering bentrok sebelum sempat melatih model pertama.",
    solutionTitle: "Klaster Cloud 2 Node + Cadangan Browser WASM",
    solution:
      "Begitu masuk Workspace, eksekusi otomatis memakai klaster Cloud 2 Node Round Robin atau Browser WASM, dan bisa terhubung otomatis ke Docker GPU RTX lokalmu.",
    metric: "2 Node Cloud + RTX",
    target: "/bigdata",
  },
  {
    id: "naik-level",
    label: "Ingin Lanjut ke PCD, CV, DL & LLM",
    pain: "Kebanyakan kursus berhenti di regresi linear dan tidak membahas pengolahan citra, PyTorch, maupun RAG.",
    solutionTitle: "Jalur Lanjutan PCD, Computer Vision, DL & AI",
    solution:
      "Pelajari langkah demi langkah dari akuisisi citra, filter CLAHE/Canny, PyTorch CNN, hingga Transformer, RAG, Fine Tuning LoRA, dan MLOps produksi.",
    metric: "Fase 14 s.d. 20",
    target: "/ai-ml-mastery",
  },
];

const DEMO_QUIZZES = [
  {
    q: "Mengapa StandardScaler wajib di fit hanya pada data latih (X_train), bukan pada seluruh dataset?",
    options: [
      "Supaya ukuran file model menjadi lebih kecil",
      "Untuk mencegah kebocoran informasi statistik dari data uji (data leakage)",
      "Karena Scikit Learn tidak menerima data uji berbentuk DataFrame",
    ],
    answer: 1,
    explain:
      "Menghitung rata rata dan simpangan baku pada data uji membocorkan distribusi masa depan ke model, sehingga skor validasi terlihat palsu tinggi.",
  },
  {
    q: "Di SQL, klausa mana yang dipakai untuk menyaring hasil agregasi seperti SUM(total) > 100000?",
    options: ["WHERE", "HAVING", "ORDER BY"],
    answer: 1,
    explain:
      "WHERE menyaring baris sebelum pengelompokan GROUP BY, sedangkan HAVING menyaring hasil fungsi agregasi setelah GROUP BY.",
  },
  {
    q: "Pada dataset transaksi penipuan dengan rasio kelas positif 1%, metrik mana yang paling jujur?",
    options: ["Accuracy saja", "PR AUC dan F1 Score pada kelas minoritas", "Mean Squared Error"],
    answer: 1,
    explain:
      "Model yang menebak semua transaksi normal tetap mendapat Accuracy 99%. PR AUC dan F1 fokus mengukur ketepatan menangkap kelas minoritas.",
  },
];

const FORMULA_PREVIEWS = [
  {
    id: "ridge",
    name: "Ridge Regression (L2)",
    formula: "Loss = (1/n) * sum((yi - y_hat_i)^2) + alpha * sum(wj^2)",
    python: `from sklearn.linear_model import Ridge\nmodel = Ridge(alpha=1.0)\nmodel.fit(X_train, y_train)\npreds = model.predict(X_val)`,
    note: "Penalti alpha * sum(wj^2) mengecilkan bobot berlebih agar model tidak overfit saat fitur saling berkorelasi.",
  },
  {
    id: "logloss",
    name: "Binary Cross Entropy",
    formula: "BCE = -(1/n) * sum(y * log(p) + (1 - y) * log(1 - p))",
    python: `from sklearn.metrics import log_loss\nprob = model.predict_proba(X_val)[:, 1]\nscore = log_loss(y_val, prob)\nprint(f"Log Loss: {score:.4f}")`,
    note: "Memberi penalti sangat besar saat model terlalu percaya diri namun tebakannya salah.",
  },
  {
    id: "cosine",
    name: "Cosine Similarity (RAG)",
    formula: "cos(a, b) = (a . b) / (||a|| * ||b||)",
    python: `import numpy as np\nsim = np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))\nprint(f"Kemiripan vektor: {sim:.4f}")`,
    note: "Mengukur kemiripan arah dua vektor embedding dokumen untuk pencarian semantik RAG.",
  },
];

const SQL_PREVIEWS = [
  {
    id: "top-cat",
    label: "Top Kategori",
    query: `SELECT kategori, COUNT(*) AS transaksi, SUM(omzet) AS total_omzet\nFROM penjualan\nGROUP BY kategori\nORDER BY total_omzet DESC;`,
    cols: ["kategori", "transaksi", "total_omzet"],
    rows: [
      ["Elektronik", "412", "Rp 184.500.000"],
      ["Komputer", "289", "Rp 142.800.000"],
      ["Aksesoris", "635", "Rp 68.250.000"],
    ],
  },
  {
    id: "window",
    label: "Window Rank",
    query: `SELECT kota, produk, omzet,\n       RANK() OVER (PARTITION BY kota ORDER BY omzet DESC) AS peringkat\nFROM ringkasan_toko;`,
    cols: ["kota", "produk", "omzet", "peringkat"],
    rows: [
      ["Surabaya", "Laptop RTX", "Rp 48.000.000", "1"],
      ["Surabaya", "Monitor 4K", "Rp 21.500.000", "2"],
      ["Jakarta", "Workstation", "Rp 64.200.000", "1"],
    ],
  },
  {
    id: "duckdb",
    label: "DuckDB Parquet",
    query: `SELECT bulan, AVG(durasi_menit) AS rata_belajar, COUNT(DISTINCT user_id) AS aktif\nFROM 'events_bigdata.parquet'\nGROUP BY bulan ORDER BY bulan;`,
    cols: ["bulan", "rata_belajar", "aktif"],
    rows: [
      ["2026 10", "52.4 mnt", "1.240"],
      ["2026 11", "61.8 mnt", "1.895"],
      ["2026 12", "74.2 mnt", "2.610"],
    ],
  },
];

const USAGE_STEPS = [
  {
    id: "step-1",
    num: "01",
    title: "Daftar / Masuk Akun",
    short: "Buat akun agar progres belajar, kuis, dan riwayat chat tersimpan khusus milikmu.",
    detail:
      "Klik tombol Daftar atau Masuk di navbar atas. Begitu kamu login, tombol login di navbar otomatis berganti menjadi tombol Workspace untuk masuk ke ruang belajar pribadimu.",
    targetPath: "/auth?mode=signup",
    ctaLoggedOut: "Daftar Akun",
    ctaLoggedIn: "Kelola Akun Aktif",
    icon: LogIn,
  },
  {
    id: "step-2",
    num: "02",
    title: "Buka Workspace & File Baru",
    short: "Buat folder proyek baru, pilih template .ipynb, atau jalankan 38 notebook siap pakai.",
    detail:
      "Di dalam Workspace, kamu dapat membuat direktori baru, membuat notebook .ipynb dari 5 template (ML, EDA, PCD, DL PyTorch, Kosong), serta menjalankan kode Python secara interaktif.",
    targetPath: "/workspace",
    ctaLoggedOut: "Masuk untuk Buka Workspace",
    ctaLoggedIn: "Buka Workspace",
    icon: FolderGit2,
  },
  {
    id: "step-3",
    num: "03",
    title: "Ikuti Kurikulum 57 Minggu",
    short: "Pelajari materi 4 lapis, lengkapi checklist, dan jawab 5 kuis koreksi langsung.",
    detail:
      "Mulai dari Minggu 01 dan lanjut bertahap. Tiap pertemuan dilengkapi definisi, analogi, fungsi, contoh sintaks, serta kuis pilihan ganda berpenanda hijau atau merah lengkap dengan pembahasan.",
    targetPath: "/kurikulum",
    ctaLoggedOut: "Masuk untuk Buka Kurikulum",
    ctaLoggedIn: "Buka Kurikulum 57 Minggu",
    icon: GraduationCap,
  },
  {
    id: "step-4",
    num: "04",
    title: "Latihan SQL, Rumus, & Lomba",
    short: "Auto grader SQLite/DuckDB, peta rumus KaTeX ke Python, dan Leaderboard CSV instan.",
    detail:
      "Kerjakan 30 tantangan SQL berpenilaian otomatis, pahami hubungan rumus statistika ke sintaks Python di halaman Algoritma, lalu evaluasi prediksi CSV di Arena Lomba di bawah 5 milidetik.",
    targetPath: "/sql",
    ctaLoggedOut: "Masuk untuk Latihan SQL",
    ctaLoggedIn: "Buka SQL Studio",
    icon: Database,
  },
  {
    id: "step-5",
    num: "05",
    title: "Tanya AI Tutor & Bot WA",
    short: "Router AI gratis 5 lapis anti macet dengan histori sesi chat yang tersimpan rapi.",
    detail:
      "Saat menemui error kode atau butuh penjelasan konsep, gunakan AI Tutor (Mode Guide, Tulis Kode, atau Debug Error). Setiap sesi percakapan dinamai otomatis dan tetap tersimpan saat kamu kembali.",
    targetPath: "/ai-tutor",
    ctaLoggedOut: "Masuk untuk Tanya AI Tutor",
    ctaLoggedIn: "Buka AI Tutor",
    icon: Bot,
  },
];

type ModuleCategory = "semua" | "workspace" | "tabular" | "cvdl" | "aimlops";

const CATEGORY_TABS: Array<{ id: ModuleCategory; label: string }> = [
  { id: "semua", label: "Semua Modul" },
  { id: "workspace", label: "Workspace & SQL" },
  { id: "tabular", label: "ML & Tabular" },
  { id: "cvdl", label: "PCD, CV & DL" },
  { id: "aimlops", label: "AI, MLOps & Lomba" },
];

const ROADMAP_PHASES = [
  {
    id: "fase-1",
    phase: "Fase 01",
    weeks: "Minggu 01 s.d. 14",
    title: "Fondasi Python, EDA, & SQL",
    desc: "Sintaks Python inti, NumPy, Pandas, visualisasi Matplotlib/Seaborn, pembersihan data, serta SQLite & DuckDB SQL Studio.",
    badge: "Pemula",
    highlights: [
      "M01 s.d. M04: Python dasar, struktur data, NumPy, dan manipulasi Pandas",
      "M05 s.d. M09: EDA visual, distribusi, outlier, dan pembersihan dataset nyata",
      "M10 s.d. M14: SQLite, Join, Window Function, CTE, dan 30 auto grader SQL",
    ],
  },
  {
    id: "fase-2",
    phase: "Fase 02",
    weeks: "Minggu 15 s.d. 30",
    title: "Statistika, ML Klasik, & Tabular",
    desc: "Persamaan statistika ke Python, Scikit Learn, XGBoost, LightGBM, CatBoost, Optuna, SHAP, OOF Target Encoding, dan Tabular DL.",
    badge: "Menengah",
    highlights: [
      "M15 s.d. M19: Probabilitas, uji hipotesis, regresi, klasifikasi, dan metrik bisnis",
      "M20 s.d. M25: Feature engineering, Cross Validation anti bocor, dan imbalanced data",
      "M26 s.d. M30: XGBoost, LightGBM, CatBoost, Optuna, SHAP, serta Tabular Deep Learning",
    ],
  },
  {
    id: "fase-3",
    phase: "Fase 03",
    weeks: "Minggu 31 s.d. 44",
    title: "Big Data, Arena Lomba, & MLOps",
    desc: "Polars, Parquet, DuckDB jutaan baris, akselerasi GPU RTX, simulasi lomba tabular, kemasan FastAPI/Docker, dan HF Spaces.",
    badge: "Mahir",
    highlights: [
      "M31 s.d. M35: Polars vs Pandas, format Parquet, DuckDB OLAP jutaan baris",
      "M36 s.d. M39: Simulasi lomba DS, ensembling OOF, dan evaluasi CSV leaderboard",
      "M40 s.d. M44: Kemasan ONNX/Joblib, FastAPI, Docker, CI/CD, Drift PSI, dan HF Spaces",
    ],
  },
  {
    id: "fase-4",
    phase: "Fase 04",
    weeks: "Minggu 45 s.d. 57",
    title: "PCD, Computer Vision, DL, & LLM",
    desc: "Akuisisi citra, CLAHE/Canny/HOG, PyTorch CNN & Transfer Learning, Transformer, RAG, Fine Tuning LoRA, hingga AI Agents.",
    badge: "Full Maxing",
    highlights: [
      "M45 s.d. M48: Pengolahan Citra Digital (akuisisi, histogram, filter, Canny, morfologi)",
      "M49 s.d. M52: PyTorch Tensor, Autograd, CNN, ResNet/ViT, dan segmentasi citra",
      "M53 s.d. M57: NLP Transformer, Embeddings, RAG, Fine Tuning LoRA, dan AI Agents",
    ],
  },
];

const FAQ_ITEMS = [
  {
    q: "Apakah ZAA'DS sepenuhnya gratis dan open source?",
    a: "Ya, seluruh kurikulum 57 minggu, 38 notebook, 21 dataset, 30 auto grader SQL, 470 kuis, dan AI Tutor gratis bisa dipakai penuh tanpa biaya langganan. Kode sumbernya juga terbuka dengan lisensi MIT di GitHub.",
  },
  {
    q: "Kenapa perlu daftar atau masuk akun dulu sebelum masuk Workspace?",
    a: "Supaya progres belajar mingguan, skor kuis, file folder proyek di Workspace, serta riwayat sesi chat AI Tutor tersimpan terpisah khusus untuk akunmu sendiri dan tidak tercampur dengan pengguna lain.",
  },
  {
    q: "Apakah saya harus install Docker atau punya GPU untuk mulai belajar?",
    a: "Tidak wajib. Saat kamu masuk Workspace, web otomatis tersambung ke klaster Cloud Backend 2 Node (Round Robin) dan memiliki cadangan Pyodide Browser WASM. Jika kamu punya laptop berGPU RTX, kamu juga bisa menyalakan Docker lokal kapan saja.",
  },
  {
    q: "Bagaimana jika server AI gratis sedang padat atau terkena batas laju?",
    a: "ZAA'DS memakai router AI 5 lapis yang langsung melakukan rotasi otomatis antar puluhan model gratis dan cadangan lintas server tanpa jeda panjang, ditambah sintetis rujukan materi lokal agar jawaban tetap muncul.",
  },
  {
    q: "Apakah saya bisa membuat notebook dan folder proyek sendiri di dalam web?",
    a: "Bisa. Setelah masuk ke Workspace, buka menu Workspace & File Baru untuk membuat folder proyek baru, membuat notebook .ipynb dari 5 template siap pakai, dan langsung menjalankan kodenya.",
  },
];

function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    let raf = 0;
    const duration = 900;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return (
    <span>
      {val}
      {suffix}
    </span>
  );
}

export function LandingInteractive({ stats }: { stats: LandingStats }) {
  const [scrollPct, setScrollPct] = useState(0);
  const [activePainId, setActivePainId] = useState(PAIN_POINTS[0].id);
  const [playgroundTab, setPlaygroundTab] = useState<"quiz" | "formula" | "sql">("quiz");
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [activeFormulaId, setActiveFormulaId] = useState(FORMULA_PREVIEWS[0].id);
  const [activeSqlId, setActiveSqlId] = useState(SQL_PREVIEWS[0].id);
  const [activeStepId, setActiveStepId] = useState(USAGE_STEPS[0].id);
  const [activeCategory, setActiveCategory] = useState<ModuleCategory>("semua");
  const [activePhaseId, setActivePhaseId] = useState(ROADMAP_PHASES[0].id);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const sync = () => setAuthUser(getStoredUser());
    sync();
    window.addEventListener(AUTH_CHANGE_EVENT, sync);
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, sync);
  }, []);

  // Progress bar scroll halus di bagian paling atas layar
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = Math.max(1, doc.scrollHeight - window.innerHeight);
      setScrollPct(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll reveal halus untuk setiap bagian landing page
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".zaa-reveal"));
    if (typeof IntersectionObserver === "undefined") {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const resolveHref = (targetPath: string) => {
    if (targetPath.startsWith("/auth")) return targetPath;
    if (authUser) return targetPath;
    return `/auth?next=${encodeURIComponent(targetPath)}`;
  };

  const activePain = PAIN_POINTS.find((p) => p.id === activePainId) || PAIN_POINTS[0];
  const activeFormula = FORMULA_PREVIEWS.find((f) => f.id === activeFormulaId) || FORMULA_PREVIEWS[0];
  const activeSql = SQL_PREVIEWS.find((s) => s.id === activeSqlId) || SQL_PREVIEWS[0];
  const activeStep = USAGE_STEPS.find((s) => s.id === activeStepId) || USAGE_STEPS[0];
  const ActiveIcon = activeStep.icon;
  const activePhase = ROADMAP_PHASES.find((p) => p.id === activePhaseId) || ROADMAP_PHASES[0];

  const quizAnsweredCount = Object.keys(quizAnswers).length;
  const quizCorrectCount = DEMO_QUIZZES.reduce(
    (acc, q, idx) => acc + (quizAnswers[idx] === q.answer ? 1 : 0),
    0
  );

  const allModules: Array<{
    title: string;
    desc: string;
    href: string;
    badge: string;
    category: ModuleCategory;
    icon: typeof FolderGit2;
  }> = [
    {
      title: "Workspace & File Baru",
      desc: "Buat folder proyek sendiri, notebook .ipynb baru dari 5 template, dan jalankan eksperimen kode.",
      href: "/workspace",
      badge: "5 Template",
      category: "workspace",
      icon: FolderGit2,
    },
    {
      title: `Notebook Lab (${stats.notebooks})`,
      desc: "22 wajib, 6 opsional, dan 10 lanjutan (GBDT, Tabular DL, PCD, CNN, RAG, LoRA) langsung jalan.",
      href: "/notebook",
      badge: `${stats.notebooks} Notebook`,
      category: "workspace",
      icon: Code2,
    },
    {
      title: "SQL Studio & Big Data",
      desc: "Editor SQLite & DuckDB interaktif dengan 20 query referensi Q01 sampai Q20 dan 30 auto grader.",
      href: "/sql",
      badge: `${stats.sqlChallenges} Tantangan`,
      category: "workspace",
      icon: Database,
    },
    {
      title: `Algoritma (${stats.algorithms}) & Rumus`,
      desc: "Persamaan matematika KaTeX lengkap dengan peta setiap simbol rumus ke sintaks Python.",
      href: "/algoritma",
      badge: "KaTeX + Kode",
      category: "tabular",
      icon: Brain,
    },
    {
      title: "Kurikulum 57 Minggu",
      desc: "Materi runtut 1 tahun penuh dilengkapi checklist harian, refleksi, dan 285 kuis pertemuan.",
      href: "/kurikulum",
      badge: `${stats.meetings} Minggu`,
      category: "tabular",
      icon: GraduationCap,
    },
    {
      title: "PCD, Computer Vision & DL",
      desc: "Langkah demi langkah Pengolahan Citra Digital (akuisisi, CLAHE, Canny, HOG) sampai PyTorch CNN.",
      href: "/ai-ml-mastery",
      badge: "Citra + PyTorch",
      category: "cvdl",
      icon: Layers,
    },
    {
      title: "Arena Lomba & 12 Kasus",
      desc: "Evaluasi submission CSV instan di bawah 5 ms, papan peringkat pribadi, dan latihan interview.",
      href: "/kasus",
      badge: "Leaderboard",
      category: "aimlops",
      icon: Trophy,
    },
    {
      title: "MLOps, Big Data & AI Tutor",
      desc: "Packaging model ke FastAPI, Docker, HF Spaces, ditambah AI Tutor 5 lapis yang menyimpan sesi chat.",
      href: "/mlops",
      badge: "Produksi + AI",
      category: "aimlops",
      icon: Server,
    },
  ];

  const visibleModules =
    activeCategory === "semua"
      ? allModules
      : allModules.filter((m) => m.category === activeCategory);

  return (
    <div className="space-y-14 pb-12">
      {/* Scroll Progress Indicator Bar */}
      <div className="pointer-events-none fixed left-0 top-0 z-50 h-0.5 w-full bg-transparent">
        <div
          className="h-full bg-[var(--accent)] transition-[width] duration-150 ease-out"
          style={{ width: `${scrollPct}%` }}
        />
      </div>

      {/* 1. Hero Section: Instant 0ms LCP Paint + Animated Counters + Three.js PowerShell Workbench */}
      <section className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-8 lg:grid lg:grid-cols-12 lg:items-center lg:gap-7">
        <div
          aria-hidden="true"
          className="zaa-drift-slow pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[var(--accent)]/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="zaa-drift-delay pointer-events-none absolute -bottom-28 -left-24 h-64 w-64 rounded-full bg-[var(--accent)]/8 blur-3xl"
        />

        <div className="relative z-10 space-y-4 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-3 py-1 text-xs font-semibold text-[var(--accent)]">
              <span className="zaa-halo h-2 w-2 rounded-full bg-[var(--accent)]" />
              <Terminal className="h-3.5 w-3.5" />
              <span>ZAA&apos;DS · From Beginner to Advanced</span>
            </span>
            <span className="zaa-drift-slow hidden items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono text-[10px] text-[var(--text-secondary)] sm:inline-flex">
              <Cpu className="h-3 w-3 text-[var(--accent)]" />
              <span>2 Node Cloud + RTX Local</span>
            </span>
          </div>

          <h1 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            Belajar Data Science & AI Lebih Terarah, Langsung Praktik dalam Satu Workbench
          </h1>

          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Bangun kebiasaan praktik nyata dari nol sampai mahir. Masuk ke akun pribadimu, lalu akses Workspace lengkap berisi kurikulum 57 minggu, 38 notebook interaktif, SQL Studio, Tabular ML, Pengolahan Citra Digital, Computer Vision, Deep Learning, dan AI Tutor gratis.
          </p>

          <div className="flex flex-wrap gap-2.5 pt-1">
            {authUser ? (
              <>
                <Link
                  href="/workspace"
                  className="zaa-sheen-btn inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <FolderGit2 className="h-4 w-4" />
                  <span>Masuk ke Workspace</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#coba-interaktif"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm font-semibold transition hover:-translate-y-0.5 hover:border-[var(--accent)]"
                >
                  <Play className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>Coba Simulasi</span>
                </a>
              </>
            ) : (
              <>
                <Link
                  href="/auth?mode=signup"
                  className="zaa-sheen-btn inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Daftar Akun</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/auth"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm font-semibold transition hover:-translate-y-0.5 hover:border-[var(--accent)]"
                >
                  <LogIn className="h-4 w-4 text-[var(--accent)]" />
                  <span>Masuk</span>
                </Link>
              </>
            )}
          </div>

          {/* Count Up Stat Cards (Instant Paint, Zero LCP Delay) */}
          <div className="grid grid-cols-2 gap-2.5 pt-2 sm:grid-cols-4">
            {[
              { v: stats.meetings, s: "", l: "Minggu" },
              { v: stats.notebooks, s: "", l: "Notebook" },
              { v: stats.quizzes, s: "+", l: "Kuis Instan" },
              { v: stats.datasets, s: "", l: "Dataset" },
            ].map((m) => (
              <div
                key={m.l}
                className="group rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 transition duration-300 hover:-translate-y-0.5 hover:border-[var(--accent)]/70"
              >
                <p className="font-mono text-lg font-bold text-[var(--accent)]">
                  <AnimatedCounter target={m.v} suffix={m.s} />
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">{m.l}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 mt-6 lg:col-span-6 lg:mt-0">
          <PowerShellThreeHero />
        </div>
      </section>

      {/* 2. Dual Row Smooth Infinite Skill Marquee (Logo Brand + Pause on Hover) */}
      <section aria-label="Teknologi dan materi ZAA'DS" className="zaa-reveal zaa-marquee-wrap space-y-2.5 overflow-hidden py-1">
        <div className="relative overflow-hidden">
          <div className="zaa-marquee-track gap-2.5">
            {[...MARQUEE_ROW_1, ...MARQUEE_ROW_1].map((tag, idx) => (
              <span
                key={`r1-${idx}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] shadow-xs transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <TechBrandIcon icon={tag.icon} />
                <span>{tag.label}</span>
              </span>
            ))}
          </div>
        </div>
        <div className="relative overflow-hidden">
          <div className="zaa-marquee-track-reverse gap-2.5">
            {[...MARQUEE_ROW_2, ...MARQUEE_ROW_2].map((tag, idx) => (
              <span
                key={`r2-${idx}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <TechBrandIcon icon={tag.icon} />
                <span>{tag.label}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Habitutor Style Interactive Problem -> Solution Switcher (Tampil di Tablet & Desktop, Disembunyikan di Mobile) */}
      <section id="tentang" className="zaa-reveal hidden scroll-mt-20 space-y-5 md:block">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              Diagnosa Belajar Interaktif
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">
              Klik Masalah Belajar yang Kamu Rasakan, Lihat Solusinya di ZAA&apos;DS
            </h2>
          </div>
          <span className="text-xs text-[var(--text-secondary)]">Pilih salah satu kendala di bawah</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {PAIN_POINTS.map((p) => {
            const active = p.id === activePainId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setActivePainId(p.id)}
                className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  active
                    ? "-translate-y-0.5 border-[var(--accent)] bg-[var(--accent)] text-white shadow-md"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:-translate-y-0.5 hover:border-[var(--accent)]/60 hover:text-[var(--text-primary)]"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div
          key={activePain.id}
          className="zaa-pop grid grid-cols-1 gap-4 rounded-2xl border border-[var(--accent)]/35 bg-[var(--bg-surface)] p-5 shadow-sm lg:grid-cols-12"
        >
          <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 lg:col-span-5">
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-red-500">
              <XCircle className="h-3.5 w-3.5" />
              Kendala Umum
            </p>
            <h3 className="mt-2 text-sm font-bold">{activePain.label}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">{activePain.pain}</p>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/8 p-4 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-[var(--accent)]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Solusi ZAA&apos;DS
                </p>
                <span className="rounded-full bg-[var(--accent)]/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[var(--accent)]">
                  {activePain.metric}
                </span>
              </div>
              <h3 className="mt-2 text-base font-bold">{activePain.solutionTitle}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">{activePain.solution}</p>
            </div>
            <div className="mt-4">
              <Link
                href={resolveHref(activePain.target)}
                className="zaa-sheen-btn inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition hover:opacity-95"
              >
                <span>{authUser ? "Buka Langsung di Workspace" : "Masuk untuk Mencoba"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Mini Interactive Playground right on Landing (Kuis Instan / Rumus ke Python / SQL Preview) */}
      <section id="coba-interaktif" className="zaa-reveal zaa-section-lazy scroll-mt-20 space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              Simulasi Langsung di Landing
            </p>
            <h2 className="mt-0.5 text-xl font-bold tracking-tight sm:text-2xl">
              Rasakan Interaktivitas ZAA&apos;DS Sebelum Masuk Workspace
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
            {(
              [
                ["quiz", "Kuis Instan (3 Soal)"],
                ["formula", "Rumus ke Python"],
                ["sql", "Preview SQL"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setPlaygroundTab(id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  playgroundTab === id
                    ? "bg-[var(--accent)] text-white shadow-xs"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab A: Mini Quiz Interaktif Hijau/Merah + Pembahasan */}
        {playgroundTab === "quiz" && (
          <div className="zaa-pop space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold">
                  Skor Simulasi:{" "}
                  <span className="font-mono text-[var(--accent)]">
                    {quizCorrectCount}/{DEMO_QUIZZES.length}
                  </span>
                </span>
                <span className="text-[var(--text-secondary)]">
                  ({quizAnsweredCount} dari {DEMO_QUIZZES.length} dijawab)
                </span>
              </div>
              {quizAnsweredCount > 0 && (
                <button
                  type="button"
                  onClick={() => setQuizAnswers({})}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)] hover:border-[var(--accent)] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Ulangi</span>
                </button>
              )}
            </div>

            <div className="h-1.5 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                style={{ width: `${(quizAnsweredCount / DEMO_QUIZZES.length) * 100}%` }}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
              {DEMO_QUIZZES.map((item, qIdx) => {
                const picked = quizAnswers[qIdx];
                const answered = picked !== undefined;
                return (
                  <div
                    key={item.q}
                    className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
                  >
                    <div>
                      <p className="font-mono text-[10px] font-bold uppercase text-[var(--accent)]">
                        Soal 0{qIdx + 1}
                      </p>
                      <p className="mt-1 text-xs font-semibold leading-relaxed">{item.q}</p>
                      <div className="mt-3 space-y-1.5">
                        {item.options.map((opt, oIdx) => {
                          const isSelected = picked === oIdx;
                          const isCorrect = oIdx === item.answer;
                          let cls =
                            "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)]";
                          if (answered) {
                            if (isCorrect) {
                              cls =
                                "border-emerald-600 bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 font-semibold";
                            } else if (isSelected) {
                              cls =
                                "border-red-500 bg-red-500/15 text-red-700 dark:text-red-300 font-semibold";
                            } else {
                              cls = "border-[var(--border-subtle)] bg-[var(--bg-surface)] opacity-60";
                            }
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                              className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-[11px] transition cursor-pointer ${cls}`}
                            >
                              <span>{opt}</span>
                              {answered && isCorrect && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />}
                              {answered && isSelected && !isCorrect && (
                                <XCircle className="h-3.5 w-3.5 shrink-0 text-red-500" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {answered && (
                      <div className="zaa-pop mt-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                        <span className="font-semibold text-[var(--text-primary)]">Pembahasan: </span>
                        {item.explain}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab B: Peta Rumus Statistika -> Python */}
        {playgroundTab === "formula" && (
          <div className="zaa-pop space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="flex flex-wrap gap-2">
              {FORMULA_PREVIEWS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActiveFormulaId(f.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    activeFormulaId === f.id
                      ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                      : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent)]"
                  }`}
                >
                  {f.name}
                </button>
              ))}
            </div>

            <div key={activeFormula.id} className="zaa-pop grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                <p className="font-mono text-[11px] font-bold uppercase text-[var(--accent)]">Persamaan Inti</p>
                <p className="mt-3 overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 font-mono text-xs font-semibold">
                  {activeFormula.formula}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">{activeFormula.note}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[#0f172a] p-4 text-slate-100">
                <p className="font-mono text-[11px] font-bold uppercase text-emerald-400">Implementasi Python</p>
                <pre className="mt-2.5 overflow-x-auto font-mono text-xs leading-relaxed text-slate-200">
                  <code>{activeFormula.python}</code>
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* Tab C: Preview SQL Interaktif */}
        {playgroundTab === "sql" && (
          <div className="zaa-pop space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="flex flex-wrap gap-2">
              {SQL_PREVIEWS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveSqlId(s.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    activeSqlId === s.id
                      ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                      : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent)]"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div key={activeSql.id} className="zaa-pop grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[#0f172a] p-4 text-slate-100">
                <p className="font-mono text-[11px] font-bold uppercase text-emerald-400">Query SQL</p>
                <pre className="mt-2.5 overflow-x-auto font-mono text-xs leading-relaxed text-slate-200">
                  <code>{activeSql.query}</code>
                </pre>
              </div>
              <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                <p className="mb-2.5 font-mono text-[11px] font-bold uppercase text-[var(--accent)]">
                  Output Tabel (Instan)
                </p>
                <table className="w-full text-left font-mono text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                      {activeSql.cols.map((c) => (
                        <th key={c} className="py-1.5 pr-3 font-semibold">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {activeSql.rows.map((r, rIdx) => (
                      <tr key={rIdx}>
                        {r.map((cell, cIdx) => (
                          <td key={cIdx} className="py-1.5 pr-3">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 5. Interactive Cara Penggunaan Cards */}
      <section id="cara-pakai" className="zaa-reveal zaa-section-lazy scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="inline-flex items-center gap-1 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              Alur Penggunaan
            </p>
            <h2 className="mt-0.5 text-xl font-bold tracking-tight sm:text-2xl">
              Cara Pakai ZAA&apos;DS dalam 5 Langkah Sederhana
            </h2>
          </div>
          <span className="text-xs text-[var(--text-secondary)]">Klik tiap kartu untuk melihat detail alurnya</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {USAGE_STEPS.map((s, idx) => {
            const Icon = s.icon;
            const selected = s.id === activeStepId;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveStepId(s.id)}
                style={{ transitionDelay: `${idx * 65}ms` }}
                className={`zaa-reveal-item group flex flex-col justify-between rounded-xl border p-4 text-left transition-all duration-300 cursor-pointer ${
                  selected
                    ? "-translate-y-1 border-[var(--accent)] bg-[var(--accent)]/10 shadow-md"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:-translate-y-0.5 hover:border-[var(--accent)]/60 hover:shadow-sm"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[var(--accent)]">Langkah {s.num}</span>
                    <Icon
                      className={`h-4 w-4 transition-transform duration-300 ${
                        selected ? "scale-110 text-[var(--accent)]" : "text-[var(--text-secondary)] group-hover:text-[var(--accent)]"
                      }`}
                    />
                  </div>
                  <h3 className="mt-2 text-sm font-bold">{s.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{s.short}</p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--accent)]">
                  {selected ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Aktif</span>
                    </>
                  ) : (
                    <span>Pilih langkah</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <div
          key={activeStep.id}
          className="zaa-pop flex flex-col justify-between gap-4 rounded-2xl border border-[var(--accent)]/35 bg-[var(--bg-surface)] p-5 shadow-sm sm:flex-row sm:items-center"
        >
          <div className="flex max-w-3xl items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
              <ActiveIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-xs font-bold text-[var(--accent)]">
                Langkah {activeStep.num} · {activeStep.title}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">{activeStep.detail}</p>
            </div>
          </div>
          <Link
            href={resolveHref(activeStep.targetPath)}
            className="zaa-sheen-btn inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white transition hover:opacity-95"
          >
            <span>{authUser ? activeStep.ctaLoggedIn : activeStep.ctaLoggedOut}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* 6. Filterable Module Explorer */}
      <section id="modul" className="zaa-reveal zaa-section-lazy scroll-mt-20 space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              Ruang Praktik
            </p>
            <h2 className="mt-0.5 text-xl font-bold tracking-tight sm:text-2xl">
              Temukan Modul Belajar di Dalam Workspace
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORY_TABS.map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-[var(--accent)] text-white shadow-sm"
                      : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div key={activeCategory} className="zaa-pop grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {visibleModules.map((m) => {
            const Icon = m.icon;
            return (
              <Link
                key={m.href}
                href={resolveHref(m.href)}
                className="group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-all duration-300 hover:-translate-y-1.5 hover:border-[var(--accent)] hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)]/12 text-[var(--accent)] transition-transform duration-300 group-hover:scale-110">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-secondary)]">
                      {m.badge}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-bold group-hover:text-[var(--accent)]">{m.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{m.desc}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)]">
                  <span>{authUser ? "Buka di Workspace" : "Masuk untuk membuka"}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 7. Kurikulum Singkat Interaktif (4 Fase di Landing, Kurikulum Lengkap 57 Minggu Tetap di Workspace) */}
      <section id="kurikulum-singkat" className="zaa-reveal zaa-section-lazy scroll-mt-20 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              Kurikulum Singkat
            </p>
            <h2 className="mt-0.5 text-xl font-bold tracking-tight sm:text-2xl">
              Ringkasan 4 Fase Belajar dari Minggu 01 sampai Minggu 57
            </h2>
          </div>
          <span className="text-xs text-[var(--text-secondary)]">
            Klik fase untuk melihat rincian singkat materi
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {ROADMAP_PHASES.map((rp, idx) => {
            const selected = rp.id === activePhaseId;
            return (
              <button
                key={rp.id}
                type="button"
                onClick={() => setActivePhaseId(rp.id)}
                style={{ transitionDelay: `${idx * 75}ms` }}
                className={`zaa-reveal-item relative flex flex-col justify-between rounded-2xl border p-5 text-left transition-all duration-300 cursor-pointer ${
                  selected
                    ? "-translate-y-1 border-[var(--accent)] bg-[var(--accent)]/10 shadow-md"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:-translate-y-0.5 hover:border-[var(--accent)]/60"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[var(--accent)]">{rp.phase}</span>
                    <span className="rounded-full bg-[var(--accent)]/12 px-2 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
                      {rp.badge}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-[var(--text-secondary)]">{rp.weeks}</p>
                  <h3 className="mt-2.5 text-sm font-bold">{rp.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">{rp.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div
          key={activePhase.id}
          className="zaa-pop rounded-2xl border border-[var(--accent)]/35 bg-[var(--bg-surface)] p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-xs font-bold text-[var(--accent)]">
                {activePhase.phase} · {activePhase.weeks}
              </p>
              <h3 className="mt-0.5 text-sm font-bold">{activePhase.title}</h3>
            </div>
            <Link
              href={resolveHref("/kurikulum")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              <span>{authUser ? "Buka kurikulum lengkap di Workspace" : "Masuk untuk buka kurikulum lengkap"}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {activePhase.highlights.map((h) => (
              <li
                key={h}
                className="flex items-start gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs leading-relaxed text-[var(--text-secondary)]"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 8. FAQ Interaktif dengan Animasi Smooth Height */}
      <section id="faq" className="zaa-reveal zaa-section-lazy scroll-mt-20 space-y-4">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
            Frequently Asked Questions
          </p>
          <h2 className="mt-0.5 text-xl font-bold tracking-tight sm:text-2xl">
            Pertanyaan yang Sering Ditanyakan
          </h2>
        </div>

        <div className="space-y-2.5">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition hover:border-[var(--accent)]/50"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                >
                  <span className="text-sm font-semibold">{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform duration-300 ${
                      isOpen ? "rotate-180 text-[var(--accent)]" : ""
                    }`}
                  />
                </button>
                <div className="zaa-accordion-body" data-open={isOpen ? "true" : "false"}>
                  <div className="zaa-accordion-inner">
                    <div className="border-t border-[var(--border-subtle)] px-5 py-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {item.a}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 9. Bottom CTA Banner */}
      <section className="zaa-reveal relative overflow-hidden rounded-2xl border border-[var(--accent)]/35 bg-[var(--bg-surface)] p-6 text-center sm:p-10">
        <div
          aria-hidden="true"
          className="zaa-drift-slow pointer-events-none absolute -bottom-24 left-1/2 h-52 w-80 -translate-x-1/2 rounded-full bg-[var(--accent)]/12 blur-3xl"
        />
        <div className="relative z-10 mx-auto max-w-2xl space-y-3">
          <div className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)]/12 px-3 py-1 text-xs font-semibold text-[var(--accent)]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Open Source MIT · Akun Privat Per Pengguna</span>
          </div>
          <h2 className="text-xl font-extrabold tracking-tight sm:text-3xl">
            Siap Mulai Perjalanan Data Science & AI Kamu Hari Ini?
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {authUser
              ? `Selamat datang kembali, ${authUser.name.split(" ")[0]}. Lanjutkan latihanmu langsung di Workspace pribadi.`
              : "Buat akun dalam 15 detik, lalu langsung akses seluruh Workspace, 38 Notebook, SQL Studio, dan AI Tutor."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            {authUser ? (
              <Link
                href="/workspace"
                className="zaa-sheen-btn inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <FolderGit2 className="h-4 w-4" />
                <span>Masuk ke Workspace</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/auth?mode=signup"
                  className="zaa-sheen-btn inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Daftar Akun</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/auth"
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 py-3 text-sm font-semibold transition hover:border-[var(--accent)]"
                >
                  <LogIn className="h-4 w-4 text-[var(--accent)]" />
                  <span>Masuk</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
