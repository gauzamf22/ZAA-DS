const OVH_BASE_URL = (
  process.env.OVH_AI_BASE_URL || "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1"
).replace(/\/+$/, "");

const OVH_API_KEY = (process.env.OVH_AI_API_KEY || "").trim();
const LOCAL_BACKEND_URL = (process.env.LOCAL_BACKEND_URL || "http://localhost:8000").replace(/\/+$/, "");

const OVH_FREE_MODELS = [
  "Meta-Llama-3_3-70B-Instruct",
  "Mistral-Small-3.2-24B-Instruct-2506",
  "Qwen2.5-VL-72B-Instruct",
  "Qwen3.5-9B",
  "gemma-4-26b-a4b",
  "Qwen3.6-27B",
  "Qwen3.8-27B",
  "gpt-oss-20b",
  "gpt-oss-120b",
  "DeepSeek-V4.1-Flash-1017",
];

function stripHyphensInProse(text) {
  return text.replace(/\s+[—–-]\s+/g, ", ");
}

async function tryLocalFastApi(question, weekContext) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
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
    return `${stripHyphensInProse(localAnswer)}\n\n_Sumber: AI Tutor FastAPI Lokal (906 chunk RAG)_`;
  }

  // 2. Langsung ke OVHcloud AI Endpoints gratis (10 model fallback)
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

  for (const model of OVH_FREE_MODELS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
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
      if (!res.ok) continue;

      const data = await res.json();
      const msg = data?.choices?.[0]?.message;
      const text = (msg?.content || msg?.reasoning_content || msg?.reasoning || "").trim();
      if (text) {
        return `${stripHyphensInProse(text)}\n\n_Model AI: ${model} (OVHcloud Gratis)_`;
      }
    } catch {
      clearTimeout(timer);
    }
  }

  return "Maaf, seluruh model gratis OVHcloud sedang padat sementara. Coba kirim ulang pertanyaanmu 30 detik lagi ya!";
}
