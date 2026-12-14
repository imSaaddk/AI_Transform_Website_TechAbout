import { randomInt } from 'node:crypto';
import crypto from 'node:crypto';
import { randomId } from './security.js';

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;
const CODE_PATTERN = /^[A-Z0-9]{6,12}$/;
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const round2 = (value) => Math.round(value * 100) / 100;

/** Returns an uppercase referral code, or null when the value is not a valid code. */
export function normalizeCode(value) {
  const code = typeof value === 'string' ? value.trim().toUpperCase() : '';
  return CODE_PATTERN.test(code) ? code : null;
}

export function findAffiliateByCode(db, code) {
  if (!code) return null;
  return db.data.users.find((user) => user.affiliate?.code === code) ?? null;
}

export function generateUniqueCode(db) {
  let code;
  do {
    code = Array.from({ length: 8 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('');
  } while (findAffiliateByCode(db, code));
  return code;
}

/** Records a click once per visitor and code within the dedupe window. Returns true when recorded. */
export function recordClick(db, config, { code, ip }) {
  const visitor = crypto.createHash('sha256').update(`${ip}|${code}`).digest('hex');
  const since = Date.now() - config.affiliate.clickDedupeHours * HOUR;
  const repeat = db.data.affiliateEvents.some(
    (event) => event.type === 'click' && event.code === code && event.visitor === visitor && new Date(event.at).getTime() > since
  );
  if (repeat) return false;
  db.data.affiliateEvents.push({ id: randomId('evt'), type: 'click', code, visitor, at: new Date().toISOString() });
  return true;
}

/**
 * Creates a pending commission when an attributed customer makes their first paid invoice.
 * Attribution expires after the configured window and self-referrals are blocked.
 */
export function recordConversion(db, user, { planId, amount, invoiceId }, config) {
  const referral = user.referredBy;
  if (!referral || user.referralConverted || !(amount > 0)) return false;
  if (Date.now() - new Date(referral.at).getTime() >= config.affiliate.attributionDays * DAY) return false;
  if (config.affiliate.blockSelfReferral && user.affiliate?.code === referral.code) return false;

  const now = new Date().toISOString();
  db.data.affiliateEvents.push({
    id: randomId('evt'),
    type: 'conversion',
    code: referral.code,
    at: now,
    planId,
    amount,
    commission: round2(amount * config.affiliate.commissionRate),
    invoiceId,
  });
  user.referralConverted = true;
  return true;
}

/** Dashboard view for an affiliate. Commissions become approved after the hold period. */
export function affiliateSummary(db, user, config) {
  const affiliate = user.affiliate;
  if (!affiliate) return { joined: false };

  const mine = db.data.affiliateEvents.filter((event) => event.code === affiliate.code);
  const clicks = mine.filter((event) => event.type === 'click');
  const signups = mine.filter((event) => event.type === 'signup');
  const conversions = mine.filter((event) => event.type === 'conversion');

  const holdMs = config.affiliate.holdDays * DAY;
  const now = Date.now();
  const isApproved = (event) => now - new Date(event.at).getTime() >= holdMs;

  const pending = round2(conversions.filter((e) => !isApproved(e)).reduce((sum, e) => sum + e.commission, 0));
  const approved = round2(conversions.filter(isApproved).reduce((sum, e) => sum + e.commission, 0));
  const paidOut = round2(affiliate.payouts.filter((p) => p.status !== 'rejected').reduce((sum, p) => sum + p.amount, 0));
  const available = round2(approved - paidOut);
  const minPayoutUsd = config.affiliate.minPayoutUsd;

  return {
    joined: true,
    code: affiliate.code,
    joinedAt: affiliate.joinedAt,
    link: `${config.siteUrl}/?ref=${affiliate.code}`,
    clicks: clicks.length,
    signups: signups.length,
    conversions: conversions.length,
    conversionRate: clicks.length ? conversions.length / clicks.length : 0,
    pending,
    approved,
    paidOut,
    available,
    minPayoutUsd,
    canRequestPayout: available >= minPayoutUsd,
    referrals: mine
      .map(({ visitor, ...event }) => ({
        ...event,
        status: event.type === 'conversion' ? (isApproved(event) ? 'approved' : 'pending') : null,
      }))
      .sort((a, b) => new Date(b.at) - new Date(a.at)),
    payouts: [...affiliate.payouts].sort((a, b) => new Date(b.date) - new Date(a.date)),
  };
}
