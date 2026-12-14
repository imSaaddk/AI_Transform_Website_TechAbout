import { RATE_LIMIT_POLICIES } from '../config/rateLimits';

/**
 * Sliding-window rate limiter that records attempts in localStorage so limits survive a page reload.
 * Falls back to memory when storage is unavailable. Only allowed attempts are recorded, so a blocked
 * request does not extend the wait time.
 */

const STORAGE_KEY = 'aitransform.rateLimit';
let memoryFallback = {};

const readBuckets = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : memoryFallback;
  } catch {
    return memoryFallback;
  }
};

const writeBuckets = (buckets) => {
  memoryFallback = buckets;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(buckets));
  } catch {
    // Storage unavailable: the in-memory fallback still enforces limits for this session.
  }
};

/**
 * Attempts to use one slot of a policy for a subject (for example an email address or 'account').
 * @returns {{ allowed: boolean, remaining: number, retryAfterMs: number, limit: number }}
 */
export function consume(policyName, subject = 'account', now = Date.now()) {
  const policy = RATE_LIMIT_POLICIES[policyName];
  if (!policy) throw new Error(`Unknown rate limit policy: ${policyName}`);

  const key = `${policyName}:${String(subject).trim().toLowerCase()}`;
  const buckets = readBuckets();
  const recent = (buckets[key] ?? []).filter((time) => now - time < policy.windowMs);

  if (recent.length >= policy.limit) {
    const retryAfterMs = recent[0] + policy.windowMs - now;
    writeBuckets({ ...buckets, [key]: recent });
    return { allowed: false, remaining: 0, retryAfterMs, limit: policy.limit };
  }

  const updated = [...recent, now];
  writeBuckets({ ...buckets, [key]: updated });
  return { allowed: true, remaining: policy.limit - updated.length, retryAfterMs: 0, limit: policy.limit };
}

/** Clears all recorded attempts. Intended for tests and support tooling. */
export function resetRateLimits() {
  memoryFallback = {};
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear when storage is unavailable.
  }
}
