import { request } from './http';
import { withRateLimit } from './apiClient';

/**
 * Affiliate API layer. Calls the aiTransform backend. Commissions, clicks and payouts are
 * recorded on the server, so they cannot be edited in the browser.
 */
export const fetchAffiliateSummary = () => request('/affiliate/summary');
export const joinAffiliateProgram = () => request('/affiliate/join', { method: 'POST' });
export const requestAffiliatePayout = withRateLimit('affiliatePayout', () =>
  request('/affiliate/payouts', { method: 'POST' })
);

/** Records a visit through a referral link. Failures are ignored because tracking must never block the page. */
export const trackReferralClick = (code) =>
  request('/affiliate/clicks', { method: 'POST', body: { code } }).catch(() => null);
