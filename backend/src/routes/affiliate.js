import express from 'express';
import { affiliateSummary, generateUniqueCode, normalizeCode, recordClick, findAffiliateByCode } from '../lib/affiliate.js';
import { HttpError } from '../lib/errors.js';
import { randomId } from '../lib/security.js';
import { requireAuth } from '../middleware/session.js';

export function affiliateRouter({ db, config, limiters }) {
  const router = express.Router();

  // Public: called when a visitor lands on ?ref=CODE. Unknown codes are accepted silently, so codes cannot be probed.
  router.post('/clicks', limiters.click, (req, res) => {
    const code = normalizeCode(req.body?.code);
    if (!code) throw new HttpError(400, 'Invalid referral code.', { code: 'invalid_code' });
    if (findAffiliateByCode(db, code)) {
      if (recordClick(db, config, { code, ip: req.ip })) db.save();
    }
    res.json({ ok: true });
  });

  router.get('/summary', requireAuth, (req, res) => {
    res.json({ ok: true, data: affiliateSummary(db, req.user, config) });
  });

  router.post('/join', requireAuth, (req, res) => {
    if (!req.user.affiliate) {
      req.user.affiliate = {
        code: generateUniqueCode(db),
        joinedAt: new Date().toISOString(),
        payouts: [],
      };
      db.save();
    }
    res.json({ ok: true, data: affiliateSummary(db, req.user, config) });
  });

  router.post('/payouts', requireAuth, limiters.affiliatePayout, (req, res) => {
    const summary = affiliateSummary(db, req.user, config);
    if (!summary.joined) throw new HttpError(400, 'Join the affiliate program first.', { code: 'not_joined' });
    if (!summary.canRequestPayout) {
      throw new HttpError(
        400,
        `You need at least $${config.affiliate.minPayoutUsd} in approved earnings to request a payout.`,
        { code: 'below_minimum' }
      );
    }

    const payout = {
      id: randomId('pay'),
      date: new Date().toISOString(),
      amount: summary.available,
      status: 'requested',
    };
    req.user.affiliate.payouts.push(payout);
    db.save();
    res.status(201).json({ ok: true, data: payout });
  });

  return router;
}
