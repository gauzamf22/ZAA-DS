import { NextRequest } from "next/server";
import { searchLocalKnowledge } from "@/lib/knowledge";
import { buildOvhMessages, OVH_BASE_URL, OVH_FREE_MODELS } from "@/lib/ovh-ai";

export const runtime = "nodejs";
export const maxDuration = 60;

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

  const models = [...OVH_FREE_MODELS];
  if (body.model) {
    const idx = models.indexOf(body.model);
    if (idx >= 0) models.splice(idx, 1);
    models.unshift(body.model);
  }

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

      let lastErr = "";
      for (const modelId of models) {
        try {
          const resp = await fetch(`${OVH_BASE_URL}/chat/completions`, {
            method: "POST",
            headers,
            body: JSON.stringify({
              model: modelId,
              messages: fullMessages,
              temperature: 0.35,
              max_tokens: 2400,
              stream: true,
            }),
          });
          if ([429, 500, 502, 503, 504].includes(resp.status)) {
            lastErr = `Model ${modelId} HTTP ${resp.status}`;
            continue;
          }
          if (!resp.ok || !resp.body) {
            lastErr = `Model ${modelId} HTTP ${resp.status}`;
            continue;
          }

          let emitted = false;
          const reasoningBuf: string[] = [];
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
                  if (!emitted) {
                    send({ type: "meta", model: modelId });
                    emitted = true;
                  }
                  send({ type: "token", content: tok });
                } else if (delta?.reasoning || delta?.reasoning_content) {
                  reasoningBuf.push(delta.reasoning || delta.reasoning_content);
                }
              } catch {
                // abaikan chunk tidak lengkap
              }
            }
          }
          if (emitted) {
            send({ type: "done", model: modelId });
            controller.close();
            return;
          }
          if (reasoningBuf.length > 0) {
            send({ type: "meta", model: modelId });
            send({ type: "token", content: reasoningBuf.join("") });
            send({ type: "done", model: modelId });
            controller.close();
            return;
          }
          lastErr = `Model ${modelId} kosong`;
          continue;
        } catch (err) {
          lastErr = err instanceof Error ? err.message : String(err);
        }
      }

      send({
        type: "error",
        message: `Seluruh model OVHcloud AI sedang sibuk. Detail terakhir: ${lastErr}`,
      });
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
