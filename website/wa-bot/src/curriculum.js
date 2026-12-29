import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BOT_ROOT = path.resolve(__dirname, "..");
const STATE_DIR = path.join(BOT_ROOT, "data");
const STATE_FILE = path.join(STATE_DIR, "bot-state.json");

function resolveSourceRoot() {
  if (process.env.SOURCE_ROOT && fs.existsSync(process.env.SOURCE_ROOT)) {
    return path.resolve(process.env.SOURCE_ROOT);
  }
  return path.resolve(BOT_ROOT, "..", "..");
}

export const SOURCE_ROOT = resolveSourceRoot();
const KURIKULUM_DIR = path.join(SOURCE_ROOT, "kurikulum");
const QUIZZES_DIR = path.join(SOURCE_ROOT, "website", "shared", "quizzes", "meetings");

const DAILY_FOCUS = [
  { day: 1, title: "Baca Konsep dan Peta Minggu", activity: "Pelajari konsep inti 4 lapis (definisi, analogi, fungsi, contoh) serta bahan bacaan wajib minggu ini." },
  { day: 2, title: "Praktik Notebook Inti Bagian 1", activity: "Buka notebook minggu ini di web, jalankan sel per sel sambil pahami setiap output dan grafik." },
  { day: 3, title: "Praktik Notebook dan Eksperimen", activity: "Ketik ulang kode latihan tanpa menyalin langsung, ubah parameter, lalu catat hasil perubahannya." },
  { day: 4, title: "Latihan SQL Studio dan Dataset Hub", activity: "Kerjakan minimal 1 sampai 2 tantangan SQL Auto Grader dan eksplor profil dataset Kaggle di web." },
  { day: 5, title: "Kuis 5 Soal dan Error Analysis", activity: "Kerjakan 5 soal kuis pertemuan di web atau langsung ketik *kuis* di WA ini, lalu catat kesalahan umum." },
  { day: 6, title: "Deliverable Mingguan dan Mini Proyek", activity: "Selesaikan deliverable wajib minggu ini, pastikan notebook bersih tanpa error saat Run All." },
  { day: 7, title: "Review Ringkas dan Refleksi", activity: "Tulis 3 poin utama yang dipelajari minggu ini di learning log dan coba jelaskan ulang dengan bahasamu sendiri." },
];

function extractSection(md, heading) {
  const regex = new RegExp(`##\\s+${heading}\\s*\\r?\\n([\\s\\S]*?)(?=\\r?\\n##\\s+|$)`, "i");
  const m = md.match(regex);
  return m ? m[1].trim() : "";
}

function extractListItems(block) {
  return block
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /^(\d+\.|[*•-])\s+/.test(l))
    .map((l) => l.replace(/^(\d+\.|[*•-])\s+/, "").replace(/`/g, "").trim());
}

export function loadAllMeetings() {
  if (!fs.existsSync(KURIKULUM_DIR)) return [];
  const dirs = fs
    .readdirSync(KURIKULUM_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.startsWith("minggu-"))
    .map((d) => d.name)
    .sort();

  return dirs.map((slug, idx) => {
    const readmePath = path.join(KURIKULUM_DIR, slug, "README.md");
    const raw = fs.existsSync(readmePath) ? fs.readFileSync(readmePath, "utf8") : "";
    const titleMatch = raw.match(/^#\s+(.+)$/m);
    const bulanMatch = raw.match(/^Bulan\s+\d+:.+$/m);
    const tema = extractSection(raw, "Tema").split(/\r?\n/)[0] || slug;
    const deliverable = extractSection(raw, "Deliverable").split(/\r?\n/)[0] || "Selesaikan notebook dan catatan mingguan";
    const notebooks = extractListItems(extractSection(raw, "Notebook yang Dijalankan"));
    const rincian = extractListItems(extractSection(raw, "Rincian Pembahasan Lengkap"));
    const latihan = extractListItems(extractSection(raw, "Latihan"));

    return {
      weekNumber: idx + 1,
      slug,
      title: titleMatch ? titleMatch[1].trim() : slug,
      bulan: bulanMatch ? bulanMatch[0].trim() : `Minggu ${idx + 1}`,
      tema: tema.trim(),
      deliverable: deliverable.trim(),
      notebooks,
      rincian,
      latihan,
      raw,
    };
  });
}

export function loadMeetingQuiz(slug) {
  const fp = path.join(QUIZZES_DIR, `${slug}.json`);
  if (!fs.existsSync(fp)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(fp, "utf8"));
    return Array.isArray(parsed.questions) ? parsed.questions : [];
  } catch {
    return [];
  }
}

export function loadState() {
  fs.mkdirSync(STATE_DIR, { recursive: true });
  if (!fs.existsSync(STATE_FILE)) {
    const initial = {
      currentWeek: 1,
      currentDayInWeek: 1,
      totalDaysDone: 0,
      streak: 0,
      lastDoneDate: null,
      quizCorrect: 0,
      quizTotal: 0,
      activeQuiz: null,
    };
    fs.writeFileSync(STATE_FILE, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
  try {
    return JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
  } catch {
    return {
      currentWeek: 1,
      currentDayInWeek: 1,
      totalDaysDone: 0,
      streak: 0,
      lastDoneDate: null,
      quizCorrect: 0,
      quizTotal: 0,
      activeQuiz: null,
    };
  }
}

export function saveState(state) {
  fs.mkdirSync(STATE_DIR, { recursive: true });
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), "utf8");
}

function notebookToUrl(siteUrl, nbPath) {
  const clean = nbPath.replace(/\.ipynb$/i, "").replace(/^\/+/, "");
  return `${siteUrl}/notebook/${clean}`;
}

export function getTodayDateWib() {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
}

export function buildDailyReminderMessage(meetings, state, siteUrl) {
  const baseUrl = siteUrl.replace(/\/+$/, "");
  const weekIdx = Math.min(Math.max(1, state.currentWeek), meetings.length) - 1;
  const meeting = meetings[weekIdx];
  const dayInfo = DAILY_FOCUS[(Math.max(1, state.currentDayInWeek) - 1) % DAILY_FOCUS.length];

  if (!meeting) {
    return `Halo! Kurikulum belum ditemukan. Cek website belajar di ${baseUrl}`;
  }

  const topTopic = meeting.rincian[(state.currentDayInWeek - 1) % Math.max(1, meeting.rincian.length)] || meeting.tema;
  const topExercise = meeting.latihan[(state.currentDayInWeek - 1) % Math.max(1, meeting.latihan.length)] || meeting.deliverable;

  const lines = [
    `*Selamat Pagi! Jadwal Belajar Data Science (07:00 WIB)*`,
    `Tanggal: ${getTodayDateWib()}`,
    `Progres: *Minggu ${meeting.weekNumber} dari ${meetings.length}* (Hari ke ${state.currentDayInWeek}/7) | Streak: *${state.streak} hari*`,
    ``,
    `*${meeting.title}*`,
    `${meeting.bulan}`,
    `Tema: ${meeting.tema}`,
    ``,
    `*Target Belajar Hari Ini (Hari ${dayInfo.day}):*`,
    `* Fokus: ${dayInfo.title}`,
    `* Panduan: ${dayInfo.activity}`,
    `* Materi Inti: ${topTopic}`,
    `* Latihan Utama: ${topExercise}`,
    `* Deliverable Minggu Ini: ${meeting.deliverable}`,
    ``,
    `*Tautan Langsung Web Belajar:*`,
    `* Materi Pertemuan: ${baseUrl}/kurikulum/${meeting.slug}`,
  ];

  if (meeting.notebooks.length > 0) {
    lines.push(`* Notebook Praktik: ${notebookToUrl(baseUrl, meeting.notebooks[0])}`);
  }
  lines.push(`* SQL Studio: ${baseUrl}/sql`);
  lines.push(`* AI Tutor Web: ${baseUrl}/ai-tutor`);
  lines.push(``);
  lines.push(`*Perintah Cepat WA Agent:*`);
  lines.push(`* Balas *selesai* jika target hari ini beres`);
  lines.push(`* Balas *kuis* untuk latihan soal pilihan ganda`);
  lines.push(`* Balas *progres* untuk cek statistik belajar`);
  lines.push(`* Atau langsung ketik pertanyaan apa saja, AI Tutor siap bantu!`);

  return lines.join("\n");
}
