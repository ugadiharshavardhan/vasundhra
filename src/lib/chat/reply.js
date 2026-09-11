/* What the model said, made safe to show.
   ══════════════════════════════════════════════════════════════════════
   The model is asked for {"reply", "pieces", "suggestions"}. Nothing it
   returns is trusted as it stands:

     • a piece becomes a card only if its code is in the real catalogue,
       so an invented piece can never be shown or linked;
     • a reply that states a price is replaced — prices are not published
       on the site, the model is never given one, so any figure would be
       made up;
     • output that is not the JSON asked for is still shown as text, and an
       empty answer becomes the concierge's contact details;
     • long dashes are written out, as they are everywhere on the site. */

const MAX_CARDS = 3;
const MAX_SUGGESTIONS = 3;
const MAX_REPLY = 2000;

// ₹ 4,25,000 · Rs. 2.5 lakh · INR 90000 · 50,000 rupees. Grams are not money.
const PRICE = /₹\s*\d|\b(?:rs\.?|inr)\s*\d|\d[\d,.]*\s*(?:lakhs?|lacs?|crores?|rupees?)\b|\brupees?\b/i;

/* The site writes no long dashes, and neither does the concierge. A dash
   between two times, numbers or weekdays is a range and reads as "to"; any
   other is an aside and becomes a comma. */
const DAY = String.raw`(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*`;
const RANGE = new RegExp(
  String.raw`(\d(?:\s?[ap]\.?m\.?)?|\b${DAY})\s*[\u2013\u2014]\s*(?=\d|${DAY}\b)`,
  "gi"
);

export function withoutDashes(text) {
  return String(text).replace(RANGE, "$1 to ").replace(/\s*[\u2013\u2014]\s*/g, ", ");
}

export function contactLine(contact = {}) {
  const phone = contact.phone ? `call **${contact.phone}**` : "";
  const digits = String(contact.whatsapp ?? "").replace(/\D/g, "");
  const whatsapp = digits ? `[WhatsApp us](https://wa.me/${digits})` : "";
  return [phone, whatsapp].filter(Boolean).join(" or ") || "visit our [contact page](/contact)";
}

export function unavailableReply(contact) {
  return `I'm sorry, I can't answer that right now. Our concierge will be glad to help. Please ${contactLine(contact)}.`;
}

function priceReply(contact) {
  return `Our prices are shared personally rather than listed online. Our concierge will be glad to help. Please ${contactLine(contact)}, or [book a private viewing](/private-viewing).`;
}

/* The JSON object in the model's output, or null if there isn't one. */
function readJson(raw) {
  const text = String(raw ?? "").trim().replace(/^```(?:json)?\s*|\s*```$/g, "");
  for (const candidate of [text, text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)]) {
    try {
      const value = JSON.parse(candidate);
      if (value && typeof value === "object") return value;
    } catch {
      // not this one
    }
  }
  return null;
}

function toCard(piece) {
  return {
    code: piece.code,
    title: piece.title,
    image: piece.image,
    goldQuality: piece.goldQuality,
    metalType: piece.metalType,
    stones: piece.stones,
    url: piece.url,
  };
}

export function parseModelReply(raw, { pieces = [], contact = {} } = {}) {
  const data = readJson(raw);
  const looksLikeJson = String(raw ?? "").trim().startsWith("{");

  let reply = typeof data?.reply === "string" ? data.reply : data || looksLikeJson ? "" : String(raw ?? "");
  reply = withoutDashes(reply.trim()).slice(0, MAX_REPLY);
  if (!reply) reply = unavailableReply(contact);
  if (PRICE.test(reply)) reply = priceReply(contact);

  const byCode = new Map(pieces.map((p) => [String(p.code).toUpperCase(), p]));
  const codes = Array.isArray(data?.pieces) ? data.pieces : [];
  const recommendations = [...new Set(codes.map((c) => String(c).trim().toUpperCase()))]
    .map((code) => byCode.get(code))
    .filter(Boolean)
    .slice(0, MAX_CARDS)
    .map(toCard);

  const actionSuggestions = (Array.isArray(data?.suggestions) ? data.suggestions : [])
    .filter((s) => typeof s === "string")
    .map((s) => withoutDashes(s.trim()))
    .filter((s) => s && s.length <= 80)
    .slice(0, MAX_SUGGESTIONS);

  return { reply, recommendations, actionSuggestions };
}
