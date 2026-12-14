/**
 * Business catalogue shared by the API. Keep these values in sync with the frontend:
 * src/data/pricing.js, src/config/support.js.
 */
export const PLANS = {
  free: { id: 'free', name: 'Free', monthlyUsd: 0, annualMonthlyUsd: 0 },
  pro: { id: 'pro', name: 'Pro', monthlyUsd: 19, annualMonthlyUsd: 15 },
  enterprise: { id: 'enterprise', name: 'Enterprise', monthlyUsd: null, annualMonthlyUsd: null },
};

export const SUPPORT_CATEGORIES = [
  'Billing and payments',
  'Subscription changes',
  'Technical issue',
  'Affiliate program',
  'Account and login',
  'Other',
];

export const SUPPORT_PRIORITIES = {
  low: { label: 'Low', responseHours: 72 },
  normal: { label: 'Normal', responseHours: 48 },
  high: { label: 'High', responseHours: 24 },
};

export const MAX_OPEN_TICKETS = 5;

export const defaultSubscription = () => ({
  planId: 'free',
  cycle: 'monthly',
  cancelAtPeriodEnd: false,
  renewalDate: null,
  paymentMethod: null, // { brand, last4, expiry } only, never the full card number
  invoices: [],
});
