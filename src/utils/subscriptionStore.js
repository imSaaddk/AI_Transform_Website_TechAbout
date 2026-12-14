import { plans } from '../data/pricing';

/**
 * Subscription store.
 * Keeps the subscription in localStorage so the management flows work end-to-end in this
 * front-end build. In production, replace these functions with calls to your billing backend
 * (for example Stripe) via src/utils/api.js. Card numbers are never stored, only brand and last 4 digits.
 */

const STORAGE_KEY = 'aitransform.subscription';
const DAY_MS = 24 * 60 * 60 * 1000;

const defaultSubscription = () => ({
  planId: 'free',
  cycle: 'monthly', // monthly | annual
  cancelAtPeriodEnd: false,
  renewalDate: null,
  paymentMethod: null, // { brand, last4, expiry }
  invoices: [], // { id, date, description, amount, status }
});

export function readSubscription() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? { ...defaultSubscription(), ...JSON.parse(raw) } : defaultSubscription();
  } catch {
    return defaultSubscription();
  }
}

function writeSubscription(subscription) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(subscription));
  } catch {
    // Storage may be unavailable (private mode); the in-memory response still works.
  }
  return subscription;
}

export function getPlan(planId) {
  return plans.find((plan) => plan.id === planId);
}

/** Monthly amount charged for a plan under a billing cycle (USD). */
export function monthlyAmount(planId, cycle) {
  const plan = getPlan(planId);
  if (!plan || plan.monthlyUsd === null) return null;
  return cycle === 'annual' ? plan.annualMonthlyUsd : plan.monthlyUsd;
}

export function changePlan(planId, cycle = 'monthly') {
  const subscription = readSubscription();
  const plan = getPlan(planId);

  if (!plan) throw new Error('This plan is not available.');
  if (planId === 'enterprise') throw new Error('Enterprise plans are arranged with our sales team.');

  if (planId === 'free') {
    return writeSubscription({
      ...subscription,
      planId: 'free',
      cycle: 'monthly',
      cancelAtPeriodEnd: false,
      renewalDate: null,
    });
  }

  if (!subscription.paymentMethod) {
    throw new Error('Add a payment method before choosing a paid plan.');
  }

  const now = Date.now();
  const months = cycle === 'annual' ? 12 : 1;
  const amount = monthlyAmount(planId, cycle) * months;
  const invoice = {
    id: `INV-${now.toString(36).toUpperCase()}`,
    date: new Date(now).toISOString(),
    description: `${plan.name} plan (${cycle === 'annual' ? 'annual' : 'monthly'})`,
    amount,
    status: 'Paid',
  };

  return writeSubscription({
    ...subscription,
    planId,
    cycle,
    cancelAtPeriodEnd: false,
    renewalDate: new Date(now + (cycle === 'annual' ? 365 : 30) * DAY_MS).toISOString(),
    invoices: [invoice, ...subscription.invoices],
  });
}

export function cancelSubscription() {
  const subscription = readSubscription();
  if (subscription.planId === 'free') throw new Error('The free plan has nothing to cancel.');
  return writeSubscription({ ...subscription, cancelAtPeriodEnd: true });
}

export function resumeSubscription() {
  const subscription = readSubscription();
  return writeSubscription({ ...subscription, cancelAtPeriodEnd: false });
}

export function updatePaymentMethod({ brand, last4, expiry }) {
  const subscription = readSubscription();
  return writeSubscription({ ...subscription, paymentMethod: { brand, last4, expiry } });
}
