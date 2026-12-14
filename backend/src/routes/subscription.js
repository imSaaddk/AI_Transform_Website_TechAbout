import express from 'express';
import { recordConversion } from '../lib/affiliate.js';
import { defaultSubscription, PLANS } from '../lib/catalog.js';
import { HttpError } from '../lib/errors.js';
import { assertValid, clean, rules } from '../lib/validate.js';
import { requireAuth } from '../middleware/session.js';

const DAY_MS = 24 * 60 * 60 * 1000;

export function subscriptionRouter({ db, config, limiters }) {
  const router = express.Router();
  router.use(requireAuth);

  const subscriptionOf = (req) => {
    req.user.subscription ??= defaultSubscription();
    return req.user.subscription;
  };

  router.get('/', (req, res) => {
    res.json({ ok: true, subscription: subscriptionOf(req) });
  });

  router.post('/plan', limiters.subscriptionChange, (req, res) => {
    const planId = clean(req.body?.planId, 20);
    const cycle = clean(req.body?.cycle, 10) || 'monthly';
    const plan = Object.hasOwn(PLANS, planId) ? PLANS[planId] : null;

    if (!plan) throw new HttpError(400, 'This plan is not available.', { code: 'invalid_plan' });
    if (planId === 'enterprise') {
      throw new HttpError(400, 'Enterprise plans are arranged with our sales team.', { code: 'sales_led' });
    }
    if (!['monthly', 'annual'].includes(cycle)) {
      throw new HttpError(400, 'Choose a monthly or annual billing cycle.', { code: 'invalid_cycle' });
    }

    const subscription = subscriptionOf(req);
    if (planId === 'free') {
      Object.assign(subscription, { planId: 'free', cycle: 'monthly', cancelAtPeriodEnd: false, renewalDate: null });
    } else {
      if (!subscription.paymentMethod) {
        throw new HttpError(400, 'Add a payment method before choosing a paid plan.', { code: 'payment_method_required' });
      }

      const now = Date.now();
      const months = cycle === 'annual' ? 12 : 1;
      const perMonth = cycle === 'annual' ? plan.annualMonthlyUsd : plan.monthlyUsd;
      const amount = perMonth * months;

      db.data.counters.invoice += 1;
      const invoice = {
        id: `INV-${db.data.counters.invoice}`,
        date: new Date(now).toISOString(),
        description: `${plan.name} plan (${cycle})`,
        amount,
        status: 'Paid',
      };
      subscription.invoices.unshift(invoice);
      Object.assign(subscription, {
        planId,
        cycle,
        cancelAtPeriodEnd: false,
        renewalDate: new Date(now + (cycle === 'annual' ? 365 : 30) * DAY_MS).toISOString(),
      });

      recordConversion(db, req.user, { planId, amount, invoiceId: invoice.id }, config);
    }

    db.save();
    res.json({ ok: true, subscription });
  });

  router.post('/cancel', limiters.subscriptionChange, (req, res) => {
    const subscription = subscriptionOf(req);
    if (subscription.planId === 'free') {
      throw new HttpError(400, 'The free plan has nothing to cancel.', { code: 'nothing_to_cancel' });
    }
    subscription.cancelAtPeriodEnd = true;
    db.save();
    res.json({ ok: true, subscription });
  });

  router.post('/resume', limiters.subscriptionChange, (req, res) => {
    const subscription = subscriptionOf(req);
    subscription.cancelAtPeriodEnd = false;
    db.save();
    res.json({ ok: true, subscription });
  });

  router.post('/card', limiters.cardUpdate, (req, res) => {
    const body = req.body ?? {};
    // Full card numbers must never reach this server. Tokenize them with the payment provider (e.g. Stripe.js).
    if (body.cardNumber !== undefined) {
      throw new HttpError(400, 'Card numbers cannot be sent to this server. Use the secure payment form.', {
        code: 'card_number_not_accepted',
      });
    }

    const brand = clean(body.brand, 20);
    const last4 = clean(body.last4, 4);
    const expiry = clean(body.expiry, 5);
    assertValid({
      brand: rules.minLength(2, 'Card brand is required.')(brand),
      last4: /^\d{4}$/.test(last4) ? '' : 'Enter the last four digits of the card.',
      expiry: /^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry) ? '' : 'Enter the expiry as MM/YY.',
    });

    const subscription = subscriptionOf(req);
    subscription.paymentMethod = { brand, last4, expiry };
    db.save();
    res.json({ ok: true, subscription });
  });

  return router;
}
