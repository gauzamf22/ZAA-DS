import { NextRequest } from "next/server";
import { searchLocalKnowledge } from "@/lib/knowledge";
import { buildOvhMessages, OVH_BASE_URL, OVH_FREE_MODELS, POLLINATIONS_CHAT_URL } from "@/lib/ovh-ai";

export const runtime = "nodejs";
export const maxDuration = 60;

// Memori cooldown 50 detik agar model yang terkena HTTP 429 langsung dilewati tanpa jeda
const modelCooldownUntil = new Map<string, number>();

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

/**
 * Hapus blok <think>...</think> atau <thought>...</thought> agar hanya hasil akhir yang tampil.
 */
function stripThinkingTags(text: string): string {
  return text
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<thought>[\s\S]*?<\/thought>/gi, "")
    .replace(/^[\s\S]*?<\/think>\s*/i, "")
    .replace(/^[\s\S]*?<\/thought>\s*/i, "")
    .trim();
}

/**
 * Filter streaming agar tag <think>...</think> atau <thought>...</thought> tidak pernah terkirim ke pengguna.
 */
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
          // Simpan 12 karakter terakhir agar tag penutup terpotong tetap terdeteksi
          if (this.pending.length > 12) {
            this.pending = this.pending.slice(-12);
          }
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
          // Tahan potensi awal tag '<' sampai 10 karakter di ujung buffer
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

async function tryPollinationsFallback(
  fullMessages: Array<{ role: string; content: string }>
): Promise<{ text: string; modelLabel: string } | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 22_000);
  try {
    const resp = await fetch(POLLINATIONS_CHAT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": "BelajarDS-Tutor/1.0" },
      signal: controller.signal,
      body: JSON.stringify({
        model: "openai",
        messages: fullMessages,
        temperature: 0.35,
      }),
    });
    clearTimeout(timer);
    if (!resp.ok) return null;
    const data = await resp.json();
    const msg = data?.choices?.[0]?.message;
    // Hanya ambil jawaban akhir (content), bukan reasoning/thinking
    const text = stripThinkingTags(String(msg?.content || ""));
    if (!text) return null;
    const realName = String(data?.model || "pollinations-openai").split("/").pop() || "pollinations-openai";
    return { text, modelLabel: `Pollinations: ${realName}` };
  } catch {
    clearTimeout(timer);
    return null;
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
  const ctxHint = body.active_context ? Object.values(body.active_context).filter(Boolean).join(" ").slice(0, 400) : "";
  const citations = searchLocalKnowledge(`${lastUser} ${ctxHint}`, body.top_k || 6);
  const fullMessages = buildOvhMessages(messages, mode, citations, body.active_context);

  const ordered = [...OVH_FREE_MODELS];
  if (body.model && body.model !== "auto") {
    const idx = ordered.indexOf(body.model);
    if (idx >= 0) ordered.splice(idx, 1);
    ordered.unshift(body.model);
  }
  const readyModels = ordered.filter((m) => !isCoolingDown(m));
  const coolingModels = ordered.filter((m) => isCoolingDown(m));
  const candidateModels = [...readyModels, ...coolingModels];

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (obj: unknown) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));
      };
      send({ type: "citations", citations });

      const apiKey = (process.env.OVH_AI_API_KEY || "").trim();
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

      // Tier 1: Rotasi otomatis 16 model gratis OVHcloud (hanya tampilkan hasil akhir, sembunyikan thinking)
      for (const modelId of candidateModels) {
        const abort = new AbortController();
        const timeout = setTimeout(() => abort.abort(), 22_000);
        try {
          const resp = await fetch(`${OVH_BASE_URL}/chat/completions`, {
            method: "POST",
            headers,
            signal: abort.signal,
            body: JSON.stringify({
              model: modelId,
              messages: fullMessages,
              temperature: 0.35,
              max_tokens: 3000,
              stream: true,
            }),
          });
          clearTimeout(timeout);

          if ([429, 500, 502, 503, 504].includes(resp.status)) {
            markCooldown(modelId, resp.status === 429 ? 50_000 : 20_000);
            continue;
          }
          if (!resp.ok || !resp.body) {
            markCooldown(modelId, 30_000);
            continue;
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
                // Abaikan delta.reasoning / delta.reasoning_content sepenuhnya
                const tok = delta?.content;
                if (tok) {
                  const cleanTok = thinkFilter.push(tok);
                  if (cleanTok) {
                    if (!emitted) {
                      send({ type: "meta", model: modelId });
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
              send({ type: "meta", model: modelId });
              emitted = true;
            }
            send({ type: "token", content: tail });
          }
          if (emitted) {
            send({ type: "done", model: modelId });
            controller.close();
            return;
          }
          // Model hanya mengeluarkan thinking tanpa jawaban akhir -> rotasi ke model berikutnya
          markCooldown(modelId, 20_000);
        } catch {
          clearTimeout(timeout);
          markCooldown(modelId, 20_000);
        }
      }

      // Tier 2: Rotasi otomatis ke Pollinations.ai gratis (terpisah penuh dari kuota OVHcloud)
      const poll = await tryPollinationsFallback(fullMessages);
      if (poll) {
        send({ type: "meta", model: poll.modelLabel });
        send({ type: "token", content: poll.text });
        send({ type: "done", model: poll.modelLabel });
        controller.close();
        return;
      }

      // Tier 3: Cadangan sintesis langsung dari Knowledge Base lokal
      if (citations.length > 0) {
        const localSummary = [
          "Server model cloud sedang padat sementara, berikut ringkasan langsung dari materi lokal repositori yang paling cocok dengan pertanyaanmu:",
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
      send({
        type: "token",
        content: "Seluruh server model gratis sedang sangat padat sesaat. Coba kirim ulang pertanyaanmu 10 detik lagi ya!",
      });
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
