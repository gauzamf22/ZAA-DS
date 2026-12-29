const OVH_BASE_URL = (
  process.env.OVH_AI_BASE_URL || "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1"
).replace(/\/+$/, "");

const POLLINATIONS_CHAT_URL = "https://text.pollinations.ai/openai";
const OVH_API_KEY = (process.env.OVH_AI_API_KEY || "").trim();
const LOCAL_BACKEND_URL = (process.env.LOCAL_BACKEND_URL || "http://localhost:8000").replace(/\/+$/, "");

const OVH_FREE_MODELS = [
  "Qwen2.5-VL-72B-Instruct",
  "Mistral-Small-3.2-24B-Instruct-2506",
  "Meta-Llama-3_3-70B-Instruct",
  "Qwen3.5-397B-A17B",
  "qwen3.6-35b-a3b",
  "qwen3-vl-30b-a3b",
  "nemotron3-nano-30b",
  "nemotron3-omni-30b",
  "Qwen3.5-9B",
  "gemma-4-26b-a4b",
  "Qwen3.6-27B",
  "Qwen3.8-27B",
  "gpt-oss-20b",
  "gpt-oss-120b",
  "DeepSeek-V4.1-Flash-1017",
  "Olala-v1.0-mini-7A1B",
];

const cooldownUntil = new Map();

function isCooling(m) {
  const until = cooldownUntil.get(m);
  if (!until) return false;
  if (Date.now() > until) {
    cooldownUntil.delete(m);
    return false;
  }
  return true;
}

function stripThinkingAndHyphens(text) {
  return text
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<thought>[\s\S]*?<\/thought>/gi, "")
    .replace(/^[\s\S]*?<\/think>\s*/i, "")
    .replace(/^[\s\S]*?<\/thought>\s*/i, "")
    .replace(/\s+[—–-]\s+/g, ", ")
    .trim();
}

async function tryLocalFastApi(question, weekContext) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`${LOCAL_BACKEND_URL}/api/ai/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        messages: [
          {
            role: "user",
            content: `[Konteks WA Agent: ${weekContext}]\n\nPertanyaan: ${question}\nJawab ringkas, ramah pemula, maksimal 200 kata agar nyaman dibaca di WhatsApp, tanpa tanda hubung antar kata.`,
          },
        ],
        mode: "guide",
      }),
    });
    clearTimeout(timer);
    if (!res.ok || !res.body) return null;

    const raw = await res.text();
    let answer = "";
    for (const line of raw.split(/\r?\n/)) {
      if (!line.startsWith("data: ")) continue;
      try {
        const evt = JSON.parse(line.slice(6));
        if (evt.type === "token" && evt.content) answer += evt.content;
      } catch {
        // abaikan baris non JSON
      }
    }
    return answer.trim() || null;
  } catch {
    clearTimeout(timer);
    return null;
  }
}

export async function askStudyAgent(question, currentMeeting) {
  const weekContext = currentMeeting
    ? `${currentMeeting.title} (${currentMeeting.bulan}), Tema: ${currentMeeting.tema}, Topik: ${currentMeeting.rincian.slice(0, 5).join("; ")}`
    : "Kurikulum Belajar Data Science 1 Tahun";

  // 1. Coba Backend FastAPI lokal (full 906 chunk RAG) jika Docker lokal sedang menyala
  const localAnswer = await tryLocalFastApi(question, weekContext);
  if (localAnswer) {
    return `${stripThinkingAndHyphens(localAnswer)}\n\n_Sumber: AI Tutor FastAPI Lokal (906 chunk RAG)_`;
  }

  const systemPrompt = [
    "Kamu adalah AI Tutor Data Science, SQL, Machine Learning, Big Data, dan MLOps pribadi di WhatsApp.",
    "Pengguna sedang belajar dari nol dengan kurikulum 57 minggu.",
    `Konteks belajar pengguna saat ini: ${weekContext}.`,
    "Aturan wajib:",
    "1. Jawab dalam Bahasa Indonesia yang jelas, praktis, dan ramah pemula (maksimal 220 kata agar enak dibaca di layar HP).",
    "2. Sertakan analogi sederhana dan contoh kode Python atau SQL singkat bila relevan.",
    "3. JANGAN memakai tanda hubung (-), em dash, atau en dash di antara kata atau kalimat prosa (hanya boleh di dalam kode).",
  ].join("\n");

  const headers = { "Content-Type": "application/json" };
  if (OVH_API_KEY) headers.Authorization = `Bearer ${OVH_API_KEY}`;

  const ready = OVH_FREE_MODELS.filter((m) => !isCooling(m));
  const cooling = OVH_FREE_MODELS.filter((m) => isCooling(m));

  // 2. Rotasi otomatis 16 model gratis OVHcloud dengan cooldown 429
  for (const model of [...ready, ...cooling]) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 16000);
    try {
      const res = await fetch(`${OVH_BASE_URL}/chat/completions`, {
        method: "POST",
        headers,
        signal: controller.signal,
        body: JSON.stringify({
          model,
          temperature: 0.35,
          max_tokens: 900,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: question },
          ],
        }),
      });
      clearTimeout(timer);
      if (!res.ok) {
        cooldownUntil.set(model, Date.now() + (res.status === 429 ? 50000 : 20000));
        continue;
      }

      const data = await res.json();
      const msg = data?.choices?.[0]?.message;
      // Hanya tampilkan hasil akhir (content), abaikan proses thinking/reasoning
      const text = stripThinkingAndHyphens(String(msg?.content || ""));
      if (text) {
        return `${text}\n\n_Model AI: ${model} (OVHcloud Gratis)_`;
      }
      cooldownUntil.set(model, Date.now() + 20000);
    } catch {
      clearTimeout(timer);
      cooldownUntil.set(model, Date.now() + 20000);
    }
  }

  // 3. Fallback otomatis ke Pollinations.ai gratis (terpisah penuh dari kuota OVHcloud)
  const pollCtrl = new AbortController();
  const pollTimer = setTimeout(() => pollCtrl.abort(), 20000);
  try {
    const r = await fetch(POLLINATIONS_CHAT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": "BelajarDS-WABot/1.0" },
      signal: pollCtrl.signal,
      body: JSON.stringify({
        model: "openai",
        temperature: 0.35,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: question },
        ],
      }),
    });
    clearTimeout(pollTimer);
    if (r.ok) {
      const d = await r.json();
      const txt = stripThinkingAndHyphens(String(d?.choices?.[0]?.message?.content || ""));
      if (txt) {
        const realM = String(d?.model || "pollinations-openai").split("/").pop();
        return `${txt}\n\n_Model AI: Pollinations ${realM} (Gratis)_`;
      }
    }
  } catch {
    clearTimeout(pollTimer);
  }

  return "Maaf, seluruh server AI gratis sedang sangat sibuk sesaat. Coba kirim ulang pertanyaanmu 15 detik lagi ya!";
}
