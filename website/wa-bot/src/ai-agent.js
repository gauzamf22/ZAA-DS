const OVH_BASE_URL = (
  process.env.OVH_AI_BASE_URL || "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1"
).replace(/\/+$/, "");

const POLLINATIONS_CHAT_URL = "https://text.pollinations.ai/openai";
const POLLINATIONS_SIMPLE_URL = "https://text.pollinations.ai/";
const OVH_API_KEY = (process.env.OVH_AI_API_KEY || "").trim();
const CLOUD_BACKEND_URL = (
  process.env.CLOUD_BACKEND_URL ||
  process.env.LOCAL_BACKEND_URL ||
  "https://ds-backend-production-ea4091cb.up.railway.app"
).replace(/\/+$/, "");
const SITE_URL = (process.env.SITE_URL || "https://gauzads-learning.vercel.app").replace(/\/+$/, "");

const OVH_FREE_MODELS = [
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
];

const OVH_THINKING_MODELS = new Set([
  "gemma-4-26b-a4b",
  "Qwen3.5-9B",
  "nemotron3-nano-30b",
  "qwen3.6-35b-a3b",
  "DeepSeek-V4.1-Flash-1017",
]);

const FREE_KEY_PROVIDERS = [
  { env: "GROQ_API_KEY", url: "https://api.groq.com/openai/v1/chat/completions", model: "llama-3.3-70b-versatile", label: "Groq" },
  { env: "CEREBRAS_API_KEY", url: "https://api.cerebras.ai/v1/chat/completions", model: "llama-3.3-70b", label: "Cerebras" },
  { env: "GEMINI_API_KEY", url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", model: "gemini-2.5-flash", label: "Gemini" },
  { env: "SAMBANOVA_API_KEY", url: "https://api.sambanova.ai/v1/chat/completions", model: "Meta-Llama-3.3-70B-Instruct", label: "SambaNova" },
  { env: "OPENROUTER_API_KEY", url: "https://openrouter.ai/api/v1/chat/completions", model: "meta-llama/llama-3.3-70b-instruct:free", label: "OpenRouter" },
  { env: "MISTRAL_API_KEY", url: "https://api.mistral.ai/v1/chat/completions", model: "mistral-small-latest", label: "Mistral" },
];

const cooldownUntil = new Map();
let ovhIpCooldownUntil = 0;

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
    .replace(/<(?:think|thought)>[\s\S]*?<\/(?:think|thought)>/gi, "")
    .replace(/^[\s\S]*?<\/(?:think|thought)>\s*/i, "")
    .replace(/\s+[—–-]\s+/g, ", ")
    .trim();
}

async function trySseChatEndpoint(endpointUrl, question, weekContext) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 14000);
  try {
    const res = await fetch(endpointUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-No-Hop": "1" },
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
    let modelName = "";
    for (const line of raw.split(/\r?\n/)) {
      if (!line.startsWith("data:")) continue;
      try {
        const evt = JSON.parse(line.slice(5).trim());
        if (evt.type === "meta" && evt.model) modelName = String(evt.model);
        if (evt.type === "token" && evt.content) answer += evt.content;
      } catch {
        // abaikan
      }
    }
    const clean = stripThinkingAndHyphens(answer);
    if (!clean || clean.includes("sedang sangat sibuk") || clean.includes("sedang sangat padat")) return null;
    return { text: clean, model: modelName || "Cloud AI" };
  } catch {
    clearTimeout(timer);
    return null;
  }
}

export async function askStudyAgent(question, currentMeeting) {
  const weekContext = currentMeeting
    ? `${currentMeeting.title} (${currentMeeting.bulan}), Tema: ${currentMeeting.tema}, Topik: ${currentMeeting.rincian.slice(0, 5).join("; ")}`
    : "Kurikulum Belajar Data Science 1 Tahun";

  const systemPrompt = [
    "Kamu adalah AI Tutor Data Science, SQL, Machine Learning, Deep Learning, PCD, Big Data, dan MLOps pribadi di WhatsApp.",
    "Pengguna sedang belajar dari nol dengan kurikulum 57 minggu.",
    `Konteks belajar pengguna saat ini: ${weekContext}.`,
    "Aturan wajib:",
    "1. Jawab dalam Bahasa Indonesia yang jelas, praktis, dan ramah pemula (maksimal 220 kata agar enak dibaca di layar HP).",
    "2. Sertakan analogi sederhana dan contoh kode Python atau SQL singkat bila relevan.",
    "3. JANGAN memakai tanda hubung (-), em dash, atau en dash di antara kata atau kalimat prosa (hanya boleh di dalam kode).",
  ].join("\n");

  const payloadMessages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: question },
  ];

  // Layer 0: Free Tier API Keys (super cepat) bila tersedia di env Railway
  for (const prov of FREE_KEY_PROVIDERS) {
    const key = (process.env[prov.env] || "").trim();
    if (!key) continue;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
    try {
      const r = await fetch(prov.url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        signal: ctrl.signal,
        body: JSON.stringify({ model: prov.model, temperature: 0.35, max_tokens: 900, messages: payloadMessages }),
      });
      clearTimeout(timer);
      if (r.ok) {
        const d = await r.json();
        const txt = stripThinkingAndHyphens(String(d?.choices?.[0]?.message?.content || ""));
        if (txt) return `${txt}\n\n_Model AI: ${prov.label} ${prov.model}_`;
      }
    } catch {
      clearTimeout(timer);
    }
  }

  // Layer 1: OVHcloud Gratis (3 model non-thinking tercepat dulu + langsung short circuit saat 429 pertama)
  const headers = { "Content-Type": "application/json" };
  if (OVH_API_KEY) headers.Authorization = `Bearer ${OVH_API_KEY}`;

  if (Date.now() > ovhIpCooldownUntil || Boolean(OVH_API_KEY)) {
    const ready = OVH_FREE_MODELS.filter((m) => !isCooling(m));
    const candidates = [...ready, ...OVH_FREE_MODELS.filter((m) => isCooling(m))].slice(0, 3);
    for (const model of candidates) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 9000);
      try {
        const body = {
          model,
          temperature: 0.35,
          max_tokens: 900,
          messages: payloadMessages,
          ...(OVH_THINKING_MODELS.has(model) ? { chat_template_kwargs: { enable_thinking: false } } : {}),
        };
        const res = await fetch(`${OVH_BASE_URL}/chat/completions`, {
          method: "POST",
          headers,
          signal: controller.signal,
          body: JSON.stringify(body),
        });
        clearTimeout(timer);
        if (res.status === 429) {
          cooldownUntil.set(model, Date.now() + 35000);
          if (!OVH_API_KEY) {
            ovhIpCooldownUntil = Date.now() + 20000;
            break;
          }
          continue;
        }
        if (!res.ok) {
          cooldownUntil.set(model, Date.now() + 20000);
          continue;
        }
        const data = await res.json();
        const txt = stripThinkingAndHyphens(String(data?.choices?.[0]?.message?.content || ""));
        if (txt) return `${txt}\n\n_Model AI: ${model}_`;
      } catch {
        clearTimeout(timer);
        cooldownUntil.set(model, Date.now() + 20000);
      }
    }
  }

  // Layer 2: Pollinations.ai 3 jalur cadangan gratis tanpa API key
  const pollHeaders = { "Content-Type": "application/json", "User-Agent": "GauzaDS-WABot/2.0" };
  for (const model of ["openai", "openai-fast"]) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);
    try {
      const r = await fetch(POLLINATIONS_CHAT_URL, {
        method: "POST",
        headers: pollHeaders,
        signal: ctrl.signal,
        body: JSON.stringify({ model, temperature: 0.35, messages: payloadMessages }),
      });
      clearTimeout(timer);
      if (r.ok) {
        const d = await r.json();
        const txt = stripThinkingAndHyphens(String(d?.choices?.[0]?.message?.content || ""));
        if (txt && txt.length >= 3) {
          return `${txt}\n\n_Model AI: Pollinations ${model}_`;
        }
      }
    } catch {
      clearTimeout(timer);
    }
  }

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);
    const r = await fetch(POLLINATIONS_SIMPLE_URL, {
      method: "POST",
      headers: pollHeaders,
      signal: ctrl.signal,
      body: JSON.stringify({ messages: payloadMessages, model: "openai", seed: Math.floor(Math.random() * 100000) }),
    });
    clearTimeout(timer);
    if (r.ok) {
      const txt = stripThinkingAndHyphens(await r.text());
      if (txt && txt.length >= 3 && !txt.startsWith("<!doctype") && !txt.includes("FREE_LIMIT")) {
        return `${txt}\n\n_Model AI: Pollinations Direct_`;
      }
    }
  } catch {
    // lanjut ke hop lintas IP
  }

  // Layer 3: Hop lintas IP ke Vercel API (IP server berbeda = kuota gratis terpisah!) & Cloud Backend
  for (const ep of [`${SITE_URL}/api/ai/chat`, `${CLOUD_BACKEND_URL}/api/ai/chat`]) {
    if (!ep.startsWith("http")) continue;
    const hopped = await trySseChatEndpoint(ep, question, weekContext);
    if (hopped) {
      return `${hopped.text}\n\n_Model AI: ${hopped.model}_`;
    }
  }

  // Layer 4: Fallback ramah berdasar konteks minggu aktif (tidak pernah buntu!)
  const fallbackTopic = currentMeeting
    ? `Target belajar aktifmu: *${currentMeeting.title}* (${currentMeeting.tema}).\nTopik inti: ${currentMeeting.rincian.slice(0, 4).join(", ")}.\nBuka detail lengkapnya di ${SITE_URL}/kurikulum`
    : `Buka ruang belajar lengkap dan pencarian cepat Ctrl K di ${SITE_URL}`;
  return `${fallbackTopic}\n\nKirim ulang pertanyaanmu beberapa detik lagi ya agar jawaban penuh dari AI bisa masuk.`;
}
