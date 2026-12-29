import "dotenv/config";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cron from "node-cron";
import pino from "pino";
import qrcode from "qrcode-terminal";
import makeWASocket, {
  DisconnectReason,
  fetchLatestBaileysVersion,
  useMultiFileAuthState,
} from "@whiskeysockets/baileys";
import {
  buildDailyReminderMessage,
  loadAllMeetings,
  loadMeetingQuiz,
  loadState,
  saveState,
} from "./curriculum.js";
import { askStudyAgent } from "./ai-agent.js";
import { restoreAuthBundleIfPresent } from "./auth-bundle.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AUTH_DIR = path.resolve(__dirname, "..", "auth_info");

const BOT_NUMBER = (process.env.WA_BOT_NUMBER || "").replace(/\D/g, "");
const TARGET_NUMBER = (process.env.WA_TARGET_NUMBER || "").replace(/\D/g, "");
const SITE_URL = (process.env.SITE_URL || "https://frontend-rouge-alpha-xciuxi0ans.vercel.app").replace(/\/+$/, "");
const CRON_SCHEDULE = process.env.CRON_SCHEDULE || "0 7 * * *";
const TIMEZONE = process.env.TIMEZONE || "Asia/Jakarta";
const USE_PAIRING = process.argv.includes("--pairing") || (process.env.WA_AUTH_MODE || "qr").toLowerCase() === "pairing";
const USE_QR = !USE_PAIRING || process.argv.includes("--qr");
const PREVIEW_MODE = process.argv.includes("--preview");
const SEND_NOW_MODE = process.argv.includes("--send-now");

const meetings = loadAllMeetings();

function getCurrentMeeting(state) {
  const idx = Math.min(Math.max(1, state.currentWeek), Math.max(1, meetings.length)) - 1;
  return meetings[idx];
}

function buildMenuMessage() {
  return [
    `*Bot Agent Belajar Data Science*`,
    ``,
    `Daftar perintah yang bisa kamu kirim kapan saja:`,
    `* *jadwal* : Lihat target belajar hari ini dan tautan web`,
    `* *selesai* : Tandai hari ini tuntas dan naikkan streak`,
    `* *kuis* : Latihan 1 soal pilihan ganda minggu ini (balas A, B, C, atau D)`,
    `* *progres* : Lihat persentase progres 57 minggu dan skor kuis`,
    `* *minggu 5* : Ganti fokus aktif ke minggu tertentu (1 sampai ${meetings.length})`,
    `* *link* : Kirim semua tautan cepat website belajar`,
    `* *Ketik pertanyaan bebas* : Langsung dijawab AI Tutor OVHcloud sesuai kurikulum`,
    ``,
    `Pengingat otomatis aktif setiap jam *07:00 WIB*.`,
  ].join("\n");
}

function buildLinksMessage(meeting) {
  return [
    `*Tautan Cepat Platform Belajar (Vercel Live)*`,
    `* Beranda & Peta: ${SITE_URL}`,
    `* Pertemuan Aktif (${meeting.title}): ${SITE_URL}/kurikulum/${meeting.slug}`,
    `* Semua Kurikulum (57 Minggu): ${SITE_URL}/kurikulum`,
    `* Notebook Lab (35 Notebook): ${SITE_URL}/notebook`,
    `* SQL Studio & Big Data: ${SITE_URL}/sql`,
    `* Dataset Hub (19 Dataset): ${SITE_URL}/datasets`,
    `* Algoritma & Arsitektur: ${SITE_URL}/algoritma`,
    `* AI Tutor OVHcloud: ${SITE_URL}/ai-tutor`,
  ].join("\n");
}

function formatQuizPrompt(q, weekNumber) {
  const labels = ["A", "B", "C", "D"];
  const opts = q.options.map((opt, i) => `*${labels[i]}.* ${opt}`).join("\n");
  return [
    `*Kuis Cepat Minggu ${weekNumber}*`,
    ``,
    q.question,
    ``,
    opts,
    ``,
    `Balas dengan huruf *A*, *B*, *C*, atau *D*.`,
  ].join("\n");
}

async function handleOwnerText(rawText) {
  const text = rawText.trim();
  const lower = text.toLowerCase();
  const state = loadState();
  const meeting = getCurrentMeeting(state);

  // Cek jawaban kuis yang sedang aktif (A/B/C/D)
  if (state.activeQuiz && /^[abcd]$/i.test(lower)) {
    const idx = "abcd".indexOf(lower);
    const quiz = state.activeQuiz;
    const isRight = idx === quiz.correctIndex;
    state.quizTotal += 1;
    if (isRight) state.quizCorrect += 1;
    state.activeQuiz = null;
    saveState(state);

    const correctLetter = ["A", "B", "C", "D"][quiz.correctIndex] || "A";
    return [
      isRight ? `*BENAR! Mantap!*` : `*Belum tepat.* Jawaban benar adalah *${correctLetter}*.`,
      ``,
      `Pembahasan: ${quiz.explanation}`,
      ``,
      `Skor kuis WA kamu: *${state.quizCorrect}/${state.quizTotal}*. Ketik *kuis* lagi untuk soal berikutnya.`,
    ].join("\n");
  }

  if (lower === "menu" || lower === "help" || lower === "bantuan") {
    return buildMenuMessage();
  }

  if (lower === "jadwal" || lower === "hari ini" || lower === "target") {
    return buildDailyReminderMessage(meetings, state, SITE_URL);
  }

  if (lower === "link" || lower === "web" || lower === "url") {
    return buildLinksMessage(meeting);
  }

  if (lower === "progres" || lower === "progress" || lower === "status") {
    const pct = ((state.currentWeek / Math.max(1, meetings.length)) * 100).toFixed(1);
    return [
      `*Laporan Progres Belajar 1 Tahun*`,
      `* Minggu Aktif: *Minggu ${state.currentWeek} / ${meetings.length}* (${pct}%)`,
      `* Hari di Minggu Ini: *Hari ${state.currentDayInWeek} / 7*`,
      `* Total Hari Tuntas: *${state.totalDaysDone} hari*`,
      `* Streak Beruntun: *${state.streak} hari*`,
      `* Skor Kuis WA: *${state.quizCorrect}/${state.quizTotal}*`,
      `* Fokus Sekarang: ${meeting.title} (${meeting.tema})`,
      `* Web: ${SITE_URL}/kurikulum/${meeting.slug}`,
    ].join("\n");
  }

  if (lower === "selesai" || lower === "done") {
    const todayKey = new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE }).format(new Date());
    if (state.lastDoneDate !== todayKey) {
      state.totalDaysDone += 1;
      state.streak += 1;
      state.lastDoneDate = todayKey;
    }
    if (state.currentDayInWeek >= 7) {
      state.currentDayInWeek = 1;
      state.currentWeek = Math.min(meetings.length, state.currentWeek + 1);
    } else {
      state.currentDayInWeek += 1;
    }
    saveState(state);
    const nextMeeting = getCurrentMeeting(state);
    return [
      `*Keren! Target hari ini tercatat selesai.*`,
      `Streak kamu sekarang: *${state.streak} hari* (Total ${state.totalDaysDone} hari tuntas).`,
      ``,
      `Target berikutnya: *Minggu ${state.currentWeek} Hari ${state.currentDayInWeek}* (${nextMeeting.title}).`,
      `Ketik *jadwal* kapan saja untuk melihat rincian target berikutnya.`,
    ].join("\n");
  }

  const weekJump = lower.match(/^minggu\s+(\d{1,2})$/);
  if (weekJump) {
    const targetWeek = Number(weekJump[1]);
    if (targetWeek >= 1 && targetWeek <= meetings.length) {
      state.currentWeek = targetWeek;
      state.currentDayInWeek = 1;
      saveState(state);
      return buildDailyReminderMessage(meetings, state, SITE_URL);
    }
    return `Pilih angka minggu antara 1 sampai ${meetings.length} ya (contoh: *minggu 4*).`;
  }

  if (lower === "kuis" || lower === "quiz") {
    const qs = loadMeetingQuiz(meeting.slug);
    if (qs.length === 0) {
      return `Belum ada soal kuis untuk ${meeting.slug}. Buka kuis lengkap di ${SITE_URL}/kurikulum/${meeting.slug}`;
    }
    const picked = qs[Math.floor(Math.random() * qs.length)];
    state.activeQuiz = picked;
    saveState(state);
    return formatQuizPrompt(picked, meeting.weekNumber);
  }

  // Pertanyaan bebas -> langsung dijawab AI Agent OVHcloud
  return await askStudyAgent(text, meeting);
}

async function runPreview() {
  const state = loadState();
  const meeting = getCurrentMeeting(state);
  console.log("=== PREVIEW PESAN PENGINGAT JAM 07:00 WIB ===\n");
  console.log(buildDailyReminderMessage(meetings, state, SITE_URL));
  console.log("\n=== PREVIEW KUIS MINGGU AKTIF ===\n");
  const qs = loadMeetingQuiz(meeting.slug);
  if (qs.length > 0) console.log(formatQuizPrompt(qs[0], meeting.weekNumber));
  console.log("\n=== UJI LIVE AI AGENT OVHCLOUD ===\n");
  const aiReply = await askStudyAgent("Apa bedanya supervised dan unsupervised learning secara singkat?", meeting);
  console.log(aiReply);
}

function extractDigits(jid) {
  if (!jid || typeof jid !== "string") return "";
  return jid.split("@")[0].split(":")[0].replace(/\D/g, "");
}

function extractMessageText(message) {
  if (!message) return "";
  const inner =
    message.ephemeralMessage?.message ||
    message.viewOnceMessage?.message ||
    message.viewOnceMessageV2?.message ||
    message;
  return (
    inner.conversation ||
    inner.extendedTextMessage?.text ||
    inner.imageMessage?.caption ||
    inner.videoMessage?.caption ||
    ""
  );
}

async function isFromTargetOwner(sock, msg, knownTargetLid) {
  const remoteJid = msg.key.remoteJid || "";
  if (!remoteJid || remoteJid.endsWith("@g.us") || remoteJid === "status@broadcast") {
    return false;
  }

  const candidates = [
    remoteJid,
    msg.key.remoteJidAlt,
    msg.key.participant,
    msg.key.participantAlt,
  ].filter(Boolean);

  for (const jid of candidates) {
    if (extractDigits(jid) === TARGET_NUMBER) return true;
    if (knownTargetLid && extractDigits(jid) === extractDigits(knownTargetLid)) return true;
  }

  // Baileys v7 memakai @lid untuk chat pribadi: ubah LID ke nomor HP (PN)
  if (remoteJid.endsWith("@lid")) {
    try {
      const pn = await sock.signalRepository?.lidMapping?.getPNForLID(remoteJid);
      if (pn && extractDigits(pn) === TARGET_NUMBER) return true;
    } catch {
      // abaikan jika mapping belum ada
    }
  }
  return false;
}

let isWaConnected = false;
let healthServerStarted = false;

function startHealthServer() {
  if (healthServerStarted || PREVIEW_MODE || SEND_NOW_MODE) return;
  healthServerStarted = true;
  const port = Number(process.env.PORT || 3001);
  const server = http.createServer((req, res) => {
    if (req.url === "/" || req.url === "/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          ok: true,
          service: "belajar-ds-wa-bot",
          connected: isWaConnected,
          schedule: CRON_SCHEDULE,
          timezone: TIMEZONE,
          site_url: SITE_URL,
        })
      );
      return;
    }
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: false, error: "not_found" }));
  });
  server.on("error", (err) => {
    console.warn("[WA BOT] Health server dilewati:", err?.message || err);
  });
  server.listen(port, "0.0.0.0", () => {
    console.log(`[WA BOT] Healthcheck HTTP aktif di port ${port} (/health)`);
  });
}

async function startBot() {
  if (!TARGET_NUMBER) {
    console.error("[ERROR] WA_TARGET_NUMBER belum diisi di website/wa-bot/.env");
    process.exit(1);
  }

  startHealthServer();
  restoreAuthBundleIfPresent(AUTH_DIR);

  const { state: authState, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
  const { version } = await fetchLatestBaileysVersion();
  const targetJid = `${TARGET_NUMBER}@s.whatsapp.net`;
  let knownTargetLid = "";

  const sock = makeWASocket({
    version,
    auth: authState,
    logger: pino({ level: "silent" }),
    printQRInTerminal: false,
    browser: ["BelajarDS Bot", "Chrome", "124.0"],
  });

  sock.ev.on("creds.update", saveCreds);

  let pairingRequested = false;
  let cronTask = null;

  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      if (USE_QR) {
        console.log("\n[WA BOT] Scan QR ini di WhatsApp nomor bot (Perangkat Tertaut -> Tautkan Perangkat):");
        qrcode.generate(qr, { small: true });
      } else if (!pairingRequested && !authState.creds.registered && BOT_NUMBER) {
        pairingRequested = true;
        try {
          const code = await sock.requestPairingCode(BOT_NUMBER);
          console.log("\n========================================================");
          console.log(`  KODE PAIRING WHATSAPP (8 DIGIT): ${code}`);
          console.log("  Buka WhatsApp di HP nomor bot -> Titik Tiga -> Perangkat Tertaut");
          console.log("  -> Tautkan Perangkat -> Tautkan dengan nomor telepon -> Masukkan kode di atas");
          console.log("========================================================\n");
        } catch (err) {
          console.error("[WARN] Gagal minta kode pairing, beralih ke QR:", err?.message || err);
          qrcode.generate(qr, { small: true });
        }
      }
    }

    if (connection === "open") {
      isWaConnected = true;
      try {
        const lid = await sock.signalRepository?.lidMapping?.getLIDForPN(targetJid);
        if (lid) knownTargetLid = lid;
      } catch {
        // abaikan
      }
      console.log(`[WA BOT] Terhubung! Jadwal pengingat aktif: "${CRON_SCHEDULE}" (${TIMEZONE}) -> ${TARGET_NUMBER}`);
      console.log(`[WA BOT] Siap menerima balasan chat dari ${TARGET_NUMBER} (LID: ${knownTargetLid || "auto"})`);

      if (SEND_NOW_MODE) {
        const msg = buildDailyReminderMessage(meetings, loadState(), SITE_URL);
        await sock.sendMessage(targetJid, { text: msg });
        console.log("[WA BOT] Pesan uji kirim berhasil terkirim ke nomor tujuan!");
        setTimeout(() => process.exit(0), 2500);
        return;
      }

      if (!cronTask) {
        cronTask = cron.schedule(
          CRON_SCHEDULE,
          async () => {
            try {
              const msg = buildDailyReminderMessage(meetings, loadState(), SITE_URL);
              await sock.sendMessage(targetJid, { text: msg });
              console.log(`[WA BOT] Pengingat harian 07:00 WIB terkirim ke ${TARGET_NUMBER}`);
            } catch (err) {
              console.error("[WA BOT] Gagal mengirim pengingat harian:", err?.message || err);
            }
          },
          { timezone: TIMEZONE }
        );
      }
    }

    if (connection === "close") {
      isWaConnected = false;
      if (cronTask) {
        cronTask.stop();
        cronTask = null;
      }
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
      console.log(`[WA BOT] Koneksi terputus (kode ${statusCode}). Reconnect=${shouldReconnect}`);
      if (shouldReconnect) {
        setTimeout(() => void startBot(), 4000);
      } else {
        console.log("[WA BOT] Sesi keluar. Hapus folder auth_info lalu jalankan ulang untuk menautkan kembali.");
      }
    }
  });

  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    if (type !== "notify") return;
    for (const msg of messages) {
      if (!msg.message || msg.key.fromMe) continue;
      const remoteJid = msg.key.remoteJid || "";
      const text = extractMessageText(msg.message).trim();
      if (!text) continue;

      const allowed = await isFromTargetOwner(sock, msg, knownTargetLid);
      if (!allowed) {
        console.log(`[WA SKIP] Pesan dari ${remoteJid} (alt: ${msg.key.remoteJidAlt || "-"}) diabaikan.`);
        continue;
      }

      console.log(`[WA MASUK] ${remoteJid}: ${text}`);
      try {
        await sock.sendPresenceUpdate("composing", remoteJid);
        const reply = await handleOwnerText(text);
        await sock.sendMessage(remoteJid, { text: reply }, { quoted: msg });
        console.log(`[WA BALAS] Terkirim (${reply.length} karakter)`);
      } catch (err) {
        console.error("[WA ERROR]", err?.message || err);
      }
    }
  });
}

if (PREVIEW_MODE) {
  void runPreview();
} else {
  void startBot();
}
