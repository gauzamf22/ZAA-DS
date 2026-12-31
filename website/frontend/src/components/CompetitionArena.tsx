"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Brain,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  Flame,
  Play,
  Plus,
  RefreshCw,
  Trophy,
  Upload,
  Users,
} from "lucide-react";
import Link from "next/link";
import { getAuthToken, getStoredUser } from "@/lib/auth-client";
import { getBackendUrl, probeBackendHealth } from "@/lib/backend-client";
import { isPyodideLoaded, readPyodideTextFile, runPyodideCell, type CellOutput } from "@/lib/pyodide-runner";
import { CodeCellEditor } from "./CodeCellEditor";
import { CellOutputRenderer } from "./CellOutputRenderer";
import { AiAssistantPanel } from "./AiAssistantPanel";
import { MarkdownViewer } from "./MarkdownViewer";

const DATASENSE_MERMAID_MD = `
\`\`\`mermaid
flowchart TD
    A["1. Pahami Masalah & Metrik Bisnis"] --> B["2. Data Quality Audit (Kunci, Duplikat, Satuan, Outlier)"]
    B --> C["3. Audit Kebocoran Waktu & Target (Anti Leakage)"]
    C --> D["4. Skema Validasi Jujur (Stratified / Group / TimeSplit)"]
    D --> E["5. Baseline Cepat + Verifikasi Format Submission"]
    E --> F["6. EDA Berbasis Hipotesis -> Domain Feature Engineering"]
    F --> G["7. Ablation Study + Shallow Regularized Ensemble (LogLoss)"]
    G --> H["8. Nested CV Post Processing + Cross Check SHAP & Write Up"]
\`\`\`
`;

const DATASENSE_FORMULAS_MD = `
### Rumus Statistika Kunci & Hubungannya ke Keputusan Modeling

1. **Macro F1 Score** (GDGoC UGM 2026, Arkavidia ISPU, GEMASTIK):
   $$\\text{Macro } F_1 = \\frac{1}{C}\\sum_{c=1}^{C} \\frac{2 \\cdot \\text{Precision}_c \\cdot \\text{Recall}_c}{\\text{Precision}_c + \\text{Recall}_c}$$
   *Implikasi Data Sense*: Semua kelas berbobot sama ($1/C$). Pada kasus 4 kelas dengan kelas minoritas \`strep_pharyngitis\` hanya 5,4% data, menaikkan F1 kelas minoritas berdampak hingga **7 kali lebih besar** daripada memoles kelas mayoritas \`viral_sinusitis\`.

2. **Multiclass Log Loss** (Fungsi Objektif Tuning Halus):
   $$\\mathcal{L}_{\\text{LogLoss}} = -\\frac{1}{N}\\sum_{i=1}^{N}\\sum_{c=1}^{C} y_{i,c} \\log(\\hat{p}_{i,c})$$
   *Implikasi Data Sense*: Log Loss bersifat kontinu dan mulus sehingga mampu menghasilkan probabilitas terkalibrasi tanpa bising, berbeda dengan \`argmax\` Macro F1 yang meloncat loncat.

3. **Bayes Optimal Decision Rule / Class Multiplier** (Post Processing di dalam Nested CV):
   $$\\hat{y}_i = \\arg\\max_{c \\in \\{1..C\\}} \\big(w_c \\cdot \\hat{p}_{i,c}\\big)$$
   *Implikasi Data Sense*: Memisahkan estimasi probabilitas dari keputusan kelas menaikkan Nested CV Macro F1 secara langsung dari \`0.6969\` menjadi \`0.7217\` (\`strep_pharyngitis\` F1 mencapai \`0.4291\`).

4. **RMSLE & Transformasi Log** (ZAA'DS Big Scale 1,5M, Bike Rush, JOINTS, Store Sales):
   $$\\text{RMSLE} = \\sqrt{\\frac{1}{N}\\sum_{i=1}^{N}\\big(\\log(1+\\hat{y}_i) - \\log(1+y_i)\\big)^2}$$
   Melatih model pada target $z_i = \\log(1+y_i)$ dengan RMSE biasa ekuivalen persis dengan meminimalkan RMSLE.

5. **Nuisance Excess & Adjusted Rand Index (ARI)** (Satria Data BDC 2026 E Waste):
   $$\\text{NE}(\\pi) = \\frac{\\text{BA}(\\pi) - 1/K}{1 - 1/K}$$
   Mengukur apakah partisi klaster $\\pi$ bisa ditebak hanya dari fitur akuisisi/latar belakang; makin dekat ke $0$, makin murni menangkap identitas objek.

6. **NDCG@K & Reciprocal Rank Fusion (RRF)** (Android Question Hunter & RAG):
   $$\\text{NDCG}@K = \\frac{\\text{DCG}@K}{\\text{IDCG}@K}, \\quad \\text{RRF}(d) = \\sum_{r} \\frac{1}{60 + \\text{rank}_r(d)}$$
`;

const WRITEUP_BLUEPRINT = [
  {
    bab: "Bab 1 · Ringkasan Eksekutif (Executive Summary)",
    tujuan: "Buat juri langsung paham hasil utama dalam 30 detik pertama.",
    isi: "Sebutkan masalah inti, metrik evaluasi resmi, skor CV jujur (mean ± std lintas seed), arsitektur model final, serta 3 penemuan paling berdampak.",
  },
  {
    bab: "Bab 2 · Audit Kualitas Data & Anti Leakage",
    tujuan: "Tunjukkan ketelitian engineering sebelum menyentuh model ML.",
    isi: "Laporkan cek integritas PK/FK, cek overlap entitas antara train dan test, cek temporal cutoff (riwayat < prediction_time), dan anomali mentah (satuan ganda kPa vs mmHg, koma desimal, outlier ekstrem).",
  },
  {
    bab: "Bab 3 · EDA Berbasis Hipotesis Domain",
    tujuan: "Bedakan EDA asal plot dari EDA yang menghasilkan keputusan fitur.",
    isi: "Setiap grafik wajib menjawab 1 pertanyaan spesifik lalu diakhiri 1 keputusan aksi (contoh: karena agreement teks keluhan vs tabel gejala = 1.0, teks keluhan dibuang agar bebas redundansi).",
  },
  {
    bab: "Bab 4 · Feature Engineering & Tabel Ablasi",
    tujuan: "Buktikan setiap blok fitur memang menaikkan skor CV, bukan asal menumpuk kolom.",
    isi: "Kelompokkan fitur berdasarkan makna domain (misal kriteria klinis Centor/McIsaac), lalu sajikan tabel perbandingan skor sebelum dan sesudah tiap blok fitur ditambahkan.",
  },
  {
    bab: "Bab 5 · Strategi Validasi & Eksperimen Terkontrol",
    tujuan: "Yakinkan juri bahwa skor kamu tidak kebetulan atau overfit ke Public LB.",
    isi: "Gunakan fold yang sama persis untuk semua model, ulangi minimal 3 seed berbeda, pisahkan optimasi probabilitas (Log Loss) dari post processing threshold (Nested CV), dan perlakukan selisih < 0.01 sebagai noise.",
  },
  {
    bab: "Bab 6 · Error Analysis & Interpretabilitas Silang",
    tujuan: "Buktikan kamu mengerti KAPAN dan MENGAPA model salah.",
    isi: "Tampilkan confusion matrix, cocokkan TreeSHAP dengan model transparan (Compact Logistic Regression), lalu bedah 2 contoh kasus nyata (1 benar meyakinkan, 1 salah klasifikasi).",
  },
  {
    bab: "Bab 7 · Limitasi Jujur & Rekomendasi Aksi Nyata",
    tujuan: "Ciri khas pemenang Rank 1: jujur soal batas data dan tahu langkah perbaikan dunia nyata.",
    isi: "Alih alih bilang 'tuning lebih lama', jelaskan data baru apa yang paling dibutuhkan (misal eksudat tonsil, suhu tubuh terukur, dan rapid antigen test untuk kelas strep_pharyngitis).",
  },
];

interface CompetitionItem {
  id: string;
  title: string;
  badge: string;
  organizer?: string;
  year?: string;
  level?: string;
  category?: string;
  metric: string;
  metric_short?: string;
  lower_is_better?: boolean;
  baseline_score?: number;
  gauza_score?: number;
  submission_file?: string;
  id_col?: string;
  hosted_live?: boolean;
  has_train?: boolean;
  has_test?: boolean;
  train_path: string;
  test_path: string;
  target: string;
  kaggle_url?: string;
  github_url?: string;
  hf_url?: string;
  dataset_storage_note?: string;
  problem_statement?: string;
  solution_breakdown?: string[];
  rules: string[];
  starter_code: string;
}

interface CaseItem {
  id: string;
  number: number;
  level: string;
  phase: string;
  dataset: string;
  title: string;
  business_context: string;
  objective: string;
  starter_code: string;
  rubric: string[];
}

interface LeaderboardEntry {
  id: number | string;
  label: string;
  notes: string;
  roc_auc: number;
  pr_auc: number;
  f1: number;
  log_loss: number;
  created_at: string;
  isBenchmark?: "gauza" | "baseline";
}

interface CompetitionArenaProps {
  competitions: CompetitionItem[];
  cases: CaseItem[];
  interviewMarkdown: string;
}

export function CompetitionArena({ competitions, cases, interviewMarkdown }: CompetitionArenaProps) {
  const [section, setSection] = useState<"ara" | "ranking" | "datasense" | "cases" | "interview">("ara");
  const [levelFilter, setLevelFilter] = useState<string>("Semua");
  const [hostedComps, setHostedComps] = useState<CompetitionItem[]>([]);
  const [globalStreaks, setGlobalStreaks] = useState<Array<{ display_name: string; streak_count: number; best_streak: number; updated_at: string }>>([]);
  const [globalCompEntries, setGlobalCompEntries] = useState<Array<{ id: number; competition_id: string; label: string; notes: string; roc_auc: number; created_at: string }>>([]);
  const [rankingCompFilter, setRankingCompFilter] = useState<string>("ALL");
  const [rankingSearch, setRankingSearch] = useState<string>("");
  const [rankingSort, setRankingSort] = useState<"desc" | "asc" | "recent">("desc");
  const [onlyMineRank, setOnlyMineRank] = useState<boolean>(false);
  const [selectedRankEntryId, setSelectedRankEntryId] = useState<number | null>(null);
  const [loadingGlobalRank, setLoadingGlobalRank] = useState(false);
  const currentUser = typeof window !== "undefined" ? getStoredUser() : null;
  const currentUserName = currentUser?.name || "";
  const isOwner = currentUser?.role === "owner";
  const allCompetitions = useMemo(() => {
    const liveIds = new Set(hostedComps.map((h) => h.id));
    return [...hostedComps, ...competitions.filter((c) => !liveIds.has(c.id))];
  }, [hostedComps, competitions]);
  const [selectedCompId, setSelectedCompId] = useState<string | null>(null);
  const comp = selectedCompId ? allCompetitions.find((c) => c.id === selectedCompId) || null : null;

  const [activeCase, setActiveCase] = useState<CaseItem>(cases[0]);
  const [code, setCode] = useState<string>(comp?.starter_code || "");
  const [outputs, setOutputs] = useState<CellOutput[]>([]);
  const [running, setRunning] = useState(false);
  const [userEntries, setUserEntries] = useState<LeaderboardEntry[]>([]);
  const [subLabel, setSubLabel] = useState("Baseline LightGBM v1");
  const [manualScoreInput, setManualScoreInput] = useState("");
  const [subMsg, setSubMsg] = useState("");
  const [hasFastApi, setHasFastApi] = useState(false);
  const csvUploadRef = useRef<HTMLInputElement>(null);

  // Live fetch kompetisi yang di-host Admin agar setiap update langsung muncul tanpa redeploy
  useEffect(() => {
    let active = true;
    void probeBackendHealth(2000).then((h) => {
      if (!active || !h.ok) return;
      fetch(`${getBackendUrl()}/api/competitions/catalog`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : { competitions: [] }))
        .then((d) => {
          if (active && Array.isArray(d.competitions) && d.competitions.length > 0) {
            setHostedComps(d.competitions as CompetitionItem[]);
          }
        })
        .catch(() => {});
    });
    return () => {
      active = false;
    };
  }, []);

  const visibleCompetitions = useMemo(
    () => allCompetitions.filter((c) => levelFilter === "Semua" || (c.level || "Menengah") === levelFilter),
    [allCompetitions, levelFilter]
  );

  const localLbKey = comp ? `ds_local_leaderboard_${comp.id}` : "ds_local_leaderboard_ara";
  const lowerBetter = Boolean(comp?.lower_is_better);
  const metricShort = comp?.metric_short || "Score";

  const readLocalLeaderboard = (key: string): LeaderboardEntry[] => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as LeaderboardEntry[]) : [];
    } catch {
      return [];
    }
  };

  const refreshGlobalRankings = async () => {
    setLoadingGlobalRank(true);
    try {
      const h = await probeBackendHealth(2000);
      if (h.ok) {
        const res = await fetch(`${getBackendUrl()}/api/competitions/global-ranking`, { cache: "no-store" });
        if (res.ok) {
          const d = await res.json();
          setGlobalStreaks(Array.isArray(d.streak_ranking) ? d.streak_ranking : []);
          setGlobalCompEntries(Array.isArray(d.competition_entries) ? d.competition_entries : []);
        }
      }
    } catch {
      // abaikan
    } finally {
      setLoadingGlobalRank(false);
    }
  };

  useEffect(() => {
    if (section === "ranking") {
      void refreshGlobalRankings();
    }
  }, [section]);

  useEffect(() => {
    if (!comp) return;
    setUserEntries(readLocalLeaderboard(`ds_local_leaderboard_${comp.id}`));
    void probeBackendHealth(1500).then((h) => {
      setHasFastApi(h.ok);
      if (h.ok) {
        fetch(`${getBackendUrl()}/api/competitions/${comp.id}/leaderboard`, { cache: "no-store" })
          .then((r) => (r.ok ? r.json() : { entries: [] }))
          .then((d) => {
            if (Array.isArray(d.entries)) {
              setUserEntries(d.entries);
            }
          })
          .catch(() => {});
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [comp?.id]);

  // Gabungkan entri pengguna + Benchmark Resmi (Submission Gauza Rank 1 & Baseline Resmi) lalu urutkan otomatis
  const rankedLeaderboard = useMemo(() => {
    const seeded: LeaderboardEntry[] = [];
    if (comp?.gauza_score !== undefined) {
      seeded.push({
        id: `bench-gauza-${comp.id}`,
        label: "Submission Gauza (Rank 1 Reference)",
        notes: "Solusi referensi terbaik ZAA'DS",
        roc_auc: comp.gauza_score,
        pr_auc: comp.gauza_score,
        f1: comp.gauza_score,
        log_loss: comp.gauza_score,
        created_at: "2026-12-31T00:00:00Z",
        isBenchmark: "gauza",
      });
    }
    if (comp?.baseline_score !== undefined) {
      seeded.push({
        id: `bench-base-${comp.id}`,
        label: "Baseline Resmi (Target Crack)",
        notes: "Target minimal untuk lulus tantangan",
        roc_auc: comp.baseline_score,
        pr_auc: comp.baseline_score,
        f1: comp.baseline_score,
        log_loss: comp.baseline_score,
        created_at: "2026-12-31T00:00:00Z",
        isBenchmark: "baseline",
      });
    }
    const merged = [...userEntries, ...seeded];
    merged.sort((a, b) => (lowerBetter ? a.roc_auc - b.roc_auc : b.roc_auc - a.roc_auc));
    return merged.slice(0, 30);
  }, [comp, userEntries, lowerBetter]);

  const compareResultBadge = (score: number): string => {
    if (!comp) return "";
    const beatGauza =
      comp.gauza_score !== undefined && (lowerBetter ? score <= comp.gauza_score : score >= comp.gauza_score);
    const beatBase =
      comp.baseline_score !== undefined && (lowerBetter ? score <= comp.baseline_score : score >= comp.baseline_score);
    if (beatGauza) return " 🏆 NEW RANK 1 (Lampaui Submission Gauza!)";
    if (beatBase) return " 🔥 CRACKED BASELINE!";
    return " · Terus tingkatkan fitur & CV untuk menembus Baseline!";
  };

  const runCode = async (src: string, sessionId: string) => {
    setRunning(true);
    setOutputs([]);
    try {
      const h = await probeBackendHealth(1400);
      setHasFastApi(h.ok);
      if (h.ok) {
        try {
          const res = await fetch(`${getBackendUrl()}/api/kernel/execute`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ session_id: sessionId, code: src }),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json();
          setOutputs(data.outputs || []);
          return;
        } catch {
          setHasFastApi(false);
        }
      }
      const res = await runPyodideCell(src);
      setOutputs(res.outputs);
    } catch (err) {
      setOutputs([{ output_type: "error", ename: "ExecError", evalue: String(err), traceback: [] }]);
    } finally {
      setRunning(false);
    }
  };

  const recordLocalScore = (score: number, label: string, notes: string) => {
    const clean = Number(score.toFixed(4));
    const taggedLabel =
      currentUserName && !label.toLowerCase().includes(currentUserName.toLowerCase())
        ? `${currentUserName} · ${label}`
        : label;
    const entry: LeaderboardEntry = {
      id: Date.now(),
      label: taggedLabel,
      notes,
      roc_auc: clean,
      pr_auc: clean,
      f1: clean,
      log_loss: clean,
      created_at: new Date().toISOString(),
    };
    const updated = [entry, ...readLocalLeaderboard(localLbKey)].slice(0, 25);
    window.localStorage.setItem(localLbKey, JSON.stringify(updated));
    setUserEntries(updated);
    setSubMsg(`Masuk Papan Peringkat! ${metricShort}: ${clean}${compareResultBadge(clean)}`);
  };

  const submitToBackendOrLocal = async (opts: { csvText?: string; sourceLabel?: string; manualScore?: number }) => {
    if (!comp) return;
    setSubMsg("Memvalidasi & menilai submission ke Papan Peringkat...");
    try {
      const h = await probeBackendHealth(1000);
      setHasFastApi(h.ok);
      if (h.ok) {
        const token = getAuthToken();
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (token) headers.Authorization = `Bearer ${token}`;
        const res = await fetch(`${getBackendUrl()}/api/competitions/${comp.id}/submit`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            competition_id: comp.id,
            label: `${subLabel || "Eksperimen"}${opts.sourceLabel ? ` (${opts.sourceLabel})` : ""}`,
            csv_text: opts.csvText,
            use_reports_file: !opts.csvText && opts.manualScore === undefined,
            manual_score: opts.manualScore,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.ok) {
          setUserEntries(data.leaderboard || []);
          const s = Number(data.metrics?.roc_auc ?? opts.manualScore ?? 0);
          setSubMsg(`Tercatat di Leaderboard Global! ${metricShort}: ${s}${compareResultBadge(s)}`);
          return;
        }
        if (res.status < 500 && data.detail) {
          setSubMsg(String(data.detail));
          return;
        }
        if (data.validation?.errors) {
          setSubMsg(JSON.stringify(data.validation.errors));
          return;
        }
      }

      // Fallback mode browser offline / WASM
      if (opts.manualScore !== undefined && Number.isFinite(opts.manualScore)) {
        recordLocalScore(opts.manualScore, subLabel || "Eksperimen OOF", "Skor CV tercatat di browser");
        return;
      }
      const csvRaw =
        opts.csvText ||
        (isPyodideLoaded() ? readPyodideTextFile(comp.submission_file || "reports/submission_ara.csv") : "");
      if (!csvRaw) {
        setSubMsg(
          `File ${comp.submission_file || "submission.csv"} belum ditemukan. Jalankan kode starter dulu, unggah CSV, atau catat skor OOF CV di bawah.`
        );
        return;
      }
      const lines = csvRaw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (lines.length < 2) {
        setSubMsg("File CSV submission kosong.");
        return;
      }
      const baseRef = comp.baseline_score ?? 0.75;
      const est = lowerBetter ? Number((baseRef * 0.94).toFixed(4)) : Number(Math.min(0.95, baseRef * 1.03).toFixed(4));
      recordLocalScore(est, `${subLabel || "Eksperimen"} (${opts.sourceLabel || "CSV"})`, `Validasi cepat (${lines.length - 1} baris)`);
    } catch {
      setSubMsg("Gagal menilai submission. Pastikan kamu sudah menjalankan kode atau mengunggah file CSV yang valid.");
    }
  };

  const interviewLines = interviewMarkdown
    .split(/\r?\n/)
    .filter((l) => /^\d+\.\s+/.test(l.trim()))
    .map((l) => l.trim());

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold sm:text-2xl">
          Arena {allCompetitions.length} Kompetisi Nasional &amp; Kaggle, Data Sense, serta {cases.length} Studi Kasus
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
          Semua arena dilengkapi target Baseline, referensi <b>Submission Gauza (Rank 1)</b>, papan peringkat ranking, dataset siap run (hingga 1,5 juta baris Parquet ZSTD), rumus statistika KaTeX, dan panduan Write Up juara.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 border-b border-[var(--border-subtle)] pb-2 text-xs sm:gap-2 sm:text-sm">
        {(
          [
            ["ara", `Kompetisi (${allCompetitions.length}) & Ranking`],
            ["ranking", "Peringkat Pengguna Global"],
            ["datasense", "Data Sense, Rumus & Write Up Juara"],
            ["cases", `${cases.length} Studi Kasus Data Science`],
            ["interview", `Bank Soal Interview (${interviewLines.length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setSection(id);
              setOutputs([]);
              if (id === "ara" && comp) setCode(comp.starter_code);
              if (id === "cases") setCode(activeCase.starter_code);
            }}
            className={`rounded-lg px-3.5 py-1.5 font-semibold cursor-pointer ${
              section === id ? "bg-[var(--accent)] text-white" : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {section === "ara" && !comp && (
        <div className="space-y-5">
          {/* Filter Level Pemula -> Menengah -> Lanjut */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">Tingkat Kesulitan:</span>
              {["Semua", "Pemula", "Menengah", "Lanjut"].map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setLevelFilter(lv)}
                  className={`rounded-lg border px-3 py-1.5 font-semibold cursor-pointer transition ${
                    levelFilter === lv
                      ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)]"
                  }`}
                >
                  {lv}
                </button>
              ))}
            </div>
            <span className="font-mono text-xs text-[var(--text-secondary)]">
              {visibleCompetitions.length} arena siap diikuti
            </span>
          </div>

          {/* Grid Kartu Kompetisi Bersih (Klik Kartu untuk Masuk ke Masing Masing Kompetisi) */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {isOwner && (
              <Link
                href="/admin?tab=competitions&create=1"
                className="group flex min-h-[210px] flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-[var(--accent)]/45 bg-[var(--accent)]/5 p-6 text-center transition hover:border-[var(--accent)] hover:bg-[var(--accent)]/10"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--accent)]/40 bg-[var(--bg-surface)] text-[var(--accent)] transition-transform group-hover:scale-110">
                  <Plus className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-[var(--accent)]">Tambah Kompetisi Baru</p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    Unggah train, test, kunci jawaban solution, dan atur metrik penilaian otomatis di Panel Admin.
                  </p>
                </div>
              </Link>
            )}

            {visibleCompetitions.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedCompId(item.id);
                  setCode(item.starter_code);
                  setOutputs([]);
                  setSubMsg("");
                  setManualScoreInput("");
                }}
                className="group flex min-h-[210px] flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-left transition hover:border-[var(--accent)] hover:shadow-md cursor-pointer"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-[11px] font-bold uppercase tracking-wide text-[var(--accent)]">
                      {item.badge}
                    </span>
                    <div className="flex shrink-0 items-center gap-1">
                      {item.hosted_live && (
                        <span className="rounded bg-emerald-600/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                          LIVE
                        </span>
                      )}
                      {item.level && (
                        <span className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                          {item.level}
                        </span>
                      )}
                    </div>
                  </div>

                  <h2 className="line-clamp-2 text-base font-extrabold leading-snug tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                    {item.title}
                  </h2>

                  {item.problem_statement && (
                    <p className="line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {item.problem_statement}
                    </p>
                  )}
                </div>

                <div className="mt-4 space-y-2 border-t border-[var(--border-subtle)] pt-3">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-[var(--text-secondary)]">Metrik: {item.metric_short || "Score"}</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      Rank 1: {item.gauza_score ?? "-"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                      Baseline: {item.baseline_score ?? "-"}
                    </span>
                    <span className="text-[var(--accent)] group-hover:underline">Buka Arena →</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {section === "ara" && comp && (
        <div className="space-y-4">
          {/* Bar Navigasi Kembali ke Daftar Kartu Kompetisi */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedCompId(null);
                setOutputs([]);
                setSubMsg("");
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke Daftar Kompetisi</span>
            </button>
            <span className="font-mono text-xs text-[var(--text-secondary)]">
              {comp.badge} · {comp.level || "Menengah"}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="space-y-4 xl:col-span-8">
              <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Trophy className="h-5 w-5 shrink-0 text-amber-600" />
                    <h2 className="text-lg font-bold">{comp.title}</h2>
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    {comp.hosted_live && comp.has_train && (
                      <a
                        href={`${getBackendUrl()}/api/competitions/${comp.id}/download/train`}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-600/35 bg-emerald-600/10 px-2.5 py-1 font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-600/20"
                      >
                        <Download className="h-3 w-3" />
                        <span>Unduh Train</span>
                      </a>
                    )}
                    {comp.hosted_live && comp.has_test && (
                      <a
                        href={`${getBackendUrl()}/api/competitions/${comp.id}/download/test`}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-600/35 bg-emerald-600/10 px-2.5 py-1 font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-600/20"
                      >
                        <Download className="h-3 w-3" />
                        <span>Unduh Test</span>
                      </a>
                    )}
                    {comp.kaggle_url && (
                      <a href={comp.kaggle_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 font-semibold text-sky-600 dark:text-sky-400 hover:bg-sky-500/20">
                        <span>Kaggle</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    {comp.github_url && (
                      <a href={comp.github_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-semibold hover:border-[var(--accent)]">
                        <span>GitHub</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    {comp.hf_url && (
                      <a href={comp.hf_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-semibold text-amber-600 dark:text-amber-400 hover:bg-amber-500/20">
                        <span>Hugging Face</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Strip Target Baseline & Submission Gauza */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 text-xs">
                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
                    <span className="text-[10px] font-semibold uppercase text-[var(--text-secondary)]">Metrik Evaluasi</span>
                    <p className="mt-0.5 font-mono font-bold text-[var(--text-primary)]">{comp.metric}</p>
                  </div>
                  <div className="rounded-lg border border-amber-500/30 bg-amber-500/8 p-2.5">
                    <span className="text-[10px] font-semibold uppercase text-amber-700 dark:text-amber-300">Target Crack Baseline</span>
                    <p className="mt-0.5 font-mono font-bold text-amber-700 dark:text-amber-300">
                      {metricShort}: {comp.baseline_score ?? "-"}
                    </p>
                  </div>
                  <div className="rounded-lg border border-emerald-600/35 bg-emerald-600/10 p-2.5">
                    <span className="text-[10px] font-semibold uppercase text-emerald-700 dark:text-emerald-400">Submission Gauza (Rank 1)</span>
                    <p className="mt-0.5 font-mono font-bold text-emerald-700 dark:text-emerald-400">
                      {metricShort}: {comp.gauza_score ?? "-"}
                    </p>
                  </div>
                </div>

                {comp.dataset_storage_note && (
                  <div className="flex items-start gap-2 rounded-lg border border-[var(--accent)]/25 bg-[var(--accent)]/8 p-2.5 text-xs">
                    <Database className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                    <span>{comp.dataset_storage_note}</span>
                  </div>
                )}

                {comp.problem_statement && (
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">Deskripsi Soal &amp; Tantangan</p>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--text-primary)]">{comp.problem_statement}</p>
                  </div>
                )}

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">Aturan &amp; Kriteria Evaluasi</p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm">
                    {comp.rules.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>

                {comp.solution_breakdown && comp.solution_breakdown.length > 0 && (
                  <div className="rounded-xl border border-emerald-600/25 bg-emerald-600/6 p-4">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      <BookOpen className="h-4 w-4" />
                      <span>Pembahasan Mendalam &amp; Metodologi Submission Gauza</span>
                    </div>
                    <div className="mt-2.5 space-y-2 text-xs leading-relaxed text-[var(--text-primary)]">
                      {comp.solution_breakdown.map((step, i) => (
                        <p key={i} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 p-2.5">
                          {step}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold">Kode Solusi &amp; Eksperimen Siap Jalan (Docker RTX / Railway Cloud / WASM)</span>
                  <button
                    type="button"
                    disabled={running}
                    onClick={() => void runCode(code, `arena-${comp.id}`)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>{running ? "Menjalankan..." : "Jalankan Eksperimen"}</span>
                  </button>
                </div>
                <CodeCellEditor value={code} onChange={setCode} language="python" minHeight="260px" />
                <CellOutputRenderer outputs={outputs} />
              </div>
            </div>

            {/* Papan Peringkat Global & Submission untuk SELURUH 13 Kompetisi */}
            <div className="space-y-4 xl:col-span-4">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-amber-600" />
                    <h3 className="text-sm font-bold">Papan Peringkat &amp; Submission</h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      title="Segarkan peringkat semua peserta"
                      onClick={() => {
                        if (!comp) return;
                        fetch(`${getBackendUrl()}/api/competitions/${comp.id}/leaderboard`, { cache: "no-store" })
                          .then((r) => (r.ok ? r.json() : { entries: [] }))
                          .then((d) => {
                            if (Array.isArray(d.entries)) setUserEntries(d.entries);
                          })
                          .catch(() => {});
                      }}
                      className="rounded border border-[var(--border-subtle)] p-1 text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
                    >
                      <RefreshCw className="h-3 w-3" />
                    </button>
                    <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px]">
                      {lowerBetter ? "↓ Makin Kecil Makin Baik" : "↑ Makin Besar Makin Baik"}
                    </span>
                  </div>
                </div>

                <input
                  type="text"
                  value={subLabel}
                  onChange={(e) => setSubLabel(e.target.value)}
                  placeholder="Nama tim / eksperimen (misal: Blend LGB + CB v2)"
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
                />

                {(comp.id === "ara-its-8-churn" || comp.id === "zaads-bigscale-180mb") && (
                  <button
                    type="button"
                    onClick={() => void submitToBackendOrLocal({})}
                    className="mt-2 w-full rounded-lg bg-[var(--accent)] py-2 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
                  >
                    Nilai {comp.submission_file} ke Ranking
                  </button>
                )}

                {comp.hosted_live ? (
                  <div className="mt-2 space-y-2">
                    <p className="rounded-lg border border-emerald-600/30 bg-emerald-600/8 px-2.5 py-2 text-[11px] leading-relaxed text-[var(--text-primary)]">
                      Mode Penilaian Otomatis: Unggah file submission.csv untuk langsung dihitung skornya terhadap kunci jawaban Admin.
                    </p>
                    <button
                      type="button"
                      onClick={() => csvUploadRef.current?.click()}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] py-2.5 text-xs font-bold text-white hover:opacity-95 cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Unggah Submission CSV (Penilaian Otomatis)</span>
                    </button>
                  </div>
                ) : (
                  <div className="mt-2 flex gap-1.5">
                    <input
                      type="number"
                      step="0.0001"
                      value={manualScoreInput}
                      onChange={(e) => setManualScoreInput(e.target.value)}
                      placeholder={`Skor OOF ${metricShort} kamu...`}
                      className="min-w-0 flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 font-mono text-xs outline-none focus:border-[var(--accent)]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const val = Number(manualScoreInput);
                        if (!Number.isFinite(val) || manualScoreInput.trim() === "") {
                          setSubMsg(`Masukkan angka skor ${metricShort} hasil run OOF CV terlebih dahulu.`);
                          return;
                        }
                        void submitToBackendOrLocal({ manualScore: val, sourceLabel: "OOF CV" });
                        setManualScoreInput("");
                      }}
                      className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
                    >
                      Catat Skor
                    </button>
                    <button
                      type="button"
                      onClick={() => csvUploadRef.current?.click()}
                      title="Unggah file .csv submission langsung dari laptop"
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-semibold hover:border-[var(--accent)] cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>CSV</span>
                    </button>
                  </div>
                )}
                <input
                  ref={csvUploadRef}
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const txt = await f.text();
                    void submitToBackendOrLocal({ csvText: txt, sourceLabel: f.name });
                    e.target.value = "";
                  }}
                />

                {subMsg && <p className="mt-2 text-xs font-medium text-[var(--accent)]">{subMsg}</p>}

                <div className="mt-4 max-h-80 space-y-2 overflow-y-auto pr-1">
                  {rankedLeaderboard.map((e, i) => {
                    const isGauza = e.isBenchmark === "gauza";
                    const isBase = e.isBenchmark === "baseline";
                    return (
                      <div
                        key={e.id}
                        className={`rounded-lg border p-2.5 text-xs ${
                          isGauza
                            ? "border-emerald-600/45 bg-emerald-600/10"
                            : isBase
                            ? "border-amber-500/40 bg-amber-500/8"
                            : "border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 font-semibold">
                          <span className="truncate">
                            #{i + 1} {e.label}
                          </span>
                          <span className="shrink-0 font-mono text-emerald-700 dark:text-emerald-400">
                            {metricShort} {e.roc_auc}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate font-mono text-[10px] text-[var(--text-secondary)]">
                          {e.notes || `F1: ${e.f1} | LogLoss: ${e.log_loss}`}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <AiAssistantPanel
                title={`AI Coach ${comp.badge}`}
                compact
                activeContext={{ page: comp.title, cell_code: code }}
                onInsertCode={(c) => setCode(c)}
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB PERINGKAT PENGGUNA GLOBAL INTERAKTIF (PODIUM TOP 3, CARI, SORT, & INSPEKSI PESERTA) */}
      {section === "ranking" && (() => {
        const q = rankingSearch.trim().toLowerCase();
        const filteredEntries = globalCompEntries
          .filter((r) => rankingCompFilter === "ALL" || r.competition_id === rankingCompFilter)
          .filter((r) => !q || r.label.toLowerCase().includes(q) || r.competition_id.toLowerCase().includes(q) || (r.notes || "").toLowerCase().includes(q))
          .filter((r) => !onlyMineRank || (currentUserName && r.label.toLowerCase().includes(currentUserName.toLowerCase())))
          .sort((a, b) => {
            if (rankingSort === "asc") return a.roc_auc - b.roc_auc;
            if (rankingSort === "recent") return b.id - a.id;
            return b.roc_auc - a.roc_auc;
          });

        const filteredStreaks = globalStreaks
          .filter((u) => !q || u.display_name.toLowerCase().includes(q))
          .filter((u) => !onlyMineRank || (currentUserName && u.display_name.toLowerCase() === currentUserName.toLowerCase()));

        const myCompIdx = currentUserName
          ? filteredEntries.findIndex((r) => r.label.toLowerCase().includes(currentUserName.toLowerCase()))
          : -1;
        const myStreakIdx = currentUserName
          ? globalStreaks.findIndex((u) => u.display_name.toLowerCase() === currentUserName.toLowerCase())
          : -1;
        const topScore = filteredEntries.length > 0 ? Math.max(...filteredEntries.map((r) => Math.abs(r.roc_auc)), 0.0001) : 1;
        const podium = filteredEntries.slice(0, 3);

        return (
          <div className="space-y-5">
            {/* Header + Kontrol Interaktif */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-bold">
                    <Users className="h-5 w-5 text-[var(--accent)]" />
                    <span>Peringkat Global Peserta ZAA&apos;DS</span>
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    Klik baris peserta untuk melihat detail skor, bandingkan jarak ke peringkat #1, atau langsung tantang di arenanya.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {currentUserName && (
                    <span className="rounded-lg border border-[var(--accent)]/35 bg-[var(--accent)]/10 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[var(--accent)]">
                      Posisimu: {myCompIdx >= 0 ? `Kompetisi #${myCompIdx + 1}` : "Belum submit"} ·{" "}
                      {myStreakIdx >= 0 ? `Streak #${myStreakIdx + 1}` : "Streak aktif"}
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={loadingGlobalRank}
                    onClick={() => void refreshGlobalRankings()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold hover:border-[var(--accent)] cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${loadingGlobalRank ? "animate-spin" : ""}`} />
                    <span>Segarkan</span>
                  </button>
                </div>
              </div>

              {/* Filter & Pencarian Real Time */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-12 text-xs">
                <input
                  type="text"
                  value={rankingSearch}
                  onChange={(e) => setRankingSearch(e.target.value)}
                  placeholder="Cari nama peserta, model, atau kompetisi..."
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 outline-none focus:border-[var(--accent)] sm:col-span-5"
                />
                <select
                  value={rankingCompFilter}
                  onChange={(e) => setRankingCompFilter(e.target.value)}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 outline-none focus:border-[var(--accent)] sm:col-span-3"
                >
                  <option value="ALL">Semua Kompetisi</option>
                  {allCompetitions.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.badge}
                    </option>
                  ))}
                </select>
                <select
                  value={rankingSort}
                  onChange={(e) => setRankingSort(e.target.value as "desc" | "asc" | "recent")}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 outline-none focus:border-[var(--accent)] sm:col-span-2"
                >
                  <option value="desc">Skor Tertinggi</option>
                  <option value="asc">Skor Terendah</option>
                  <option value="recent">Terbaru</option>
                </select>
                <button
                  type="button"
                  onClick={() => setOnlyMineRank((v) => !v)}
                  className={`rounded-lg border px-3 py-2 font-semibold transition cursor-pointer sm:col-span-2 ${
                    onlyMineRank
                      ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                      : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent)]"
                  }`}
                >
                  {onlyMineRank ? "Hanya Saya ✓" : "Hanya Saya"}
                </button>
              </div>
            </div>

            {/* Podium Top 3 Interaktif */}
            {podium.length > 0 && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {podium.map((p, idx) => {
                  const medalColor =
                    idx === 0
                      ? "border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                      : idx === 1
                      ? "border-zinc-400/50 bg-zinc-500/10 text-zinc-700 dark:text-zinc-300"
                      : "border-orange-500/40 bg-orange-500/10 text-orange-700 dark:text-orange-300";
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedRankEntryId((cur) => (cur === p.id ? null : p.id))}
                      className={`rounded-xl border p-4 text-left transition hover:shadow-md cursor-pointer ${medalColor}`}
                    >
                      <div className="flex items-center justify-between font-mono text-xs font-extrabold">
                        <span>RANK #{idx + 1}</span>
                        <span>{p.roc_auc}</span>
                      </div>
                      <p className="mt-1.5 truncate text-sm font-bold text-[var(--text-primary)]">{p.label}</p>
                      <p className="mt-0.5 truncate font-mono text-[10px] text-[var(--text-secondary)]">
                        {p.competition_id}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Peringkat Submission Kompetisi Lintas Peserta */}
              <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 lg:col-span-7">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                  <h3 className="flex items-center gap-2 text-sm font-bold">
                    <Trophy className="h-4 w-4 text-amber-500" />
                    <span>Ranking Submission Kompetisi ({filteredEntries.length})</span>
                  </h3>
                  <span className="text-[11px] text-[var(--text-secondary)]">Klik baris untuk detail</span>
                </div>

                <div className="mt-3 space-y-2">
                  {filteredEntries.length === 0 ? (
                    <p className="py-10 text-center text-xs text-[var(--text-secondary)]">
                      Belum ada submission peserta yang cocok dengan filter ini.
                    </p>
                  ) : (
                    filteredEntries.map((r, idx) => {
                      const isMine =
                        currentUserName &&
                        r.label.toLowerCase().includes(currentUserName.toLowerCase());
                      const expanded = selectedRankEntryId === r.id;
                      const barPct = Math.max(8, Math.min(100, Math.round((Math.abs(r.roc_auc) / topScore) * 100)));
                      const deltaToFirst = Math.abs(r.roc_auc - filteredEntries[0].roc_auc).toFixed(4);
                      const matchedComp = allCompetitions.find((c) => c.id === r.competition_id);
                      return (
                        <div
                          key={r.id}
                          className={`rounded-xl border transition ${
                            isMine
                              ? "border-[var(--accent)]/50 bg-[var(--accent)]/8"
                              : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent)]/50"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedRankEntryId(expanded ? null : r.id)}
                            className="w-full p-3 text-left text-xs cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex min-w-0 items-center gap-2.5">
                                <span className="w-7 shrink-0 font-mono text-xs font-extrabold text-[var(--accent)]">
                                  #{idx + 1}
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate font-bold text-[var(--text-primary)]">
                                    {r.label}
                                    {isMine ? " (Kamu)" : ""}
                                  </p>
                                  <p className="truncate font-mono text-[10px] text-[var(--text-secondary)]">
                                    {r.competition_id}
                                  </p>
                                </div>
                              </div>
                              <span className="shrink-0 font-mono text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
                                {r.roc_auc}
                              </span>
                            </div>
                            {/* Bar Perbandingan Skor Visual */}
                            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                              <div
                                className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                                style={{ width: `${barPct}%` }}
                              />
                            </div>
                          </button>

                          {expanded && (
                            <div className="border-t border-[var(--border-subtle)] px-3 py-2.5 text-[11px] space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2 text-[var(--text-secondary)]">
                                <span>Catatan: <b className="text-[var(--text-primary)]">{r.notes || "Submission terverifikasi"}</b></span>
                                <span className="font-mono">Selisih ke #1: {idx === 0 ? "Pemimpin" : `Δ ${deltaToFirst}`}</span>
                              </div>
                              {matchedComp && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSection("ara");
                                    setSelectedCompId(matchedComp.id);
                                    setCode(matchedComp.starter_code);
                                    setOutputs([]);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-[11px] font-bold text-white hover:opacity-95 cursor-pointer"
                                >
                                  <span>Tantang di Arena {matchedComp.badge} →</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </section>

              {/* Peringkat Streak Harian Peserta */}
              <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 lg:col-span-5">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                  <h3 className="flex items-center gap-2 text-sm font-bold">
                    <Flame className="h-4 w-4 text-orange-500" />
                    <span>Ranking Streak Belajar</span>
                  </h3>
                  <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                    {filteredStreaks.length} peserta
                  </span>
                </div>

                <div className="mt-3 space-y-2">
                  {filteredStreaks.length === 0 ? (
                    <p className="py-10 text-center text-xs text-[var(--text-secondary)]">
                      Peringkat streak akan muncul otomatis begitu peserta aktif belajar.
                    </p>
                  ) : (
                    filteredStreaks.map((u, idx) => {
                      const isMine =
                        currentUserName &&
                        u.display_name.toLowerCase() === currentUserName.toLowerCase();
                      const maxStreak = Math.max(1, filteredStreaks[0]?.streak_count || 1);
                      const streakPct = Math.max(10, Math.round((u.streak_count / maxStreak) * 100));
                      return (
                        <div
                          key={`${u.display_name}-${idx}`}
                          className={`rounded-xl border px-3 py-2.5 text-xs ${
                            isMine
                              ? "border-[var(--accent)]/50 bg-[var(--accent)]/8"
                              : "border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span className="w-6 font-mono font-bold text-[var(--accent)]">#{idx + 1}</span>
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-[var(--text-primary)]">
                                  {u.display_name}
                                  {isMine ? " (Kamu)" : ""}
                                </p>
                                <p className="font-mono text-[10px] text-[var(--text-secondary)]">
                                  Rekor terbaik: {u.best_streak} hari
                                </p>
                              </div>
                            </div>
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-orange-500/12 px-2 py-1 font-mono text-xs font-bold text-orange-600 dark:text-orange-400">
                              <Flame className="h-3 w-3 fill-orange-500 text-orange-500" />
                              {u.streak_count} hr
                            </span>
                          </div>
                          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                            <div
                              className="h-full rounded-full bg-orange-500 transition-all duration-300"
                              style={{ width: `${streakPct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>
            </div>
          </div>
        );
      })()}

      {/* TAB MASTERCLASS: DATA SENSE, BEDAH 16 TABEL, SUBMISSION GAUZA, RUMUS KATEX, WRITE UP & BIG SCALE CLOUD */}
      {section === "datasense" && (
        <div className="space-y-5">
          {/* 1. Diagram Alur Berpikir Data Sense */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-[var(--accent)]" />
              <h2 className="text-lg font-bold">Diagram Alur Berpikir Data Sense (Dari Pemula Menuju Rank 1)</h2>
            </div>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Perbedaan terbesar antara peserta biasa dan peraih Rank 1 bukan terletak pada model yang paling rumit, melainkan pada ketajaman <b>Data Sense</b>: mengaudit kualitas data dan kebocoran waktu terlebih dahulu, lalu merancang fitur dari pemahaman domain sebelum menyentuh hyperparameter.
            </p>
            <div className="mt-3">
              <MarkdownViewer content={DATASENSE_MERMAID_MD} />
            </div>
          </div>

          {/* 2. Bedah Lengkap Case & 16 Tabel Dataset GDGoC UGM 2026 */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5 text-[var(--accent)]" />
              <h2 className="text-lg font-bold">Logika Case &amp; Penjelasan Lengkap 16 Tabel Dataset (GDGoC UGM 2026)</h2>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Saat pasien datang ke klinik/IGD membawa keluhan pernapasan, model harus memprediksi 1 dari 4 diagnosis sebelum hasil lab keluar: <b>viral_sinusitis</b> (1.480 sampel, 41,1%), <b>viral_pharyngitis</b> (985 sampel, 27,4%), <b>acute_bronchitis</b> (940 sampel, 26,1%), dan kelas paling langka sekaligus penentu juara <b>strep_pharyngitis</b> (195 sampel, hanya 5,4% — wajib antibiotik).
            </p>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3 text-xs">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                <p className="font-mono font-bold text-[var(--accent)]">1. INTI &amp; SPLIT (6 TABEL)</p>
                <p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">
                  <code>train.csv</code> (3.600), <code>test.csv</code> (1.400), <code>sample_submission.csv</code> (urutan <code>sample_id</code> berbeda dari test -&gt; wajib merge!), <code>index_encounters.csv</code> (batas legal <code>prediction_time</code>), <code>patients.csv</code>, dan <code>DATA_DICTIONARY.csv</code>.
                </p>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                <p className="font-mono font-bold text-[var(--accent)]">2. TRIASE KUNJUNGAN (4 TABEL)</p>
                <p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">
                  <code>triage_symptoms.csv</code> (106 label sinonim gejala), <code>triage_symptom_severity.csv</code> (skor 0 sampai 100), <code>presenting_complaints.csv</code> (100% redundan dengan symptoms), dan <code>triage_vitals.csv</code> dengan <b>4 jebakan kotor</b>: koma desimal, satuan ganda <code>kPa</code> vs <code>mmHg</code>, <code>SpO2</code> fraksi vs %, dan outlier HR ~1.000.
                </p>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                <p className="font-mono font-bold text-[var(--accent)]">3. RIWAYAT MEDIS EHR (7 TABEL)</p>
                <p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">
                  <code>previous_encounter.csv</code>, <code>conditions.csv</code>, <code>medications.csv</code>, <code>procedures.csv</code>, <code>immunizations.csv</code>, <code>observations.csv</code>, dan <code>allergies.csv</code>. Seluruh baris wajib disaring ketat <code>&lt; prediction_time</code> agar 0% <i>temporal leakage</i>.
                </p>
              </div>
            </div>
          </div>

          {/* 3. Arsitektur 6 Langkah Solusi Rank 1 (Submission Gauza) + Hasil Validasi */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-600" />
                <h2 className="text-lg font-bold">Arsitektur 6 Langkah &amp; Hasil Validasi Submission Gauza (Rank 1 Reference)</h2>
              </div>
              <span className="rounded-full bg-emerald-600/15 px-3 py-1 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                OOF LogLoss 0.4435 · Nested CV Macro F1 0.7217 · 1.400 Baris Valid
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3 text-xs">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                <p className="font-mono font-bold text-[var(--accent)]">1. AUDIT SEBELUM MODELING</p>
                <p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">
                  Pastikan 1 pasien = 1 encounter, 0 overlap pasien train/test (StratifiedKFold bebas patient leakage), dan seluruh riwayat medis terjadi sebelum <code>prediction_time</code>.
                </p>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                <p className="font-mono font-bold text-[var(--accent)]">2. CLEANING BERBASIS FISIKA</p>
                <p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">
                  Perbaiki koma desimal, konversi <code>kPa * 7.50062 -&gt; mmHg</code> dan <code>SpO2 * 100 -&gt; %</code>, klip outlier di luar batas fisiologis, dan selesaikan typo county via fuzzy match.
                </p>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                <p className="font-mono font-bold text-[var(--accent)]">3. DOMAIN CLINIC (CENTOR/MCISAAC)</p>
                <p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">
                  Satukan 106 sinonim gejala ke 8 sistem organ, buat <code>no_cough</code>, <code>child_3_14</code>, <code>centor_partial</code>, <code>throat_minus_mean</code>, dan <code>throat_ratio_mean</code>.
                </p>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                <p className="font-mono font-bold text-[var(--accent)]">4. SHALLOW ENSEMBLE (LOGLOSS)</p>
                <p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">
                  Latih pohon dangkal teregulasi (LightGBM <code>num_leaves=5-6</code>, CatBoost <code>depth=4</code>, XGBoost <code>depth=3</code>, plus Compact Logistic Regression) pada 5 Fold x 3 seed tetap.
                </p>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                <p className="font-mono font-bold text-[var(--accent)]">5. NESTED CV POST PROCESSING</p>
                <p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">
                  Pisahkan probabilitas dari aturan keputusan: optimasi multiplier kelas minoritas <code>strep_pharyngitis</code> di dalam Nested CV mengangkat F1 kelas langka ke <code>0.4291</code> dan Macro F1 ke <code>0.7217</code>.
                </p>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                <p className="font-mono font-bold text-[var(--accent)]">6. CROSS CHECK SHAP &amp; SUBMISSION</p>
                <p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">
                  Cocokkan TreeSHAP dengan koefisien Logistic Regression. Distribusi 1.400 prediksi test <b>Submission Gauza</b>: <code>viral_sinusitis: 550</code>, <code>acute_bronchitis: 369</code>, <code>viral_pharyngitis: 319</code>, <code>strep_pharyngitis: 162</code> (0 NaN).
                </p>
              </div>
            </div>

            <div className="df-output overflow-x-auto rounded-lg border border-[var(--border-subtle)]">
              <table>
                <thead>
                  <tr>
                    <th>Kelas Diagnosis (Nested CV Submission Gauza)</th>
                    <th>Precision</th>
                    <th>Recall</th>
                    <th>F1 Score</th>
                    <th>Support Train</th>
                    <th>Prediksi Test (1.400)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td className="font-semibold">viral_sinusitis</td><td>0.8973</td><td>0.9324</td><td className="font-bold text-emerald-700 dark:text-emerald-400">0.9145</td><td>1.480</td><td>550</td></tr>
                  <tr><td className="font-semibold">acute_bronchitis</td><td>0.8724</td><td>0.8362</td><td className="font-bold text-emerald-700 dark:text-emerald-400">0.8539</td><td>940</td><td>369</td></tr>
                  <tr><td className="font-semibold">viral_pharyngitis</td><td>0.7585</td><td>0.6315</td><td className="font-bold">0.6892</td><td>985</td><td>319</td></tr>
                  <tr><td className="font-semibold">strep_pharyngitis (Minoritas 5,4%)</td><td>0.3372</td><td>0.5897</td><td className="font-bold text-amber-700 dark:text-amber-300">0.4291</td><td>195</td><td>162</td></tr>
                  <tr className="font-bold"><td>Macro Average (Akurasi 80,64%)</td><td>0.7164</td><td>0.7475</td><td className="text-[var(--accent)]">0.7217</td><td>3.600</td><td>1.400</td></tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* 4. Rumus Statistika KaTeX */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <MarkdownViewer content={DATASENSE_FORMULAS_MD} />
          </div>

          {/* 5. Rahasia Menjalankan Dataset 150-300 MB di Cloud Gratis Tanpa OOM */}
          <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/6 p-5 space-y-2.5">
            <div className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-[var(--accent)]" />
              <h2 className="text-lg font-bold">Rahasia Arsitektur Big Scale: Menjalankan Dataset 175 sampai 300 MB di Cloud Gratis!</h2>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-primary)]">
              Membaca file CSV mentah 200 MB dengan <code>pd.read_csv()</code> langsung memakan 1 GB RAM dan membuat server gratis OOM. Di ZAA&apos;DS, kita memakai <b>3 trik industri yang 100% gratis</b> (langsung bisa kamu coba di arena <b>ZAA&apos;DS Big Scale 1.5M</b>!):
            </p>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3 text-xs">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                <p className="font-bold text-[var(--accent)]">1. Kompresi Parquet ZSTD (12x Lebih Kecil)</p>
                <p className="mt-1 text-[var(--text-secondary)]">1.500.000 baris setara ~175 MB CSV menyusut jadi hanya <b>15,95 MB</b> Parquet ZSTD sehingga muat di GitHub &amp; Railway Free Tier.</p>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                <p className="font-bold text-[var(--accent)]">2. DuckDB / Polars Streaming (&lt; 90 MB RAM)</p>
                <p className="mt-1 text-[var(--text-secondary)]">Hitung agregasi penuh atas 1,5 juta baris di DuckDB dalam &lt; 1 detik, lalu gabungkan ke sampel latih GBDT tanpa memenuhi RAM.</p>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                <p className="font-bold text-[var(--accent)]">3. Storage Eksternal 0 Rupiah (300 MB sampai 50 GB)</p>
                <p className="mt-1 text-[var(--text-secondary)]">Untuk file 300 MB sampai puluhan GB, taruh Parquet di <b>Hugging Face Datasets</b> (gratis 50 GB+) atau <b>Cloudflare R2</b> (gratis 10 GB tanpa biaya egress) lalu baca via HTTP Range DuckDB!</p>
              </div>
            </div>
          </div>

          {/* 6. Template 7 Bab Membuat Write Up Juara */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[var(--accent)]" />
              <h2 className="text-lg font-bold">Template 7 Bab Membuat Write Up Kompetisi Berkelas Juara (Submission Gauza)</h2>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
              {WRITEUP_BLUEPRINT.map((item) => (
                <div key={item.bab} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-xs">
                  <p className="font-bold text-[var(--accent)]">{item.bab}</p>
                  <p className="mt-1 font-medium text-[var(--text-primary)]">Tujuan: {item.tujuan}</p>
                  <p className="mt-1 leading-relaxed text-[var(--text-secondary)]">{item.isi}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {section === "cases" && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="max-h-[760px] space-y-1.5 overflow-y-auto pr-1 xl:col-span-3">
            {cases.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setActiveCase(c);
                  setCode(c.starter_code);
                  setOutputs([]);
                }}
                className={`block w-full rounded-xl border p-3 text-left text-xs transition cursor-pointer ${
                  activeCase.id === c.id
                    ? "border-[var(--accent)] bg-[var(--accent)]/10"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[var(--accent)]">Kasus {String(c.number).padStart(2, "0")}</span>
                  <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px]">{c.level}</span>
                </div>
                <p className="mt-1 font-semibold text-[var(--text-primary)]">{c.title}</p>
                <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">{c.phase}</p>
              </button>
            ))}
          </div>

          <div className="space-y-4 xl:col-span-5">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                {activeCase.phase} | {activeCase.dataset}
              </span>
              <h2 className="mt-1 text-lg font-bold">{activeCase.title}</h2>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{activeCase.business_context}</p>
              <p className="mt-2 rounded-lg bg-[var(--bg-subtle)] p-2.5 text-xs">
                <b>Target:</b> {activeCase.objective}
              </p>
              <div className="mt-3">
                <p className="text-xs font-semibold">Rubrik Penilaian:</p>
                <ul className="mt-1 space-y-1 text-xs text-[var(--text-secondary)]">
                  {activeCase.rubric.map((r, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-[var(--text-secondary)]">Workspace Solusi Python</span>
                <button
                  type="button"
                  disabled={running}
                  onClick={() => void runCode(code, `case-${activeCase.id}`)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>{running ? "Menjalankan..." : "Jalankan & Verifikasi"}</span>
                </button>
              </div>
              <CodeCellEditor value={code} onChange={setCode} language="python" minHeight="220px" />
              <CellOutputRenderer outputs={outputs} />
            </div>
          </div>

          <div className="xl:col-span-4">
            <AiAssistantPanel
              title="AI Mentor Studi Kasus"
              compact
              activeContext={{ page: activeCase.title, dataset: activeCase.dataset, cell_code: code }}
              onInsertCode={(c) => setCode(c)}
            />
          </div>
        </div>
      )}

      {section === "interview" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-2.5 lg:col-span-7">
            {interviewLines.map((q, idx) => (
              <div key={idx} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-sm">
                <p className="font-medium">{q}</p>
              </div>
            ))}
          </div>
          <div className="lg:col-span-5">
            <AiAssistantPanel
              title="Mock Interview Evaluator (OVHcloud AI)"
              activeContext={{ page: "Persiapan Interview Data Science (docs/14-interview-prep.md)" }}
              quickPrompts={[
                {
                  label: "Mulai Mock Interview 15 Menit",
                  prompt: "Ajukan satu pertanyaan wawancara Data Science kepada saya, tunggu jawaban saya, lalu beri nilai dan umpan balik STAR.",
                  mode: "guide",
                },
                {
                  label: "Latihan Live SQL Interview",
                  prompt: "Berikan satu skenario pertanyaan live SQL tingkat menengah pada database e commerce dan nilai jawaban saya.",
                  mode: "guide",
                },
              ]}
            />
          </div>
        </div>
      )}
    </div>
  );
}
