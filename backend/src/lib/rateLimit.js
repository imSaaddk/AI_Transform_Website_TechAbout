/**
 * Server-side rate limiting middleware (fixed window).
 * Limits are enforced on the server, so clearing browser storage does not bypass them.
 * Responses include RateLimit-* headers and return HTTP 429 with Retry-After when a client is over its limit.
 * The default store is in memory (one process). Use a shared store such as Redis when running several instances.
 */

/** In-memory fixed-window store. */
export class MemoryStore {
  constructor({ maxEntries = 10000 } = {}) {
    this.entries = new Map();
    this.maxEntries = maxEntries;
  }

  /** Records one hit for `key` and returns the count and reset time for the current window. */
  hit(key, windowMs, now) {
    let entry = this.entries.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
    }
    entry.count += 1;
    this.entries.set(key, entry);
    this.prune(now);
    return entry;
  }

  /** Removes expired entries when the store grows beyond its limit. */
  prune(now) {
    if (this.entries.size <= this.maxEntries) return;
    for (const [key, entry] of this.entries) {
      if (entry.resetAt <= now) this.entries.delete(key);
    }
  }
}

export function createRateLimiter({
  name,
  max,
  windowMs,
  keyGenerator,
  message = 'Too many requests. Please try again later.',
  store = new MemoryStore(),
  now = () => Date.now(),
}) {
  if (!name || !max || !windowMs || typeof keyGenerator !== 'function') {
    throw new Error('createRateLimiter requires name, max, windowMs and keyGenerator');
  }

  return async function rateLimitMiddleware(req, res, next) {
    const currentTime = now();
    const key = `${name}:${keyGenerator(req)}`;
    const entry = await store.hit(key, windowMs, currentTime);
    const resetSeconds = Math.max(0, Math.ceil((entry.resetAt - currentTime) / 1000));

    res.setHeader('RateLimit-Limit', String(max));
    res.setHeader('RateLimit-Remaining', String(Math.max(0, max - entry.count)));
    res.setHeader('RateLimit-Reset', String(resetSeconds));

    if (entry.count > max) {
      res.setHeader('Retry-After', String(resetSeconds));
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.statusCode = 429;
      res.end(JSON.stringify({ error: 'rate_limited', message, retryAfter: resetSeconds }));
      return undefined;
    }

    return next();
  };
}

/** Uses the client IP (set by Express `trust proxy`), falling back to the socket address. */
export const ipKey = (req) => req.ip ?? req.socket?.remoteAddress ?? 'unknown';
