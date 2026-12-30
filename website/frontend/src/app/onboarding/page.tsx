"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  Brain,
  CheckCircle2,
  Code2,
  Compass,
  Database,
  FolderGit2,
  GraduationCap,
  Layers,
  Sparkles,
  Trophy,
} from "lucide-react";
import { getStoredUser } from "@/lib/auth-client";
import { markOnboardingDone } from "@/lib/onboarding";

interface TourStep {
  page: number;
  eyebrow: string;
  title: string;
  route: string;
  routeLabel: string;
  fungsi: string;
  caraPakai: string[];
  flowFrom: string;
  flowNext: string;
  flowExplain: string;
  icon: typeof Compass;
}

const TOUR_STEPS: TourStep[] = [
  {
    page: 1,
    eyebrow: "Gambaran Besar",
    title: "Alur Belajar Harian di ZAA'DS",
    route: "/dashboard",
    routeLabel: "Peta Progres 1 Tahun",
    fungsi:
      "Supaya kamu tidak bingung habis login mau klik apa. Seluruh menu di sidebar kiri sudah disusun berurutan mengikuti alur kerja Data Scientist nyata.",
    caraPakai: [
      "Buka Kurikulum sesuai minggu aktif untuk memahami konsep dan mengerjakan 5 kuis singkat.",
      "Langsung praktik kode di Notebook Lab atau latihan kueri di SQL Studio.",
      "Bangun proyek bebas di Workspace Pribadi dan tanya AI Tutor kapan saja saat menemui kendala.",
    ],
    flowFrom: "Baru Selesai Login",
    flowNext: "Halaman 2: Kurikulum 57 Minggu",
    flowExplain: "Setiap sesi belajar selalu dimulai dari Kurikulum, lalu bergerak ke praktik Notebook, SQL, dan Workspace.",
    icon: Compass,
  },
  {
    page: 2,
    eyebrow: "Langkah 1 · Materi Inti",
    title: "Kurikulum 57 Minggu",
    route: "/kurikulum",
    routeLabel: "Buka Kurikulum",
    fungsi:
      "Menjadi kompas belajarmu dari nol Python sampai AI/ML tingkat lanjut tanpa perlu mencari materi yang terpencar.",
    caraPakai: [
      "Pilih pertemuan mulai dari Minggu 01 lalu baca penjelasan 4 lapis (definisi, analogi, fungsi, contoh).",
      "Centang checklist praktik agar progres mingguan tercatat otomatis di akunmu.",
      "Kerjakan 5 soal kuis di bagian bawah dengan koreksi hijau/merah dan pembahasan instan.",
    ],
    flowFrom: "Peta Progres",
    flowNext: "Notebook Lab (38 Modul)",
    flowExplain: "Setelah paham konsep di pertemuan kurikulum, klik tautan notebook terkait untuk langsung menulis kodenya.",
    icon: GraduationCap,
  },
  {
    page: 3,
    eyebrow: "Langkah 2 · Praktik Kode",
    title: "Notebook Lab (38 Modul)",
    route: "/notebook",
    routeLabel: "Buka Notebook Lab",
    fungsi:
      "Tempat praktik kode Python interaktif mirip Kaggle & Google Colab berisi 22 notebook wajib, 6 opsional, dan 10 notebook lanjutan.",
    caraPakai: [
      "Buka notebook sesuai urutan minggu, lalu klik tombol Run pada tiap sel kode.",
      "Edit kode sesukamu, pantau isi variabel di Variable Inspector, dan simpan perubahan.",
      "Jika kode error, klik tombol Debug Error untuk langsung dibantu mencari akar masalahnya.",
    ],
    flowFrom: "Kurikulum 57 Minggu",
    flowNext: "SQL Studio & 21 Dataset",
    flowExplain: "Setelah terbiasa dengan Python & Pandas di Notebook Lab, lanjutkan mengolah data relasional di SQL Studio.",
    icon: Code2,
  },
  {
    page: 4,
    eyebrow: "Langkah 3 · Olah Data & Kueri",
    title: "SQL Studio & 21 Dataset Hub",
    route: "/sql",
    routeLabel: "Buka SQL Studio",
    fungsi:
      "Melatih kemampuan kueri database nyata memakai SQLite dan DuckDB Big Data (jutaan baris) lengkap dengan 30 tantangan berpenilaian otomatis.",
    caraPakai: [
      "Jelajahi 21 dataset di Dataset Hub untuk melihat nama tabel, kolom, dan cuplikan data.",
      "Buka SQL Studio, pilih 20 query referensi (Q01 s.d. Q20) atau kerjakan 30 tantangan Auto Grader.",
      "Jalankan kueri untuk langsung melihat tabel hasil dan validasi jawaban benar/salah.",
    ],
    flowFrom: "Notebook Lab",
    flowNext: "Workspace Pribadi",
    flowExplain: "Begitu mahir Python dan SQL, kamu siap membuat folder eksperimen dan proyek milikmu sendiri di Workspace.",
    icon: Database,
  },
  {
    page: 5,
    eyebrow: "Langkah 4 · Proyek Bebas",
    title: "Workspace Pribadi (Colab & Kaggle Style)",
    route: "/workspace",
    routeLabel: "Buka Workspace",
    fungsi:
      "Ruang kerja bersih khusus akunmu untuk membuat proyek bebas, eksperimen model, dan menyimpan file lokal tanpa tercampur pengguna lain.",
    caraPakai: [
      "Klik Folder Baru, Skrip Baru (.py/.sql/.md), atau Notebook Baru (.ipynb) dari 5 template.",
      "Atau langsung seret dan lepas (drag & drop) file .ipynb / .py / .csv dari komputermu ke Workspace.",
      "Gunakan tombol Undo/Redo (Ctrl+Z / Ctrl+Y) bila ingin kembali ke perubahan sebelumnya.",
    ],
    flowFrom: "SQL Studio & Dataset",
    flowNext: "Algoritma KaTeX & CV/DL",
    flowExplain: "Saat membangun model di Workspace, buka menu Algoritma kapan saja untuk memahami rumus di balik modelnya.",
    icon: FolderGit2,
  },
  {
    page: 6,
    eyebrow: "Langkah 5 · Rumus & Lanjutan",
    title: "Algoritma KaTeX, Big Data & CV/DL",
    route: "/algoritma",
    routeLabel: "Buka Algoritma & Rumus",
    fungsi:
      "Menjembatani rumus matematika/statistika ke sintaks Python, lalu membawa kemampuanmu naik ke Big Data, Pengolahan Citra Digital, PyTorch, dan LLM.",
    caraPakai: [
      "Buka menu Algoritma & Arsitektur untuk melihat persamaan KaTeX dipetakan ke baris kode Python.",
      "Buka Big Data & GPU Lab untuk membandingkan kecepatan Polars vs Pandas serta DuckDB Parquet.",
      "Buka CV, DL & AI Maxing untuk mempelajari Pengolahan Citra Digital (PCD), CNN, RAG, dan LoRA.",
    ],
    flowFrom: "Workspace Pribadi",
    flowNext: "Arena Lomba, MLOps & Buku PDF",
    flowExplain: "Setelah menguasai algoritma dan pemodelan lanjutan, uji modelmu di Arena Lomba dan pelajari cara deploy.",
    icon: Brain,
  },
  {
    page: 7,
    eyebrow: "Langkah 6 · Uji & Portofolio",
    title: "Arena Lomba, MLOps & Buku Handbook PDF",
    route: "/docs",
    routeLabel: "Buka Buku & Dokumentasi",
    fungsi:
      "Mengukur kemampuan lewat simulasi lomba tabular, mempelajari deployment produksi (FastAPI, Docker, HF Spaces), serta membaca Buku PDF Handbook 165 halaman.",
    caraPakai: [
      "Buka Kompetisi & Kasus untuk mengunggah prediksi CSV ke Leaderboard instan (< 5 ms) dan latihan interview.",
      "Buka MLOps & HF Spaces untuk mengemas model ke API siap pakai.",
      "Buka Dokumen & Diagram untuk membaca 15 Deep Dive, 15 diagram, atau mengunduh Buku PDF Handbook.",
    ],
    flowFrom: "Algoritma & CV/DL",
    flowNext: "AI Tutor 5 Lapis",
    flowExplain: "Di tahap mana pun kamu belajar, AI Tutor selalu siap membantu menjelaskan konsep atau menulis kode.",
    icon: Trophy,
  },
  {
    page: 8,
    eyebrow: "Langkah 7 · Pendamping 24 Jam",
    title: "AI Tutor 5 Lapis & Siap Mulai!",
    route: "/ai-tutor",
    routeLabel: "Buka AI Tutor",
    fungsi:
      "Asisten belajar AI gratis yang terhubung ke seluruh materi ZAA'DS (BM25 RAG), otomatis rotasi model jika sibuk, dan menyimpan semua histori sesi chat.",
    caraPakai: [
      "Pilih mode Guide (penjelasan pelan), Tulis Kode (contoh sintaks siap jalan), atau Debug Error.",
      "Setiap percakapan otomatis tersimpan sebagai sesi terpisah di sidebar chat agar bisa dibuka lagi.",
      "Kamu bisa mengakses panduan ini kembali kapan saja lewat menu Panduan Alur di sidebar kiri.",
    ],
    flowFrom: "Seluruh Fitur ZAA'DS",
    flowNext: "Mulai Praktik di Workspace / Kurikulum",
    flowExplain: "Sekarang kamu sudah paham fungsi setiap fitur dan alurnya. Klik tombol di bawah untuk langsung mulai!",
    icon: Bot,
  },
];

export default function OnboardingGuidePage() {
  const router = useRouter();
  const [pageIdx, setPageIdx] = useState(0);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const u = getStoredUser();
    if (u?.name) setUserName(u.name.split(" ")[0]);
  }, []);

  const step = TOUR_STEPS[pageIdx];
  const Icon = step.icon;
  const total = TOUR_STEPS.length;
  const isFirst = pageIdx === 0;
  const isLast = pageIdx === total - 1;

  const finishAndGo = (dest: string) => {
    markOnboardingDone();
    router.push(dest);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 py-2 sm:py-4">
      {/* Header Ringkas & Tombol Lewati */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)]/12 px-3 py-1 font-mono text-[11px] font-semibold text-[var(--accent)]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Panduan Pemakaian Fitur · Halaman {step.page} dari {total}</span>
          </span>
          <h1 className="mt-2 text-xl font-extrabold tracking-tight sm:text-2xl">
            {userName ? `Selamat Datang, ${userName}! Kenali Alur ZAA'DS` : "Kenali Alur Pemakaian ZAA'DS"}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => finishAndGo("/workspace")}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          Lewati ke Workspace
        </button>
      </div>

      {/* Progress Bar */}
      <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
        <div
          className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
          style={{ width: `${((pageIdx + 1) / total) * 100}%` }}
        />
      </div>

      {/* Kartu Konten Utama Per Halaman Pagination */}
      <div
        key={step.page}
        className="zaa-pop space-y-6 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent)]/14 text-[var(--accent)]">
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                {step.eyebrow}
              </p>
              <h2 className="mt-0.5 text-xl font-extrabold tracking-tight sm:text-2xl">{step.title}</h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => finishAndGo(step.route)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-3.5 py-2 text-xs font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)]/20 cursor-pointer"
          >
            <span>{step.routeLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* 1. Fungsinya Buat Apa */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:p-5">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
            1. Fungsinya Buat Apa?
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-primary)]">{step.fungsi}</p>
        </div>

        {/* 2. Cara Pakainya */}
        <div className="space-y-2.5">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
            2. Cara Memakainya
          </p>
          <div className="space-y-2">
            {step.caraPakai.map((item, i) => (
              <div
                key={item}
                className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] font-mono text-[11px] font-bold text-white">
                  {i + 1}
                </span>
                <span className="leading-relaxed text-[var(--text-secondary)]">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Alur Dari Fitur Ini ke Fitur Selanjutnya */}
        <div className="rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent)]/8 p-4 sm:p-5">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
            3. Alur Perpindahan Fitur
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-[var(--text-secondary)]">
              {step.flowFrom}
            </span>
            <ArrowRight className="h-4 w-4 text-[var(--accent)]" />
            <span className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-white">
              {step.title}
            </span>
            <ArrowRight className="h-4 w-4 text-[var(--accent)]" />
            <span className="rounded-lg border border-[var(--accent)]/40 bg-[var(--bg-surface)] px-3 py-1.5 text-[var(--accent)]">
              {step.flowNext}
            </span>
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">{step.flowExplain}</p>
        </div>

        {/* Aksi Akhir Khusus Halaman 8 */}
        {isLast && (
          <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border-subtle)] pt-4">
            <button
              type="button"
              onClick={() => finishAndGo("/kurikulum")}
              className="zaa-sheen-btn inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-95 cursor-pointer"
            >
              <GraduationCap className="h-4 w-4" />
              <span>Mulai dari Kurikulum Minggu 01</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => finishAndGo("/workspace")}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 py-3 text-sm font-semibold hover:border-[var(--accent)] cursor-pointer"
            >
              <FolderGit2 className="h-4 w-4 text-[var(--accent)]" />
              <span>Langsung ke Workspace Pribadi</span>
            </button>
          </div>
        )}
      </div>

      {/* Kontrol Pagination (Sebelumnya | Nomor 1..8 | Lanjut) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <button
          type="button"
          disabled={isFirst}
          onClick={() => setPageIdx((i) => Math.max(0, i - 1))}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-semibold transition hover:border-[var(--accent)] disabled:opacity-40 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Sebelumnya</span>
        </button>

        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {TOUR_STEPS.map((s, idx) => {
            const active = idx === pageIdx;
            const passed = idx < pageIdx;
            return (
              <button
                key={s.page}
                type="button"
                onClick={() => setPageIdx(idx)}
                title={`Halaman ${s.page}: ${s.title}`}
                className={`flex h-8 w-8 items-center justify-center rounded-lg font-mono text-xs font-bold transition cursor-pointer ${
                  active
                    ? "bg-[var(--accent)] text-white shadow-sm"
                    : passed
                    ? "border border-[var(--accent)]/40 bg-[var(--accent)]/12 text-[var(--accent)]"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent)]"
                }`}
              >
                {s.page}
              </button>
            );
          })}
        </div>

        {isLast ? (
          <button
            type="button"
            onClick={() => finishAndGo("/workspace")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:opacity-95 cursor-pointer"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Selesai</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setPageIdx((i) => Math.min(total - 1, i + 1))}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:opacity-95 cursor-pointer"
          >
            <span>Lanjut</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Ringkasan Mini Tautan Cepat */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[var(--text-secondary)]">
        <Link href="/docs" onClick={markOnboardingDone} className="inline-flex items-center gap-1 hover:text-[var(--accent)]">
          <BookOpen className="h-3.5 w-3.5" />
          <span>Buku PDF Handbook</span>
        </Link>
        <Link href="/ai-ml-mastery" onClick={markOnboardingDone} className="inline-flex items-center gap-1 hover:text-[var(--accent)]">
          <Layers className="h-3.5 w-3.5" />
          <span>CV, DL & AI Maxing</span>
        </Link>
      </div>
    </div>
  );
}
