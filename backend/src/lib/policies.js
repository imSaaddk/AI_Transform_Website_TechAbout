import { createRateLimiter, ipKey, MemoryStore } from './rateLimit.js';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

const emailAndIpKey = (req) => `${ipKey(req)}|${String(req.body?.email ?? '').trim().toLowerCase()}`;
const accountKey = (req) => req.user?.id ?? ipKey(req);

/**
 * Rate limit policies. Values match the frontend's src/config/rateLimits.js.
 * `click` is server-only: it protects the referral tracking endpoint.
 */
const POLICIES = {
  login: { max: 5, windowMs: 15 * MINUTE, keyGenerator: emailAndIpKey,
    message: 'Too many login attempts. Please wait before trying again.' },
  register: { max: 3, windowMs: HOUR, keyGenerator: ipKey,
    message: 'Too many accounts created from this network. Please try again later.' },
  contact: { max: 3, windowMs: 10 * MINUTE, keyGenerator: ipKey,
    message: 'You have sent several messages recently. Please try again later.' },
  newsletter: { max: 5, windowMs: HOUR, keyGenerator: ipKey,
    message: 'Too many subscription requests. Please try again later.' },
  click: { max: 60, windowMs: 10 * MINUTE, keyGenerator: ipKey,
    message: 'Too many requests. Please try again later.' },
  ticketCreate: { max: 5, windowMs: HOUR, keyGenerator: accountKey,
    message: 'You have opened several tickets recently. Please try again later.' },
  ticketReply: { max: 10, windowMs: 10 * MINUTE, keyGenerator: accountKey,
    message: 'You are replying too quickly. Please wait a moment.' },
  subscriptionChange: { max: 5, windowMs: HOUR, keyGenerator: accountKey,
    message: 'Too many plan changes. Please try again later.' },
  cardUpdate: { max: 5, windowMs: HOUR, keyGenerator: accountKey,
    message: 'Too many payment method updates. Please try again later.' },
  affiliatePayout: { max: 3, windowMs: 24 * HOUR, keyGenerator: accountKey,
    message: 'Payout requests are limited to three per day.' },
};

/**
 * Creates one limiter per policy that shares a store.
 * `overrides` changes the `max` of named policies (used by tests).
 */
export function createLimiters({ store = new MemoryStore(), overrides = {} } = {}) {
  return Object.fromEntries(
    Object.entries(POLICIES).map(([name, policy]) => [
      name,
      createRateLimiter({ name, store, ...policy, max: overrides[name] ?? policy.max }),
    ])
  );
}
