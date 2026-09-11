import { NextResponse } from "next/server";
import { loadKnowledge } from "@/lib/chat/knowledge";
import { buildContext } from "@/lib/chat/context";
import { buildSystemPrompt, detectLanguage } from "@/lib/chat/prompt";
import { parseModelReply, unavailableReply } from "@/lib/chat/reply";
import { createChatModel } from "@/lib/chat/model";
import { createRateLimiter } from "@/lib/chat/rateLimit";

/* The concierge chat.
   ══════════════════════════════════════════════════════════════════════
   One question in, one grounded answer out: the house's own data is read
   (src/lib/chat/knowledge.js), the part that bears on the question is put
   in front of an open-source model on Groq with the house's rules
   (prompt.js), and what comes back is checked before it is shown
   (reply.js). The chat window reads { reply, recommendations,
   actionSuggestions }.

   Settings, in .env and in Vercel's environment variables:
     GROQ_API_KEY          required
     CHAT_MODEL            default openai/gpt-oss-120b
     CHAT_FALLBACK_MODEL   default openai/gpt-oss-20b
     CHAT_API_URL          default Groq; http://localhost:11434/v1 for Ollama */

const HISTORY = 8;
const MAX_CHARS = 800;

const limiter = createRateLimiter({ limit: 15, windowMs: 60_000 });

const model = createChatModel({
  apiKey: process.env.CHAT_API_KEY || process.env.GROQ_API_KEY,
  baseUrl: process.env.CHAT_API_URL || "https://api.groq.com/openai/v1",
  models: [
    process.env.CHAT_MODEL || "openai/gpt-oss-120b",
    process.env.CHAT_FALLBACK_MODEL || "openai/gpt-oss-20b",
  ],
});

/* The last few turns, as plain user/assistant text of bounded length. */
function cleanHistory(messages) {
  if (!Array.isArray(messages)) return [];
  return messages
    .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, MAX_CHARS) }))
    .filter((m) => m.content)
    .slice(-HISTORY);
}

function visitor(request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

const answer = (reply, extra = {}, status = 200) =>
  NextResponse.json({ reply, recommendations: [], actionSuggestions: [], ...extra }, { status });

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const messages = cleanHistory(body?.messages);
  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return NextResponse.json({ error: "No question provided" }, { status: 400 });
  }

  const knowledge = await loadKnowledge();

  if (!limiter.allow(visitor(request))) {
    return answer("You're sending messages a little quickly. Please give me a minute, then ask again.", {}, 429);
  }

  /* The last two questions choose the pieces, so "show me more like that"
     still knows what "that" was. */
  const query = messages
    .filter((m) => m.role === "user")
    .slice(-2)
    .map((m) => m.content)
    .join(" ");
  const { text } = buildContext(knowledge, query);
  const language = detectLanguage(messages[messages.length - 1].content);

  try {
    const { content, model: answeredBy } = await model.complete([
      { role: "system", content: buildSystemPrompt(text, { language }) },
      ...messages,
    ]);
    // Which model answered, so a fallback to the backup shows in the network tab.
    return NextResponse.json(parseModelReply(content, { pieces: knowledge.pieces, contact: knowledge.contact }), {
      headers: { "X-Chat-Model": answeredBy },
    });
  } catch (err) {
    console.error("[chat]", err.message);
    return answer(unavailableReply(knowledge.contact));
  }
}
