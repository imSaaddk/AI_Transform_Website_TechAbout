import { consume } from './rateLimiter';

/** Thrown when a policy's limit is reached. The message is shown directly to the user. */
export class RateLimitError extends Error {
  constructor(policyName, retryAfterMs) {
    super(`Too many attempts. Please try again in ${formatDuration(retryAfterMs)}.`);
    this.name = 'RateLimitError';
    this.policyName = policyName;
    this.retryAfterMs = retryAfterMs;
  }
}

export function formatDuration(ms) {
  const seconds = Math.max(1, Math.ceil(ms / 1000));
  const plural = (n, unit) => `${n} ${unit}${n === 1 ? '' : 's'}`;
  if (seconds < 60) return plural(seconds, 'second');
  const minutes = Math.ceil(seconds / 60);
  if (minutes < 60) return plural(minutes, 'minute');
  const hours = Math.ceil(minutes / 60);
  if (hours < 24) return plural(hours, 'hour');
  return plural(Math.ceil(hours / 24), 'day');
}

/**
 * Wraps an API function with a rate limit policy.
 * @param {string} policyName key in RATE_LIMIT_POLICIES
 * @param {Function} fn the API function to protect
 * @param {Function} [getSubject] derives the subject (e.g. email) from the call arguments
 */
export function withRateLimit(policyName, fn, getSubject = () => 'account') {
  return async (...args) => {
    const result = consume(policyName, getSubject(...args));
    if (!result.allowed) throw new RateLimitError(policyName, result.retryAfterMs);
    return fn(...args);
  };
}
