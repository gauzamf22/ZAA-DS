import { NextRequest } from "next/server";
import { searchLocalKnowledge } from "@/lib/knowledge";
import { buildOvhMessages, OVH_BASE_URL, OVH_FREE_MODELS, POLLINATIONS_CHAT_URL } from "@/lib/ovh-ai";

export const runtime = "nodejs";
export const maxDuration = 60;

const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
const modelCooldownUntil = new Map<string, number>();
let ovhIpCooldownUntil = 0;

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
  timeoutMs: number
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
        max_tokens: 1600,
        stream: true,
      }),
    });
    clearTimeout(timer);
    if (resp.status === 429) return "rate_limited";
    if (!resp.ok || !resp.body) return "failed";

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

export async function POST(req: NextRequest) {
  const body = (await req.json()) as {
    messages: Array<{ role: string; content: string }>;
    mode?: string;
    model?: string;
    active_context?: Record<string, unknown>;
    top_k?: number;
  };

  const messages = body.messages || [];
  const mode = body.mode || "guide";
  const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content || "";
  const ctxHint = body.active_context ? Object.values(body.active_context).filter(Boolean).join(" ").slice(0, 320) : "";
  const citations = searchLocalKnowledge(`${lastUser} ${ctxHint}`, Math.min(body.top_k || 3, 4));
  const fullMessages = buildOvhMessages(messages, mode, citations, body.active_context);

  const ordered = [...OVH_FREE_MODELS];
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

      // Tier 0 (Super Kilat 0,25 detik): Groq gratis bila GROQ_API_KEY diset di Vercel/env
      const groqKey = (process.env.GROQ_API_KEY || "").trim();
      if (groqKey) {
        const groqStatus = await streamOpenAiEndpoint(
          GROQ_CHAT_URL,
          { "Content-Type": "application/json", Authorization: `Bearer ${groqKey}` },
          "llama-3.3-70b-versatile",
          "Groq: llama-3.3-70b-versatile",
          fullMessages,
          send,
          10_000
        );
        if (groqStatus === "ok") {
          controller.close();
          return;
        }
      }

      // Tier 1: OVHcloud gratis (langsung lompat jika IP sedang 429 beruntun 2x agar tidak membuang waktu!)
      const ovhKey = (process.env.OVH_AI_API_KEY || "").trim();
      const ovhHeaders: Record<string, string> = { "Content-Type": "application/json" };
      if (ovhKey) ovhHeaders.Authorization = `Bearer ${ovhKey}`;

      if (Date.now() > ovhIpCooldownUntil || Boolean(ovhKey)) {
        let consecutive429 = 0;
        for (const modelId of candidateModels.slice(0, 6)) {
          const status = await streamOpenAiEndpoint(
            `${OVH_BASE_URL}/chat/completions`,
            ovhHeaders,
            modelId,
            modelId,
            fullMessages,
            send,
            9_000
          );
          if (status === "ok") {
            controller.close();
            return;
          }
          if (status === "rate_limited") {
            markCooldown(modelId, 45_000);
            consecutive429 += 1;
            // Short circuit segera setelah 2x HTTP 429 agar langsung loncat ke streaming Pollinations
            if (consecutive429 >= 2 && !ovhKey) {
              ovhIpCooldownUntil = Date.now() + 25_000;
              break;
            }
          } else {
            markCooldown(modelId, 20_000);
          }
        }
      }

      // Tier 2: Pollinations.ai streaming penuh (gratis tanpa API key, kuota terpisah dari OVHcloud)
      const pollStatus = await streamOpenAiEndpoint(
        POLLINATIONS_CHAT_URL,
        { "Content-Type": "application/json", "User-Agent": "BelajarDS-Tutor/1.0" },
        "openai",
        "Pollinations: Fast AI",
        fullMessages,
        send,
        28_000
      );
      if (pollStatus === "ok") {
        controller.close();
        return;
      }

      // Tier 3: Sintesis instan dari Knowledge Base lokal
      if (citations.length > 0) {
        const localSummary = [
          "Server AI cloud sedang sangat padat sesaat, berikut ringkasan langsung dari materi lokal:",
          "",
          ...citations.slice(0, 3).map((c, i) => `**${i + 1}. ${c.title}**\n${c.excerpt}`),
        ].join("\n\n");
        send({ type: "meta", model: "Knowledge Base Lokal" });
        send({ type: "token", content: localSummary });
        send({ type: "done", model: "Knowledge Base Lokal" });
        controller.close();
        return;
      }

      send({ type: "meta", model: "Mode Hemat" });
      send({ type: "token", content: "Server AI sedang padat sesaat. Coba kirim ulang 5 detik lagi ya!" });
      send({ type: "done", model: "Mode Hemat" });
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
    },
  });
}
