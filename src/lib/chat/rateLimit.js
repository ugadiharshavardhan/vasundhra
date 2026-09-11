/* A per-visitor allowance for the concierge chat.
   ══════════════════════════════════════════════════════════════════════
   The chat runs on Groq's free tier, which is a daily and per-minute
   budget shared by every visitor. This keeps any one visitor — or a script
   hammering the endpoint — from spending it for everyone else.

   A sliding window per key, held in memory. On a serverless host each
   instance keeps its own count, so this is a brake, not a wall; it needs
   no database, and a visitor who is held simply waits a minute. */

export function createRateLimiter({ limit, windowMs }) {
  const hits = new Map();

  return {
    allow(key, now = Date.now()) {
      const since = now - windowMs;

      for (const [k, times] of hits) {
        if (times[times.length - 1] <= since) hits.delete(k);
      }

      const recent = (hits.get(key) ?? []).filter((t) => t > since);
      if (recent.length >= limit) {
        hits.set(key, recent);
        return false;
      }
      recent.push(now);
      hits.set(key, recent);
      return true;
    },

    size() {
      return hits.size;
    },
  };
}
