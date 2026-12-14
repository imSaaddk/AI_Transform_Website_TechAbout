import { request } from './http';
import { withRateLimit } from './apiClient';

/**
 * Subscription API layer. Calls the aiTransform backend. Card details are sent only as brand,
 * last four digits and expiry. For live billing, replace the card step with your payment provider
 * (for example Stripe Elements) and let the backend store only the provider's token.
 */
export const getSubscription = () => request('/subscription');

export const changeSubscriptionPlan = withRateLimit('subscriptionChange', (planId, cycle) =>
  request('/subscription/plan', { method: 'POST', body: { planId, cycle } })
);

export const cancelUserSubscription = withRateLimit('subscriptionChange', () =>
  request('/subscription/cancel', { method: 'POST' })
);

export const resumeUserSubscription = withRateLimit('subscriptionChange', () =>
  request('/subscription/resume', { method: 'POST' })
);

export const saveUserPaymentMethod = withRateLimit('cardUpdate', (details) =>
  request('/subscription/card', { method: 'POST', body: details })
);
