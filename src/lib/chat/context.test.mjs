import { test } from "node:test";
import assert from "node:assert/strict";
import { toPiece, selectPieces, buildContext } from "./context.js";

const plate = (over = {}) => ({
  id: "01",
  code: "VDR-OCC-101",
  category: "occasion",
  categoryLabel: "Occasion",
  group: "jewellery",
  title: "Syndicate Polki Choker",
  metalType: "Gold",
  goldQuality: "22kt",
  grossWeightG: 78.4,
  netWeightG: 71.2,
  stones: "Polkies and Pearls",
  thumb: "/photos/web/thumb/VD_1.webp",
  price_inr: 425000,
  formattedPrice: "₹4,25,000",
  ...over,
});

const PIECES = [
  toPiece(plate()),
  toPiece(plate({ code: "VDR-OCC-102", title: "Temple Gold Haram", stones: "Rubies" })),
  toPiece(plate({ code: "VDR-DLY-201", category: "daily", categoryLabel: "Daily", title: "Diamond Kada", stones: "Diamonds" })),
  toPiece(plate({ code: "VDR-BRD-501", group: "wedding", category: "bride", categoryLabel: "Bride", title: "Bridal Emerald Necklace", stones: "Zambian Emeralds and Polkies" })),
  toPiece(plate({ code: "VDR-GRM-601", group: "wedding", category: "groom", categoryLabel: "Groom", title: "Emerald Bead Kantha", stones: "Emeralds" })),
];

const KNOWLEDGE = {
  pieces: PIECES,
  founders: [{ name: "Mr. Anil Kumar Kasaraneni", rank: "Executive Director", role: "Co-Director", body: "Guides the house." }],
  branches: [{ city: "Hyderabad", name: "Hyderabad Flagship Palace Salon", kind: "Flagship Store", lines: ["Plot No.- 1367/1,", "Rd Number 67, Jubilee Hills"], hours: "10:30 AM to 8:30 PM (Mon to Sun)", phone: "+91 98490 00000", map_link: "https://maps.example/hyd" }],
  news: [
    { slug: "archival-heritage-showcase", title: "Archival Heritage Showcase", date: "2026-08-01", summary: "A private curation." },
    { title: "Untitled note without a page", date: "2026-07-01", summary: "No slug yet." },
  ],
  achievements: [{ title: "India's Coolest Store Award", highlight: "2022", description: "Backed by HRD Antwerp." }],
  contact: { phone: "+91 98490 00000", whatsapp: "919849000000", email: "concierge@example.com" },
  offerings: [{ title: "Commission a piece", body: "Bring a stone." }],
  particulars: [{ title: "The stone is never trapped", body: "A setting is cut so the stone can come out." }],
  traditions: [{ name: "Polki", body: "Uncut stones in gold foil." }],
  viewingTypes: ["Bridal & Wedding Jewellery"],
  timeSlots: ["11:00 AM", "11:30 AM"],
};

test("a piece carries no price, even when the row has one", () => {
  const piece = toPiece(plate());
  const text = JSON.stringify(piece);
  assert.ok(!("price_inr" in piece) && !("formattedPrice" in piece));
  assert.ok(!text.includes("425000") && !text.includes("4,25,000"));
});

test("a piece links to its own plate in the right book", () => {
  assert.equal(PIECES[0].url, "/jewellery?plate=VDR-OCC-101");
  assert.equal(PIECES[3].url, "/jewellery?plate=VDR-BRD-501");
});

test("pieces matching the question come first, capped at the limit", () => {
  const found = selectPieces(PIECES, "do you have emerald pieces?", 1);
  assert.equal(found.length, 1);
  assert.match(found[0].stones, /Emerald/);
});

test("a piece named by its code is picked, whatever the case", () => {
  const found = selectPieces(PIECES, "tell me about vdr-dly-201");
  assert.equal(found[0].code, "VDR-DLY-201");
});

test("a necklace question finds harams and chokers", () => {
  const codes = selectPieces(PIECES, "show me a necklace").map((p) => p.code);
  assert.ok(codes.includes("VDR-OCC-102"), "haram");
  assert.ok(codes.includes("VDR-OCC-101"), "choker");
});

test("a kantha counts as a necklace", () => {
  const codes = selectPieces(PIECES, "necklace for a groom").map((p) => p.code);
  assert.equal(codes[0], "VDR-GRM-601");
});

test("a bridal question finds the wedding book's bride pieces", () => {
  const codes = selectPieces(PIECES, "bridal jewellery").map((p) => p.code);
  assert.deepEqual(codes, ["VDR-BRD-501"]);
});

test("a greeting picks no pieces", () => {
  assert.deepEqual(selectPieces(PIECES, "hello, good morning!"), []);
});

test("the context carries the house facts and the matched pieces", () => {
  const { text, pieces } = buildContext(KNOWLEDGE, "emerald necklace for a bride");
  assert.ok(pieces.some((p) => p.code === "VDR-BRD-501"));
  for (const fact of ["1367/1", "Jubilee Hills", "+91 98490 00000", "919849000000", "Anil Kumar Kasaraneni", "India's Coolest Store Award", "VDR-BRD-501", "/jewellery?plate=VDR-BRD-501"]) {
    assert.ok(text.includes(fact), `missing: ${fact}`);
  }
});

test("every branch carries a Google Maps link: its own, or one built from the address as the site's Directions link does", () => {
  const withTwo = {
    ...KNOWLEDGE,
    branches: [
      ...KNOWLEDGE.branches,
      { city: "Vijayawada", name: "Vijayawada Grand Salon", lines: ["39-1-36, MG Road,", "Labbipet, Vijayawada"], hours: "11am - 7pm" },
    ],
  };
  const { text } = buildContext(withTwo, "where is your store?");
  assert.ok(text.includes("Google Maps: https://maps.example/hyd"), "a saved map link is used as it is");
  const built = text.match(/Vijayawada Grand Salon.*Google Maps: (\S+)/)?.[1];
  assert.ok(built, "the Vijayawada branch has a map link");
  assert.match(built, /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=/);
  assert.match(decodeURIComponent(built.replace(/\+/g, " ")), /39-1-36, MG Road, Labbipet, Vijayawada/);
});

test("each news item links to its own article page, when it has one", () => {
  const { text } = buildContext(KNOWLEDGE, "any news?");
  assert.ok(text.includes("Archival Heritage Showcase: A private curation. | link: /news/archival-heritage-showcase"));
  assert.ok(text.includes("Untitled note without a page: No slug yet."));
  assert.ok(!text.includes("/news/undefined"));
});

test("the context summarises the whole catalogue by category", () => {
  const { text } = buildContext(KNOWLEDGE, "hi");
  assert.match(text, /Jewellery \(5\)/);
  assert.match(text, /Occasion 2/);
  assert.match(text, /Bride 1/);
});

test("a greeting's context lists no pieces", () => {
  const { text, pieces } = buildContext(KNOWLEDGE, "namaste");
  assert.equal(pieces.length, 0);
  assert.ok(!text.includes("VDR-OCC-101"));
});

test("the context never carries a price or anything outside its sections", () => {
  const leaky = { ...KNOWLEDGE, enquiries: [{ name: "Secret Customer", phone: "+91 90000 11111" }] };
  const { text } = buildContext(leaky, "polki choker");
  assert.ok(!text.includes("Secret Customer") && !text.includes("90000 11111"));
  assert.ok(!/₹|425000|4,25,000/.test(text));
});
