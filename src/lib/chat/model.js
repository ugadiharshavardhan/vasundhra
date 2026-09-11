/* The open-source model behind the concierge.
   ══════════════════════════════════════════════════════════════════════
   Groq serves open-weight models (OpenAI's Apache-licensed gpt-oss) through
   an OpenAI-compatible API, so this is a plain fetch — no SDK. The same
   code talks to Ollama for local testing: point CHAT_API_URL at
   http://localhost:11434/v1 and CHAT_MODEL at a local model.

   Models are tried in order. The free tier's allowance is per model, so
   when the first is out of quota (429), erroring, slow or unable to produce
   valid JSON, the next one answers. A refused key (401/403) stops at once:
   the next model would be refused too. */

export class ChatUnavailableError extends Error {
  constructor(message) {
    super(message);
    this.name = "ChatUnavailableError";
  }
}

export function createChatModel({ apiKey, baseUrl, models, fetchImpl = fetch, timeoutMs = 20_000 }) {
  async function ask(model, messages) {
    const body = {
      model,
      messages,
      temperature: 0.3,
      max_completion_tokens: 900,
      response_format: { type: "json_object" },
    };
    // gpt-oss reasons before it answers; a concierge reply needs little.
    if (model.startsWith("openai/gpt-oss")) body.reasoning_effort = "low";

    const res = await fetchImpl(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
    const json = await res.json().catch(() => ({}));
    return { status: res.status, json };
  }

  return {
    async complete(messages) {
      if (!apiKey) throw new ChatUnavailableError("No API key is configured for the chat model.");

      let problem = "no model configured";
      for (const model of models) {
        let result;
        try {
          result = await ask(model, messages);
        } catch (err) {
          problem = `${model}: ${err.message}`;
          continue;
        }

        const content = result.json?.choices?.[0]?.message?.content;
        if (result.status === 200 && typeof content === "string") return { content, model };

        const detail = result.json?.error?.message || result.json?.error?.code || "";
        problem = `${model}: ${result.status} ${detail}`.trim();
        if (result.status === 401 || result.status === 403) break;
      }
      throw new ChatUnavailableError(`The chat model is unavailable (${problem}).`);
    },
  };
}
