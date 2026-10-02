import { test } from "node:test";
import assert from "node:assert/strict";
import { parseModelReply } from "./reply.js";

const PIECES = [
  { code: "VDR-BRD-501", title: "Bridal Emerald Necklace", group: "jewellery", goldQuality: "22kt", metalType: "Gold", stones: "Emeralds", image: "/t/1.webp", url: "/jewellery?plate=VDR-BRD-501" },
  { code: "VDR-OCC-101", title: "Polki Choker", group: "jewellery", goldQuality: "22kt", metalType: "Gold", stones: "Polkies", image: "/t/2.webp", url: "/jewellery?plate=VDR-OCC-101" },
];
const CONTACT = { phone: "+91 98490 00000", whatsapp: "919849000000" };
const opts = { pieces: PIECES, contact: CONTACT };

test("a well-formed reply keeps its text, cards and suggestions", () => {
  const out = parseModelReply(
    JSON.stringify({ reply: "Our **Bridal Emerald Necklace** is set in 22kt gold.", pieces: ["VDR-BRD-501"], suggestions: ["Show more bridal pieces"] }),
    opts
  );
  assert.equal(out.reply, "Our **Bridal Emerald Necklace** is set in 22kt gold.");
  assert.equal(out.recommendations.length, 1);
  assert.equal(out.recommendations[0].url, "/jewellery?plate=VDR-BRD-501");
  assert.deepEqual(out.actionSuggestions, ["Show more bridal pieces"]);
});

test("a piece code the catalogue does not have never becomes a card", () => {
  const out = parseModelReply(JSON.stringify({ reply: "x", pieces: ["VDR-FAKE-999", "vdr-occ-101"] }), opts);
  assert.deepEqual(out.recommendations.map((p) => p.code), ["VDR-OCC-101"]);
});

test("at most three cards and three suggestions, no blanks or repeats", () => {
  const out = parseModelReply(
    JSON.stringify({ reply: "x", pieces: ["VDR-BRD-501", "VDR-BRD-501", "VDR-OCC-101"], suggestions: ["a", "", "b", 7, "c", "d"] }),
    opts
  );
  assert.equal(out.recommendations.length, 2);
  assert.deepEqual(out.actionSuggestions, ["a", "b", "c"]);
});

test("output that is not JSON is still shown as the reply, without cards", () => {
  const out = parseModelReply("Namaste! How may I help you today?", opts);
  assert.equal(out.reply, "Namaste! How may I help you today?");
  assert.deepEqual(out.recommendations, []);
});

test("JSON wrapped in a code fence is still read", () => {
  const out = parseModelReply('```json\n{"reply": "Hello", "pieces": []}\n```', opts);
  assert.equal(out.reply, "Hello");
});

test("an empty reply falls back to the concierge's contact details", () => {
  const out = parseModelReply(JSON.stringify({ reply: "   " }), opts);
  assert.match(out.reply, /98490 00000/);
});

test("a reply that states a price is replaced: prices are never given in chat", () => {
  for (const priced of ["It costs ₹4,25,000.", "Around Rs. 2.5 lakh", "INR 90000 only", "just 50,000 rupees"]) {
    const out = parseModelReply(JSON.stringify({ reply: priced, pieces: ["VDR-OCC-101"] }), opts);
    assert.ok(!/₹|Rs\.|INR|rupees|lakh/i.test(out.reply), `leaked: ${priced}`);
    assert.match(out.reply, /concierge/i);
  }
});

test("weights in grams are not mistaken for a price", () => {
  const out = parseModelReply(JSON.stringify({ reply: "Gross weight 78.4 g, net 71.2 g." }), opts);
  assert.equal(out.reply, "Gross weight 78.4 g, net 71.2 g.");
});

test("the concierge writes no long dashes: ranges read as 'to', asides as commas", () => {
  const out = parseModelReply(
    JSON.stringify({
      reply: "Open 10:30 AM \u2013 8:30 PM (Mon \u2013 Sun) \u2014 do visit us\u2014any day.",
      suggestions: ["Timings \u2014 Hyderabad?"],
    }),
    opts
  );
  assert.equal(out.reply, "Open 10:30 AM to 8:30 PM (Mon to Sun), do visit us, any day.");
  assert.deepEqual(out.actionSuggestions, ["Timings, Hyderabad?"]);
});
