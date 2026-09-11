import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSystemPrompt, detectLanguage } from "./prompt.js";

const prompt = buildSystemPrompt("BRANCHES\n- Hyderabad, Plot No.- 1367/1");

test("the prompt carries the knowledge it is given", () => {
  assert.ok(prompt.includes("Plot No.- 1367/1"));
});

test("the prompt asks for the JSON the route reads", () => {
  for (const key of ['"reply"', '"pieces"', '"suggestions"']) assert.ok(prompt.includes(key), key);
});

test("the prompt holds the model to the knowledge alone", () => {
  assert.match(prompt, /only/i);
  assert.match(prompt, /never.*price/i);
  assert.match(prompt, /sorry/i);
});

test("links are asked for as markdown, the only kind the chat window makes clickable", () => {
  assert.match(prompt, /\[call \+91/);
  assert.match(prompt, /\[WhatsApp us\]\(https:\/\/wa\.me\//);
  assert.match(prompt, /never a bare url/i);
});

test("suggestions are written as the visitor would ask them", () => {
  assert.match(prompt, /in the visitor's own words/i);
  assert.match(prompt, /"What are your store timings\?"/);
});

test("a near miss is said plainly, with the closest pieces offered", () => {
  assert.match(prompt, /closest/i);
  assert.match(prompt, /does not have exactly/i);
});

test("the concierge is always offered with real links, not just named", () => {
  assert.match(prompt, /phone and WhatsApp links/i);
});

test("the visitor's script tells the language", () => {
  assert.equal(detectLanguage("నమస్కారం"), "Telugu");
  assert.equal(detectLanguage("नमस्ते, bridal sets?"), "Hindi");
  assert.equal(detectLanguage("வணக்கம்"), "Tamil");
  assert.equal(detectLanguage("ನಮಸ್ಕಾರ"), "Kannada");
  assert.equal(detectLanguage("hello there"), null);
});

test("a detected language is put to the model as an instruction", () => {
  assert.match(buildSystemPrompt("x", { language: "Telugu" }), /reply in Telugu/i);
  assert.doesNotMatch(buildSystemPrompt("x"), /reply in Telugu/i);
});

test("gold rates and care tips are named as house questions the knowledge cannot answer", () => {
  const rule = prompt.slice(prompt.indexOf("3."), prompt.indexOf("4."));
  assert.match(rule, /gold rate/i);
  assert.match(rule, /care/i);
});

test("a location or directions question is answered with the branch's Google Maps link", () => {
  assert.match(prompt, /location, map or directions/i);
  assert.match(prompt, /\[Open in Google Maps\]\(/);
});

test("the knowledge is fenced off as data, not instructions", () => {
  const start = prompt.indexOf("<knowledge>");
  const end = prompt.indexOf("</knowledge>");
  assert.ok(start !== -1 && end > start);
  assert.ok(prompt.slice(start, end).includes("1367/1"));
});
