/* What the concierge is told, for one question.
   ══════════════════════════════════════════════════════════════════════
   The house facts go with every question: branches, contact, founders,
   honours, news, services, and a one-line count of the catalogue. Of the
   catalogue itself only the pieces that match the question go — the free
   tier allows about 8,000 tokens a minute, and sending all thirty-five
   pieces with every "hello" would spend it on nothing.

   Everything here is plain data in, text out, so it is tested without a
   database or a model (context.test.mjs). No price is ever carried: the
   site does not publish them, so the concierge must not know them. */

import { directionsUrl } from "../../data/branches.js";

const GROUP_LABEL = { jewellery: "Jewellery", wedding: "Wedding" };

export function toPiece(p) {
  const group = p.group === "wedding" ? "wedding" : "jewellery";
  return {
    code: p.code,
    title: p.title,
    group,
    category: p.category,
    categoryLabel: p.categoryLabel || p.category,
    metalType: p.metalType || null,
    goldQuality: p.goldQuality || null,
    grossWeightG: p.grossWeightG ?? null,
    netWeightG: p.netWeightG ?? null,
    stones: p.stones || null,
    image: p.thumb || p.image || null,
    url: `/${group}?plate=${encodeURIComponent(p.code)}`,
  };
}

/* ── matching a question to pieces ─────────────────────────────────── */

const STOPWORDS = new Set(
  ("a an the and or for with without to of in on at by is are was be do does did have has had any some " +
    "me my i we our you your it its this that these those there here what which who whom how when where why " +
    "show tell give find want like need please can could would should may might about more other " +
    "jewellery jewelry piece pieces item items collection collections design designs set sets vasundhara " +
    "hi hello hey namaste namaskaram good morning afternoon evening thanks thank ok okay yes no")
    .split(" ")
);

const IRREGULAR = { polkies: "polki", polky: "polki", rubies: "ruby", jhumkis: "jhumka", jhumki: "jhumka", jewelry: "jewellery" };

function stem(word) {
  if (IRREGULAR[word]) return IRREGULAR[word];
  if (word.length > 4 && word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

/* What a visitor says, and the words the catalogue uses for it. */
const SYNONYMS = {
  necklace: ["necklace", "haram", "choker", "haar", "kantha", "mala", "chain", "pendant"],
  earring: ["earring", "jhumka", "stud", "chandbali"],
  bangle: ["bangle", "kada", "bracelet"],
  bracelet: ["bracelet", "kada", "bangle"],
  ring: ["ring", "solitaire"],
  bridal: ["bride", "bridal"],
  bride: ["bride", "bridal"],
  marriage: ["wedding"],
  kid: ["baby"],
  child: ["baby"],
  children: ["baby"],
  everyday: ["daily"],
  party: ["cocktail"],
  festive: ["occasion"],
  festival: ["occasion"],
};

const words = (text) =>
  String(text ?? "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map(stem);

const CODE = /\b[a-z]{3}-[a-z]{3}-\d{3}\b/gi;

export function selectPieces(pieces, query, limit = 6) {
  const text = String(query ?? "");
  const named = new Set((text.match(CODE) ?? []).map((c) => c.toUpperCase()));
  const terms = words(text.replace(CODE, " "))
    .filter((w) => w.length > 2 && !STOPWORDS.has(w))
    .map((w) => SYNONYMS[w] ?? [w]);

  return pieces
    .map((piece, order) => {
      const fields = [
        [words(piece.title), 3],
        [words(piece.stones), 2],
        [words(`${piece.category} ${piece.categoryLabel} ${piece.group}`), 2],
        [words(`${piece.metalType} ${piece.goldQuality}`), 1],
      ];
      let score = named.has(String(piece.code).toUpperCase()) ? 100 : 0;
      for (const alternatives of terms) {
        for (const [fieldWords, weight] of fields) {
          if (alternatives.some((a) => fieldWords.includes(a))) score += weight;
        }
      }
      return { piece, score, order };
    })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, limit)
    .map((m) => m.piece);
}

/* ── the text ──────────────────────────────────────────────────────── */

const clip = (text, max = 240) => {
  const s = String(text ?? "").replace(/\s+/g, " ").trim();
  return s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s;
};

function section(title, lines) {
  const body = lines.filter(Boolean);
  return body.length ? `${title}\n${body.map((l) => `- ${l}`).join("\n")}` : "";
}

function pieceLine(p) {
  const weight = [p.grossWeightG && `gross ${p.grossWeightG} g`, p.netWeightG && `net ${p.netWeightG} g`].filter(Boolean).join(", ");
  return [
    p.code,
    p.title,
    `${GROUP_LABEL[p.group]} › ${p.categoryLabel}`,
    [p.goldQuality, p.metalType].filter(Boolean).join(" "),
    weight,
    p.stones && `stones: ${p.stones}`,
    `link: ${p.url}`,
  ]
    .filter(Boolean)
    .join(" | ");
}

function catalogueSummary(pieces) {
  return ["jewellery", "wedding"]
    .map((group) => {
      const inGroup = pieces.filter((p) => p.group === group);
      if (!inGroup.length) return null;
      const counts = new Map();
      for (const p of inGroup) counts.set(p.categoryLabel, (counts.get(p.categoryLabel) ?? 0) + 1);
      const parts = [...counts].map(([label, n]) => `${label} ${n}`).join(", ");
      return `${GROUP_LABEL[group]} (${inGroup.length}): ${parts}; browse all at /${group}`;
    })
    .filter(Boolean);
}

export function buildContext(k, query) {
  const pieces = selectPieces(k.pieces ?? [], query);
  const contact = k.contact ?? {};
  const whatsapp = String(contact.whatsapp ?? "").replace(/\D/g, "");

  const text = [
    section("CONTACT THE CONCIERGE", [
      contact.phone && `Phone: ${contact.phone} (tel:${String(contact.phone).replace(/[^\d+]/g, "")})`,
      whatsapp && `WhatsApp: https://wa.me/${whatsapp}`,
      contact.email && `Email: ${contact.email}`,
      "Contact page: /contact",
    ]),
    section(
      "STORES (BRANCHES)",
      (k.branches ?? []).map((b) =>
        [
          `${b.city}: ${b.name}${b.kind ? ` (${b.kind})` : ""}`,
          `address: ${(Array.isArray(b.lines) ? b.lines.join(" ") : b.address ?? "").replace(/\s+/g, " ").trim()}`,
          b.hours && `hours: ${String(Array.isArray(b.hours) ? b.hours.join("; ") : b.hours).replace(/\n/g, "; ")}`,
          b.phone && `phone: ${b.phone}`,
          // The same link as the branch's DIRECTIONS on the site: its own
          // map link if the dashboard has one, else one built from the address.
          `Google Maps: ${b.map_link || directionsUrl(b)}`,
        ]
          .filter(Boolean)
          .join(" | ")
      )
    ),
    section(
      "FOUNDERS AND DIRECTORS",
      (k.founders ?? []).map((f) => `${f.name} (${[f.rank, f.role].filter(Boolean).join(", ")})${f.body ? `: ${clip(f.body, 200)}` : ""}`)
    ),
    section(
      "ACHIEVEMENTS AND AWARDS",
      (k.achievements ?? []).map((a) => `${a.highlight ? `${a.highlight}: ` : ""}${a.title}: ${clip(a.description, 200)}`)
    ),
    section(
      "NEWS (see /news)",
      (k.news ?? []).map(
        (n) =>
          `${n.date ? `${n.date}: ` : ""}${n.title}: ${clip(n.summary, 200)}${
            n.slug ? ` | link: /news/${encodeURIComponent(n.slug)}` : ""
          }`
      )
    ),
    section("SERVICES (see /experience)", [
      ...(k.offerings ?? []).map((o) => `${o.title}: ${clip(o.body, 200)}`),
      k.viewingTypes?.length && `Private viewing types: ${k.viewingTypes.join(", ")}`,
      k.timeSlots?.length && `Private viewing start times: ${k.timeSlots.join(", ")}`,
      "Book a private viewing at /private-viewing",
    ]),
    section("CRAFT AND METHOD (see /our-story)", [
      ...(k.particulars ?? []).map((p) => `${p.title}: ${clip(p.body, 200)}`),
      ...(k.traditions ?? []).map((t) => `${t.name}: ${clip(t.body, 160)}`),
    ]),
    section("CATALOGUE", [...catalogueSummary(k.pieces ?? []), "Prices are not published anywhere on the site."]),
    pieces.length
      ? section("PIECES MATCHING THIS QUESTION (code | title | book › category | metal | weight | stones | link)", pieces.map(pieceLine))
      : "PIECES MATCHING THIS QUESTION\n- none",
    section("PAGES YOU MAY LINK TO", [
      "/jewellery, /wedding, /private-viewing, /contact, /our-story, /news, /experience, and each piece's and news article's own link above",
    ]),
  ]
    .filter(Boolean)
    .join("\n\n");

  return { text, pieces };
}
