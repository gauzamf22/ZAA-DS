import type { KnowledgeHit, QueryIntent } from "./knowledge";

export const OVH_BASE_URL = (
  process.env.OVH_AI_BASE_URL || "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1"
).replace(/\/$/, "");

export const POLLINATIONS_CHAT_URL = "https://text.pollinations.ai/openai";
export const POLLINATIONS_SIMPLE_URL = "https://text.pollinations.ai/";

/**
 * 17 model chat LLM gratis aktif pada OVHcloud AI Endpoints.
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
    "Mode Guide: jawab langsung tepat sesuai pertanyaan pengguna secara jelas, terstruktur, dan mudah dipahami. Jika pengguna menanyakan cara membuat kode, langsung berikan contoh kode ringkas beserta penjelasan intinya. Jangan memaksakan format kaku bila pertanyaan singkat.",
  code:
    "Mode Tulis Kode: langsung tulis kode Python atau query SQL yang bersih, idiomatis, bebas data leakage, dan siap dijalankan di dalam blok ```python atau ```sql, diikuti penjelasan ringkas tentang logika utamanya.",
  debug:
    "Mode Debug Error: langsung identifikasi akar penyebab error dari kode atau traceback pengguna, jelaskan singkat mengapa terjadi, lalu berikan blok kode perbaikan utuh di dalam ```python atau ```sql.",
};

const SYSTEM_BASE = `Anda adalah AI Tutor Data Science, Python, SQL, Machine Learning, Deep Learning, Computer Vision, LLM/RAG, dan MLOps pada platform ZAA'DS.

Aturan utama agar jawaban selalu akurat dan relevan:
1. Prioritas nomor satu adalah menjawab PERSIS apa yang ditanyakan pengguna, secara natural, lugas, dan proporsional dengan panjang pertanyaannya.
2. Apabila pengguna hanya menyapa atau merespons singkat (misal "halo", "yowis", "oke", "makasih", "tes"), balas secara ramah dan singkat dalam 1 sampai 2 kalimat saja. JANGAN langsung menceramahi teori atau menjelaskan isi halaman secara acak.
3. Kutipan Knowledge Base di bawah bersifat REFERENSI PENDUKUNG OPSIONAL. Gunakan hanya jika benar benar menjawab langsung pertanyaan pengguna; jika kutipan kurang relevan, abaikan sepenuhnya dan jawab berdasarkan pengetahuan Data Science yang akurat.
4. Ikuti bahasa pengguna (default Bahasa Indonesia yang rapi dan alami; gunakan Bahasa Inggris bila pengguna bertanya dalam Bahasa Inggris).
5. Hindari tanda hubung (-) sebagai penghubung antar kata atau kalimat pada prosa Bahasa Indonesia (tanda hubung tetap boleh dipakai di dalam kode, rumus, dan istilah teknis dalam backtick).`;

export function buildOvhMessages(
  messages: Array<{ role: string; content: string }>,
  mode: string,
  citations: KnowledgeHit[],
  activeContext?: Record<string, unknown>,
  intent: QueryIntent = "concept",
  includeActiveContext = false
) {
  const parts = [SYSTEM_BASE];

  if (intent === "chitchat") {
    parts.push("\nPengguna baru saja mengirim sapaan atau obrolan singkat. Balas hangat, santai, dan ringkas (maksimal 2 kalimat), lalu tawarkan bantuan jika ada topik Data Science atau kode yang ingin dibahas.");
  } else {
    parts.push("", MODE_PROMPTS[mode] || MODE_PROMPTS.guide);
    if (includeActiveContext && activeContext) {
      const ctxLines: string[] = [];
      for (const k of ["notebook", "cell_code", "cell_error", "sql_query", "dataset", "algorithm"]) {
        const v = activeContext[k];
        if (v) ctxLines.push(`* ${k}: ${String(v).slice(0, 1600)}`);
      }
      if (ctxLines.length > 0) {
        parts.push("\nKonteks kode atau error yang sedang dibuka pengguna:\n" + ctxLines.join("\n"));
      }
    }
    if (citations.length > 0) {
      parts.push("\nReferensi opsional dari Knowledge Base ZAA'DS (pakai hanya jika cocok dengan pertanyaan):");
      citations.slice(0, 3).forEach((c, i) => {
        parts.push(`[${i + 1}] ${c.title}:\n${c.excerpt.slice(0, 520)}`);
      });
    }
  }

  return [
    { role: "system", content: parts.join("\n") },
    ...messages.slice(-8).filter((m) => m.role === "user" || m.role === "assistant"),
  ];
}
