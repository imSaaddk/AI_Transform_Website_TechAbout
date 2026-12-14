import { affiliateConfig } from '../config/affiliate';

/**
 * Affiliate store.
 * Persists the affiliate account, tracking events and payouts in localStorage so the program
 * works end-to-end in this front-end build. Production requires a backend: events must be
 * recorded server-side so they are visible across devices and cannot be edited by the visitor.
 */

const ACCOUNT_KEY = 'aitransform.affiliate';
const EVENTS_KEY = 'aitransform.affiliateEvents';
const ATTRIBUTION_KEY = 'aitransform.attribution';
const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const CODE_PATTERN = /^[A-Z0-9]{6,12}$/;

const defaultAccount = () => ({ code: null, joinedAt: null, payouts: [] });

const readJson = (key, fallback) => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeJson = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage unavailable (private mode): the in-memory response still works for this session.
  }
  return value;
};

const readAccount = () => ({ ...defaultAccount(), ...readJson(ACCOUNT_KEY, {}) });
const readEvents = () => readJson(EVENTS_KEY, []);
const readAttribution = () => readJson(ATTRIBUTION_KEY, null);
const round2 = (value) => Math.round(value * 100) / 100;

const generateCode = () => {
  let code = '';
  while (code.length < 8) {
    code += Math.random().toString(36).slice(2).toUpperCase().replace(/[^A-Z0-9]/g, '');
  }
  return code.slice(0, 8);
};

/** Returns the stored referral attribution if it is still inside the attribution window. */
export function getActiveAttribution() {
  const attribution = readAttribution();
  if (!attribution) return null;
  const withinWindow = Date.now() - attribution.capturedAt < affiliateConfig.attributionDays * DAY_MS;
  return withinWindow ? attribution : null;
}

/** Called when a visitor lands with ?ref=CODE. Stores attribution and records a click. */
export function captureReferral(rawCode) {
  const code = String(rawCode ?? '').trim().toUpperCase();
  if (!CODE_PATTERN.test(code)) return false;

  const previous = getActiveAttribution();
  const now = Date.now();
  const isRepeatClick =
    previous && previous.code === code && now - previous.lastClickAt < affiliateConfig.clickDedupeHours * HOUR_MS;

  writeJson(ATTRIBUTION_KEY, {
    code,
    capturedAt: now,
    lastClickAt: isRepeatClick ? previous.lastClickAt : now,
    signedUp: previous?.code === code ? Boolean(previous.signedUp) : false,
    converted: previous?.code === code ? Boolean(previous.converted) : false,
  });

  if (!isRepeatClick) {
    writeJson(EVENTS_KEY, [...readEvents(), { id: `evt_${now}`, type: 'click', code, at: new Date(now).toISOString() }]);
  }
  return true;
}

/** Records a signup that is attributed to an active referral. Self-referrals are ignored. */
export function recordSignup() {
  const attribution = getActiveAttribution();
  const account = readAccount();
  if (!attribution || attribution.signedUp) return false;
  if (affiliateConfig.blockSelfReferral && account.code && attribution.code === account.code) return false;

  writeJson(EVENTS_KEY, [
    ...readEvents(),
    { id: `evt_${Date.now()}`, type: 'signup', code: attribution.code, at: new Date().toISOString() },
  ]);
  writeJson(ATTRIBUTION_KEY, { ...attribution, signedUp: true });
  return true;
}

/** Records the first paid invoice of an attributed customer and creates a pending commission. */
export function recordConversion({ planId, amount, invoiceId }) {
  const attribution = getActiveAttribution();
  const account = readAccount();
  if (!attribution || attribution.converted || amount <= 0) return false;
  if (affiliateConfig.blockSelfReferral && account.code && attribution.code === account.code) return false;

  const commission = round2(amount * affiliateConfig.commissionRate);
  writeJson(EVENTS_KEY, [
    ...readEvents(),
    {
      id: `evt_${Date.now()}`,
      type: 'conversion',
      code: attribution.code,
      at: new Date().toISOString(),
      planId,
      amount,
      commission,
      invoiceId,
    },
  ]);
  writeJson(ATTRIBUTION_KEY, { ...attribution, converted: true });
  return true;
}

export function joinProgram() {
  const account = readAccount();
  if (account.code) return account;
  return writeJson(ACCOUNT_KEY, { ...account, code: generateCode(), joinedAt: new Date().toISOString() });
}

/** Builds the dashboard view for the current affiliate. */
export function getAffiliateSummary() {
  const account = readAccount();
  if (!account.code) return { joined: false };

  const mine = readEvents().filter((event) => event.code === account.code);
  const clicks = mine.filter((event) => event.type === 'click');
  const signups = mine.filter((event) => event.type === 'signup');
  const conversions = mine.filter((event) => event.type === 'conversion');

  const holdMs = affiliateConfig.holdDays * DAY_MS;
  const now = Date.now();
  const isApproved = (event) => now - new Date(event.at).getTime() >= holdMs;

  const pending = round2(conversions.filter((e) => !isApproved(e)).reduce((sum, e) => sum + e.commission, 0));
  const approved = round2(conversions.filter(isApproved).reduce((sum, e) => sum + e.commission, 0));
  const paidOut = round2(account.payouts.filter((p) => p.status !== 'rejected').reduce((sum, p) => sum + p.amount, 0));
  const available = round2(approved - paidOut);

  return {
    joined: true,
    code: account.code,
    joinedAt: account.joinedAt,
    link: `${window.location.origin}/?ref=${account.code}`,
    clicks: clicks.length,
    signups: signups.length,
    conversions: conversions.length,
    conversionRate: clicks.length ? conversions.length / clicks.length : 0,
    pending,
    approved,
    paidOut,
    available,
    minPayoutUsd: affiliateConfig.minPayoutUsd,
    canRequestPayout: available >= affiliateConfig.minPayoutUsd,
    referrals: mine
      .map((event) => ({
        ...event,
        status: event.type === 'conversion' ? (isApproved(event) ? 'approved' : 'pending') : null,
      }))
      .sort((a, b) => new Date(b.at) - new Date(a.at)),
    payouts: [...account.payouts].sort((a, b) => new Date(b.date) - new Date(a.date)),
  };
}

export function requestPayout() {
  const summary = getAffiliateSummary();
  if (!summary.joined) throw new Error('Join the affiliate program first.');
  if (!summary.canRequestPayout) {
    throw new Error(`You need at least $${affiliateConfig.minPayoutUsd} in approved earnings to request a payout.`);
  }
  const account = readAccount();
  const payout = {
    id: `pay_${Date.now()}`,
    date: new Date().toISOString(),
    amount: summary.available,
    status: 'requested',
  };
  writeJson(ACCOUNT_KEY, { ...account, payouts: [...account.payouts, payout] });
  return payout;
}
