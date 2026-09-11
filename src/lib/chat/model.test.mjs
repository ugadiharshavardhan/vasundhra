import { test } from "node:test";
import assert from "node:assert/strict";
import { createChatModel, ChatUnavailableError } from "./model.js";

/* A stand-in for Groq's HTTP API: answers each call from a script and
   records what was sent, so the tests assert on the real requests. */
function fakeGroq(script) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url, headers: init.headers, body });
    const step = script[calls.length - 1];
    if (step instanceof Error) throw step;
    return new Response(JSON.stringify(step.json), { status: step.status ?? 200 });
  };
  return { calls, fetchImpl };
}
const ok = (content) => ({ json: { choices: [{ message: { content } }] } });
const MESSAGES = [{ role: "system", content: "rules" }, { role: "user", content: "hi" }];
const base = { apiKey: "gsk_test", baseUrl: "https://api.example/v1", models: ["openai/gpt-oss-120b", "openai/gpt-oss-20b"] };

test("asks the first model and returns its answer", async () => {
  const groq = fakeGroq([ok('{"reply":"Namaste"}')]);
  const model = createChatModel({ ...base, fetchImpl: groq.fetchImpl });
  const out = await model.complete(MESSAGES);
  assert.deepEqual(out, { content: '{"reply":"Namaste"}', model: "openai/gpt-oss-120b" });
  assert.equal(groq.calls[0].url, "https://api.example/v1/chat/completions");
  assert.equal(groq.calls[0].headers.Authorization, "Bearer gsk_test");
  assert.equal(groq.calls[0].body.model, "openai/gpt-oss-120b");
  assert.deepEqual(groq.calls[0].body.response_format, { type: "json_object" });
  assert.deepEqual(groq.calls[0].body.messages, MESSAGES);
});

test("a gpt-oss model is asked to reason briefly", async () => {
  const groq = fakeGroq([ok("{}")]);
  await createChatModel({ ...base, fetchImpl: groq.fetchImpl }).complete(MESSAGES);
  assert.equal(groq.calls[0].body.reasoning_effort, "low");
});

test("another family of model is not sent the gpt-oss setting", async () => {
  const groq = fakeGroq([ok("{}")]);
  await createChatModel({ ...base, models: ["llama3.1"], fetchImpl: groq.fetchImpl }).complete(MESSAGES);
  assert.ok(!("reasoning_effort" in groq.calls[0].body));
});

test("out of quota on the first model, the backup model answers", async () => {
  const groq = fakeGroq([{ status: 429, json: { error: { message: "rate limit" } } }, ok('{"reply":"from backup"}')]);
  const out = await createChatModel({ ...base, fetchImpl: groq.fetchImpl }).complete(MESSAGES);
  assert.equal(out.model, "openai/gpt-oss-20b");
  assert.equal(groq.calls[1].body.model, "openai/gpt-oss-20b");
});

test("a server error or a dropped connection also moves on to the backup", async () => {
  for (const first of [{ status: 503, json: {} }, new TypeError("fetch failed")]) {
    const groq = fakeGroq([first, ok("{}")]);
    const out = await createChatModel({ ...base, fetchImpl: groq.fetchImpl }).complete(MESSAGES);
    assert.equal(out.model, "openai/gpt-oss-20b");
  }
});

test("a model that fails to produce valid JSON hands over to the backup", async () => {
  const groq = fakeGroq([{ status: 400, json: { error: { code: "json_validate_failed" } } }, ok("{}")]);
  const out = await createChatModel({ ...base, fetchImpl: groq.fetchImpl }).complete(MESSAGES);
  assert.equal(out.model, "openai/gpt-oss-20b");
});

test("a rejected key stops at once: the backup would be refused too", async () => {
  const groq = fakeGroq([{ status: 401, json: { error: { message: "Invalid API Key" } } }, ok("{}")]);
  await assert.rejects(createChatModel({ ...base, fetchImpl: groq.fetchImpl }).complete(MESSAGES), ChatUnavailableError);
  assert.equal(groq.calls.length, 1);
});

test("when every model fails, the caller is told it is unavailable", async () => {
  const groq = fakeGroq([{ status: 429, json: {} }, { status: 429, json: {} }]);
  await assert.rejects(createChatModel({ ...base, fetchImpl: groq.fetchImpl }).complete(MESSAGES), ChatUnavailableError);
});

test("with no API key it never calls out", async () => {
  const groq = fakeGroq([ok("{}")]);
  await assert.rejects(createChatModel({ ...base, apiKey: "", fetchImpl: groq.fetchImpl }).complete(MESSAGES), ChatUnavailableError);
  assert.equal(groq.calls.length, 0);
});
