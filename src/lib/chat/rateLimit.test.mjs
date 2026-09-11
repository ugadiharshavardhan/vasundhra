import { test } from "node:test";
import assert from "node:assert/strict";
import { createRateLimiter } from "./rateLimit.js";

test("a visitor may send up to the limit in the window, then is held", () => {
  const limiter = createRateLimiter({ limit: 3, windowMs: 60_000 });
  const t = 1_000_000;
  assert.equal(limiter.allow("1.2.3.4", t), true);
  assert.equal(limiter.allow("1.2.3.4", t + 1), true);
  assert.equal(limiter.allow("1.2.3.4", t + 2), true);
  assert.equal(limiter.allow("1.2.3.4", t + 3), false);
});

test("the window slides: old messages stop counting", () => {
  const limiter = createRateLimiter({ limit: 1, windowMs: 60_000 });
  assert.equal(limiter.allow("a", 0), true);
  assert.equal(limiter.allow("a", 59_999), false);
  assert.equal(limiter.allow("a", 60_001), true);
});

test("each visitor has their own allowance", () => {
  const limiter = createRateLimiter({ limit: 1, windowMs: 60_000 });
  assert.equal(limiter.allow("a", 0), true);
  assert.equal(limiter.allow("b", 0), true);
  assert.equal(limiter.allow("a", 1), false);
});

test("visitors who have gone quiet are forgotten", () => {
  const limiter = createRateLimiter({ limit: 5, windowMs: 1_000 });
  for (let i = 0; i < 50; i++) limiter.allow(`visitor-${i}`, 0);
  limiter.allow("late", 10_000);
  assert.equal(limiter.size(), 1);
});
