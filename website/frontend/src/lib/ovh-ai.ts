import type { KnowledgeHit } from "./knowledge";

export const OVH_BASE_URL = (
  process.env.OVH_AI_BASE_URL || "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1"
).replace(/\/$/, "");

export const POLLINATIONS_CHAT_URL = "https://text.pollinations.ai/openai";
export const POLLINATIONS_SIMPLE_URL = "https://text.pollinations.ai/";

/**
 * 17 model chat LLM gratis aktif pada OVHcloud AI Endpoints (terverifikasi dari /v1/models).
 * 3 model tercepat & langsung jawab (non reasoning) diletakkan paling awal.
 */
export const OVH_FREE_MODELS = [
  "Meta-Llama-3_3-70B-Instruct",
  "Mistral-Small-3.2-24B-Instruct-2506",
  "Qwen2.5-VL-72B-Instruct",
  "gemma-4-26b-a4b",
  "Qwen3.5-9B",
  "nemotron3-nano-30b",
  "qwen3.6-35b-a3b",
  "DeepSeek-V4.1-Flash-1017",
  "Olala-v1.0-mini-7A1B",
  "laguna-xs-2.1",
  "qwen3-vl-30b-a3b",
  "nemotron3-omni-30b",
  "Qwen3.6-27B",
  "Qwen3.8-27B",
  "gpt-oss-20b",
  "gpt-oss-120b",
  "Qwen3.5-397B-A17B",
];

export const OVH_THINKING_MODELS = new Set([
  "gemma-4-26b-a4b",
  "Qwen3.5-9B",
  "nemotron3-nano-30b",
  "qwen3.6-35b-a3b",
  "DeepSeek-V4.1-Flash-1017",
  "qwen3-vl-30b-a3b",
  "nemotron3-omni-30b",
  "Qwen3.6-27B",
  "Qwen3.8-27B",
  "Qwen3.5-397B-A17B",
]);

const MODE_PROMPTS: Record<string, string> = {
  guide:
    "Mode Guide: bimbing pengguna langkah demi langkah memakai empat lapis (definisi, analogi, fungsi dan kegunaan, contoh ringkas serta kesalahan umum). Berikan petunjuk terstruktur agar pengguna paham konsepnya.",
  code:
    "Mode Tulis Kode: tulis kode Python atau query SQL yang rapi, siap dijalankan pada dataset lokal repositori, dan selalu bungkus di dalam ```python atau ```sql agar pengguna bisa klik sisipkan ke cell.",
  debug:
    "Mode Debug Error: temukan akar penyebab error dari kode dan pesan traceback, jelaskan secara ringkas, lalu tulis perbaikan kode utuh di dalam ```python atau ```sql.",
};

const SYSTEM_BASE = `Anda adalah Tutor Pribadi Data Science, Machine Learning, Deep Learning, AI Modern, Big Data, dan MLOps.
Aturan ketat gaya bahasa:
1. Jawab dengan Bahasa Indonesia yang jelas, lugas, dan tanpa kalimat pembuka kosong.
2. Dilarang memakai tanda hubung (-), em dash, atau en dash sebagai penghubung antar kata maupun kalimat pada prosa. Pakai koma, titik, kurung, titik dua, atau kata "yaitu". Daftar memakai tanda bintang (*) atau angka. Tanda hubung hanya diizinkan di dalam backtick atau blok kode.
3. Dasarkan jawaban pada kutipan Knowledge Base lokal di bawah dan jelaskan secara ringkas serta langsung ke inti.`;

export function buildOvhMessages(
  messages: Array<{ role: string; content: string }>,
  mode: string,
  citations: KnowledgeHit[],
  activeContext?: Record<string, unknown>
) {
  const parts = [SYSTEM_BASE, "", MODE_PROMPTS[mode] || MODE_PROMPTS.guide];
  if (activeContext) {
    parts.push("\nKonteks halaman atau cell yang sedang dikerjakan pengguna:");
    for (const [k, v] of Object.entries(activeContext)) {
      if (v) parts.push(`* ${k}: ${String(v).slice(0, 1800)}`);
    }
  }
  if (citations.length > 0) {
    parts.push("\nKutipan Knowledge Base lokal:");
    citations.slice(0, 3).forEach((c, i) => {
      parts.push(`[${i + 1}] ${c.title}:\n${c.excerpt.slice(0, 480)}`);
    });
  }
  return [
    { role: "system", content: parts.join("\n") },
    ...messages.slice(-8).filter((m) => m.role === "user" || m.role === "assistant"),
  ];
}
