import { NextRequest } from "next/server";
import {
  buildEffectiveRagQuery,
  searchLocalKnowledge,
  shouldBlendActiveContext,
  type KnowledgeHit,
  type QueryIntent,
} from "@/lib/knowledge";
import {
  buildOvhMessages,
  OVH_BASE_URL,
  OVH_FREE_MODELS,
  OVH_THINKING_MODELS,
  POLLINATIONS_CHAT_URL,
  POLLINATIONS_SIMPLE_URL,
} from "@/lib/ovh-ai";

export const runtime = "nodejs";
export const maxDuration = 60;

const modelCooldownUntil = new Map<string, number>();
let ovhIpCooldownUntil = 0;
let ovhFastRrIdx = 0;
let cloudHopRrIdx = 0;

interface FreeKeyProvider {
  envKey: string;
  url: string;
  models: string[];
  label: string;
  extraHeaders?: Record<string, string>;
}

const FREE_KEY_PROVIDERS: FreeKeyProvider[] = [
  {
    envKey: "GROQ_API_KEY",
    url: "https://api.groq.com/openai/v1/chat/completions",
    models: ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"],
    label: "Groq",
  },
  {
    envKey: "CEREBRAS_API_KEY",
    url: "https://api.cerebras.ai/v1/chat/completions",
    models: ["llama-3.3-70b", "llama3.1-8b"],
    label: "Cerebras",
  },
  {
    envKey: "GEMINI_API_KEY",
    url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    models: ["gemini-2.5-flash", "gemini-2.0-flash"],
    label: "Gemini",
  },
  {
    envKey: "SAMBANOVA_API_KEY",
    url: "https://api.sambanova.ai/v1/chat/completions",
    models: ["Meta-Llama-3.3-70B-Instruct"],
    label: "SambaNova",
  },
  {
    envKey: "OPENROUTER_API_KEY",
    url: "https://openrouter.ai/api/v1/chat/completions",
    models: ["meta-llama/llama-3.3-70b-instruct:free", "google/gemma-3-27b-it:free"],
    label: "OpenRouter",
    extraHeaders: { "HTTP-Referer": "https://zaa-ds.vercel.app", "X-Title": "ZAA'DS" },
  },
  {
    envKey: "MISTRAL_API_KEY",
    url: "https://api.mistral.ai/v1/chat/completions",
    models: ["mistral-small-latest"],
    label: "Mistral",
  },
];

function isCoolingDown(modelId: string): boolean {
  const until = modelCooldownUntil.get(modelId);
  if (!until) return false;
  if (Date.now() > until) {
    modelCooldownUntil.delete(modelId);
    return false;
  }
  return true;
}

function markCooldown(modelId: string, ms = 45_000): void {
  modelCooldownUntil.set(modelId, Date.now() + ms);
}

function stripThinkingText(text: string): string {
  return text
    .replace(/<(?:think|thought)>[\s\S]*?<\/(?:think|thought)>/gi, "")
    .replace(/^[\s\S]*?<\/(?:think|thought)>\s*/i, "")
    .trim();
}

class ThinkStreamFilter {
  private insideThink = false;
  private pending = "";

  push(chunk: string): string {
    this.pending += chunk;
    let out = "";
    while (this.pending.length > 0) {
      if (this.insideThink) {
        const closeMatch = this.pending.match(/<\/(think|thought)>/i);
        if (!closeMatch || closeMatch.index === undefined) {
          if (this.pending.length > 12) this.pending = this.pending.slice(-12);
          break;
        }
        this.pending = this.pending.slice(closeMatch.index + closeMatch[0].length);
        this.insideThink = false;
        this.pending = this.pending.replace(/^\s+/, "");
      } else {
        const openMatch = this.pending.match(/<(think|thought)>/i);
        if (openMatch && openMatch.index !== undefined) {
          out += this.pending.slice(0, openMatch.index);
          this.pending = this.pending.slice(openMatch.index + openMatch[0].length);
          this.insideThink = true;
        } else {
          const lastLt = this.pending.lastIndexOf("<");
          if (lastLt >= 0 && this.pending.length - lastLt <= 10) {
            out += this.pending.slice(0, lastLt);
            this.pending = this.pending.slice(lastLt);
          } else {
            out += this.pending;
            this.pending = "";
          }
          break;
        }
      }
    }
    return out;
  }

  flush(): string {
    if (this.insideThink) {
      this.pending = "";
      return "";
    }
    const rem = this.pending;
    this.pending = "";
    return rem;
  }
}

async function streamOpenAiEndpoint(
  url: string,
  headers: Record<string, string>,
  modelId: string,
  modelLabel: string,
  fullMessages: Array<{ role: string; content: string }>,
  send: (obj: unknown) => void,
  timeoutMs: number,
  extraBody?: Record<string, unknown>
): Promise<"ok" | "rate_limited" | "failed"> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), timeoutMs);
  try {
    const resp = await fetch(url, {
      method: "POST",
      headers,
      signal: abort.signal,
      body: JSON.stringify({
        model: modelId,
        messages: fullMessages,
        temperature: 0.35,
        max_tokens: 1500,
        stream: true,
        ...(extraBody || {}),
      }),
    });
    clearTimeout(timer);
    if (resp.status === 429 || resp.status === 402) return "rate_limited";
    if (!resp.ok || !resp.body) return "failed";

    const contentType = resp.headers.get("content-type") || "";
    // Tangani bila penyedia langsung mengembalikan JSON non-SSE
    if (contentType.includes("application/json")) {
      const json = await resp.json();
      const rawContent = json?.choices?.[0]?.message?.content;
      const clean = typeof rawContent === "string" ? stripThinkingText(rawContent) : "";
      if (clean) {
        send({ type: "meta", model: modelLabel });
        send({ type: "token", content: clean });
        send({ type: "done", model: modelLabel });
        return "ok";
      }
      return "failed";
    }

    let emitted = false;
    const thinkFilter = new ThinkStreamFilter();
    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;
        const raw = trimmed.slice(5).trim();
        if (raw === "[DONE]") break;
        try {
          const parsed = JSON.parse(raw);
          const delta = parsed?.choices?.[0]?.delta;
          const tok = delta?.content;
          if (tok) {
            const cleanTok = thinkFilter.push(tok);
            if (cleanTok) {
              if (!emitted) {
                send({ type: "meta", model: modelLabel });
                emitted = true;
              }
              send({ type: "token", content: cleanTok });
            }
          }
        } catch {
          // abaikan chunk tidak lengkap
        }
      }
    }

    const tail = thinkFilter.flush();
    if (tail.trim()) {
      if (!emitted) {
        send({ type: "meta", model: modelLabel });
        emitted = true;
      }
      send({ type: "token", content: tail });
    }
    if (emitted) {
      send({ type: "done", model: modelLabel });
      return "ok";
    }
    return "failed";
  } catch {
    clearTimeout(timer);
    return "failed";
  }
}

async function fetchOpenAiOnce(
  url: string,
  headers: Record<string, string>,
  modelId: string,
  modelLabel: string,
  fullMessages: Array<{ role: string; content: string }>,
  send: (obj: unknown) => void,
  timeoutMs: number
): Promise<boolean> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), timeoutMs);
  try {
    const resp = await fetch(url, {
      method: "POST",
      headers,
      signal: abort.signal,
      body: JSON.stringify({
        model: modelId,
        messages: fullMessages,
        temperature: 0.35,
        max_tokens: 1400,
        stream: false,
      }),
    });
    clearTimeout(timer);
    if (!resp.ok) return false;
    const text = await resp.text();
    let answer = "";
    try {
      const json = JSON.parse(text);
      answer = json?.choices?.[0]?.message?.content || "";
    } catch {
      answer = text;
    }
    const clean = stripThinkingText(answer);
    if (!clean || clean.length < 3 || clean.startsWith("<!doctype")) return false;
    send({ type: "meta", model: modelLabel });
    send({ type: "token", content: clean });
    send({ type: "done", model: modelLabel });
    return true;
  } catch {
    clearTimeout(timer);
    return false;
  }
}

async function fetchPollinationsSimple(
  fullMessages: Array<{ role: string; content: string }>,
  send: (obj: unknown) => void
): Promise<boolean> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 14_000);
  try {
    const resp = await fetch(POLLINATIONS_SIMPLE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": "GauzaDS-Tutor/2.0" },
      signal: abort.signal,
      body: JSON.stringify({
        messages: fullMessages,
        model: "openai",
        seed: Math.floor(Math.random() * 100000),
      }),
    });
    clearTimeout(timer);
    if (!resp.ok) return false;
    const raw = await resp.text();
    const clean = stripThinkingText(raw);
    if (!clean || clean.length < 3 || clean.startsWith("<!doctype") || clean.includes("FREE_LIMIT")) return false;
    send({ type: "meta", model: "Pollinations: Direct AI" });
    send({ type: "token", content: clean });
    send({ type: "done", model: "Pollinations: Direct AI" });
    return true;
  } catch {
    clearTimeout(timer);
    return false;
  }
}

async function tryCloudBackendHop(
  cloudUrl: string,
  payload: Record<string, unknown>,
  send: (obj: unknown) => void
): Promise<boolean> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 16_000);
  try {
    const resp = await fetch(`${cloudUrl.replace(/\/+$/, "")}/api/ai/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-No-Hop": "1" },
      signal: abort.signal,
      body: JSON.stringify(payload),
    });
    clearTimeout(timer);
    if (!resp.ok || !resp.body) return false;

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buf = "";
    let emitted = false;
    let modelName = "Cloud AI";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const lines = buf.split("\n");
      buf = lines.pop() || "";
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        try {
          const ev = JSON.parse(line.slice(5).trim());
          if (ev.type === "meta" && ev.model) modelName = String(ev.model);
          if (ev.type === "token" && ev.content) {
            if (String(ev.content).includes("sedang sangat padat")) return false;
            if (!emitted) {
              send({ type: "meta", model: modelName });
              emitted = true;
            }
            send({ type: "token", content: ev.content });
          }
        } catch {
          // abaikan
        }
      }
    }
    if (emitted) {
      send({ type: "done", model: modelName });
      return true;
    }
    return false;
  } catch {
    clearTimeout(timer);
    return false;
  }
}

function buildLocalRagFallback(question: string, citations: KnowledgeHit[], intent: QueryIntent): string {
  if (intent === "chitchat") {
    return "Siap! Kalau ada yang ingin ditanyakan seputar Python, SQL, Machine Learning, Deep Learning, atau error kode, langsung ketik saja pertanyaannya di sini ya.";
  }
  const strong = citations.filter((c) => c.score >= 5.5);
  if (strong.length === 0) {
    return (
      `Server model AI sedang padat sesaat untuk memproses pertanyaan "${question.slice(0, 120)}". ` +
      `Silakan kirim ulang pesan dalam 3 sampai 5 detik agar jawaban lengkap dari AI langsung masuk.`
    );
  }
  const lines = [`Server LLM utama sedang sibuk sesaat. Berikut rujukan paling cocok dari materi ZAA'DS:\n`];
  strong.slice(0, 2).forEach((c, idx) => {
    const cleanExcerpt = c.excerpt.replace(/\s+/g, " ").trim().slice(0, 320);
    lines.push(`${idx + 1}. **${c.title}**\n   ${cleanExcerpt}${c.excerpt.length > 320 ? "..." : ""}`);
  });
  lines.push(`\nKirim ulang pertanyaanmu beberapa detik lagi untuk penjelasan interaktif atau contoh kode lengkap.`);
  return lines.join("\n\n");
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as {
    messages: Array<{ role: string; content: string }>;
    mode?: string;
    model?: string;
    active_context?: Record<string, unknown>;
    top_k?: number;
  };
  const noHop = req.headers.get("x-no-hop") === "1";

  const rawMessages = Array.isArray(body.messages) ? body.messages : [];
  if (rawMessages.length === 0 || rawMessages.length > 24) {
    return new Response(JSON.stringify({ error: "Jumlah pesan tidak valid (1 sampai 24 pesan)." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
  const messages = rawMessages.map((m) => ({
    role: m.role === "assistant" ? "assistant" : "user",
    content: String(m.content || "").slice(0, 6000),
  }));
  const mode = body.mode || "guide";
  const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content || "";
  const { query: ragQuery, intent } = buildEffectiveRagQuery(messages, mode, body.active_context);
  const includeActiveCtx = shouldBlendActiveContext(lastUser, mode);
  const citations =
    intent === "chitchat" ? [] : searchLocalKnowledge(ragQuery, Math.min(body.top_k || 3, 4), true, intent);
  const fullMessages = buildOvhMessages(messages, mode, citations, body.active_context, intent, includeActiveCtx);

  // Rotasi Round Robin pada 3 model non-reasoning tercepat agar beban banyak pengguna terbagi merata
  const fastTop3 = OVH_FREE_MODELS.slice(0, 3);
  const shift = ovhFastRrIdx % fastTop3.length;
  ovhFastRrIdx = (ovhFastRrIdx + 1) % 100000;
  const ordered = [...fastTop3.slice(shift), ...fastTop3.slice(0, shift), ...OVH_FREE_MODELS.slice(3)];
  if (body.model && body.model !== "auto") {
    const idx = ordered.indexOf(body.model);
    if (idx >= 0) ordered.splice(idx, 1);
    ordered.unshift(body.model);
  }
  const readyModels = ordered.filter((m) => !isCoolingDown(m));
  const candidateModels = [...readyModels, ...ordered.filter((m) => isCoolingDown(m))];

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (obj: unknown) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));
      };
      send({ type: "citations", citations });

      // Layer 0: Penyedia Free Tier Super Cepat bila API Key gratis dipasang di env Vercel
      for (const prov of FREE_KEY_PROVIDERS) {
        const key = (process.env[prov.envKey] || "").trim();
        if (!key) continue;
        for (const mId of prov.models) {
          const status = await streamOpenAiEndpoint(
            prov.url,
            {
              "Content-Type": "application/json",
              Authorization: `Bearer ${key}`,
              ...(prov.extraHeaders || {}),
            },
            mId,
            `${prov.label}: ${mId}`,
            fullMessages,
            send,
            10_000
          );
          if (status === "ok") {
            controller.close();
            return;
          }
          if (status === "rate_limited") break;
        }
      }

      // Layer 1: OVHcloud Gratis (17 model live; 3 model non-thinking tercepat duluan; langsung short-circuit saat 429)
      const ovhKey = (process.env.OVH_AI_API_KEY || "").trim();
      const ovhHeaders: Record<string, string> = { "Content-Type": "application/json" };
      if (ovhKey) ovhHeaders.Authorization = `Bearer ${ovhKey}`;

      if (Date.now() > ovhIpCooldownUntil || Boolean(ovhKey)) {
        for (const modelId of candidateModels.slice(0, 4)) {
          const extraBody = OVH_THINKING_MODELS.has(modelId)
            ? { chat_template_kwargs: { enable_thinking: false } }
            : undefined;
          const status = await streamOpenAiEndpoint(
            `${OVH_BASE_URL}/chat/completions`,
            ovhHeaders,
            modelId,
            modelId,
            fullMessages,
            send,
            8_500,
            extraBody
          );
          if (status === "ok") {
            controller.close();
            return;
          }
          if (status === "rate_limited") {
            markCooldown(modelId, 35_000);
            if (!ovhKey) {
              // Batas anonim OVH bersifat per IP: langsung pindah ke Layer 2 tanpa buang detik
              ovhIpCooldownUntil = Date.now() + 20_000;
              break;
            }
          } else {
            markCooldown(modelId, 20_000);
          }
        }
      }

      // Layer 2: Pollinations.ai 4 jalur cadangan gratis tanpa API key
      const pollHeaders = { "Content-Type": "application/json", "User-Agent": "GauzaDS-Tutor/2.0" };
      const pollStream = await streamOpenAiEndpoint(
        POLLINATIONS_CHAT_URL,
        pollHeaders,
        "openai",
        "Pollinations: Fast AI",
        fullMessages,
        send,
        14_000
      );
      if (pollStream === "ok") {
        controller.close();
        return;
      }

      if (await fetchOpenAiOnce(POLLINATIONS_CHAT_URL, pollHeaders, "openai-fast", "Pollinations: OpenAI Fast", fullMessages, send, 11_000)) {
        controller.close();
        return;
      }

      if (await fetchOpenAiOnce(POLLINATIONS_CHAT_URL, pollHeaders, "openai", "Pollinations: OpenAI", fullMessages, send, 11_000)) {
        controller.close();
        return;
      }

      if (await fetchPollinationsSimple(fullMessages, send)) {
        controller.close();
        return;
      }

      // Layer 3: Lompat Round Robin ke replika Cloud Backend (IP server terpisah = kuota gratis baru!)
      const cloudUrls = [
        ...(process.env.NEXT_PUBLIC_CLOUD_BACKEND_URLS || "").split(/[\s,;]+/),
        process.env.NEXT_PUBLIC_CLOUD_BACKEND_URL || "",
      ]
        .map((u) => u.trim().replace(/\/+$/, ""))
        .filter((u, idx, arr) => /^https?:\/\//i.test(u) && arr.indexOf(u) === idx);
      if (!noHop && cloudUrls.length > 0) {
        const hopStart = cloudHopRrIdx % cloudUrls.length;
        cloudHopRrIdx = (cloudHopRrIdx + 1) % 100000;
        const rotatedHops = [...cloudUrls.slice(hopStart), ...cloudUrls.slice(0, hopStart)];
        for (const hopUrl of rotatedHops) {
          const hopped = await tryCloudBackendHop(
            hopUrl,
            { messages, mode, model: body.model || "auto", active_context: body.active_context || {}, top_k: 3 },
            send
          );
          if (hopped) {
            controller.close();
            return;
          }
        }
      }

      // Layer 4: Fallback ramah & terukur (bebas dump materi acak)
      send({ type: "meta", model: "Knowledge Base Lokal" });
      send({ type: "token", content: buildLocalRagFallback(lastUser, citations, intent) });
      send({ type: "done", model: "Knowledge Base Lokal" });
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
