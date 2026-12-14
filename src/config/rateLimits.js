/**
 * Rate limit policies for client-side API calls.
 * `limit` attempts are allowed within each rolling `windowMs`.
 *
 * These limits protect the interface from repeated submissions and guide users with a clear message.
 * They are NOT a security boundary: anyone can clear browser storage. Production must enforce the
 * same policies on the server (see server/rateLimit.js), keyed by IP address and account.
 */
const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

export const RATE_LIMIT_POLICIES = {
  login: { limit: 5, windowMs: 15 * MINUTE, label: 'log in' },
  register: { limit: 3, windowMs: HOUR, label: 'create an account' },
  contact: { limit: 3, windowMs: 10 * MINUTE, label: 'send a message' },
  newsletter: { limit: 5, windowMs: HOUR, label: 'subscribe' },
  ticketCreate: { limit: 5, windowMs: HOUR, label: 'open a ticket' },
  ticketReply: { limit: 10, windowMs: 10 * MINUTE, label: 'send a reply' },
  subscriptionChange: { limit: 5, windowMs: HOUR, label: 'change your plan' },
  cardUpdate: { limit: 5, windowMs: HOUR, label: 'update your card' },
  affiliatePayout: { limit: 3, windowMs: 24 * HOUR, label: 'request a payout' },
};
