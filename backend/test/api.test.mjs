import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { buildConfig } from '../src/config.js';
import { openDb } from '../src/db.js';
import { createLimiters } from '../src/lib/policies.js';
import { MemoryStore } from '../src/lib/rateLimit.js';

// Uses MongoDB when TEST_MONGODB_URI is set (a fresh database is created and dropped), otherwise in memory.
const db = await openDb({
  uri: process.env.TEST_MONGODB_URI,
  dbName: `aitransform_test_${Date.now()}`,
});
const config = buildConfig({}, {});
const limiters = createLimiters({
  store: new MemoryStore(),
  overrides: { register: 1000, contact: 100, newsletter: 100, ticketCreate: 100, ticketReply: 100, click: 1000 },
});
const server = createApp({ db, config, limiters }).listen(0);
const base = `http://127.0.0.1:${server.address().port}`;
after(async () => {
  server.close();
  await db.destroy();
});

let counter = 0;
const uniqueEmail = (prefix) => `${prefix}${++counter}@example.com`;

async function call(path, { method = 'GET', body, cookie } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(base + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const setCookie = res.headers.get('set-cookie');
  const data = await res.json().catch(() => null);
  return { status: res.status, data, headers: res.headers, cookie: setCookie ? setCookie.split(';')[0] : null };
}

async function signup(prefix = 'user', extra = {}) {
  const email = uniqueEmail(prefix);
  const res = await call('/api/auth/register', {
    method: 'POST',
    body: { name: 'Test User', email, password: 'secret123', ...extra },
  });
  assert.equal(res.status, 201, JSON.stringify(res.data));
  return { cookie: res.cookie, email };
}

test('register starts a session and /me returns the user without the password', async () => {
  const { cookie, email } = await signup('me');
  assert.match(cookie, /^sid=/);

  const me = await call('/api/auth/me', { cookie });
  assert.equal(me.status, 200);
  assert.equal(me.data.user.email, email);
  assert.equal(me.data.user.passwordHash, undefined);

  const stored = db.data.users.find((user) => user.email === email);
  assert.notEqual(stored.passwordHash, 'secret123');
  assert.match(stored.passwordHash, /^scrypt\$/);
});

test('register validates passwords and rejects duplicate emails', async () => {
  const weak = await call('/api/auth/register', {
    method: 'POST',
    body: { name: 'Weak', email: uniqueEmail('weak'), password: 'short' },
  });
  assert.equal(weak.status, 400);
  assert.ok(weak.data.fields.password);

  const { email } = await signup('dup');
  const duplicate = await call('/api/auth/register', {
    method: 'POST',
    body: { name: 'Dup', email, password: 'secret123' },
  });
  assert.equal(duplicate.status, 409);
});

test('login rejects a wrong password and accepts the right one', async () => {
  const { email } = await signup('login');
  const wrong = await call('/api/auth/login', { method: 'POST', body: { email, password: 'nope12345' } });
  assert.equal(wrong.status, 401);

  const right = await call('/api/auth/login', { method: 'POST', body: { email, password: 'secret123', remember: true } });
  assert.equal(right.status, 200);
  assert.match(right.headers.get('set-cookie'), /HttpOnly/);
  assert.match(right.headers.get('set-cookie'), /Max-Age=2592000/); // 30 days with "remember me"
});

test('login is rate limited after five attempts for the same email', async () => {
  const { email } = await signup('lock');
  for (let i = 0; i < 5; i += 1) {
    const attempt = await call('/api/auth/login', { method: 'POST', body: { email, password: 'wrong12345' } });
    assert.equal(attempt.status, 401);
  }
  const blocked = await call('/api/auth/login', { method: 'POST', body: { email, password: 'secret123' } });
  assert.equal(blocked.status, 429);
  assert.ok(blocked.headers.get('retry-after'));
});

test('support tickets belong to their owner and enforce the open ticket limit', async () => {
  const owner = await signup('owner');
  const other = await signup('other');
  const ticketBody = {
    subject: 'Cannot log in',
    category: 'Account and login',
    priority: 'high',
    message: 'I cannot log in since yesterday, please help.',
  };

  const unauth = await call('/api/support/tickets');
  assert.equal(unauth.status, 401);

  const created = await call('/api/support/tickets', { method: 'POST', body: ticketBody, cookie: owner.cookie });
  assert.equal(created.status, 201);
  const ticketId = created.data.data.id;

  const list = await call('/api/support/tickets', { cookie: owner.cookie });
  assert.equal(list.data.data.tickets.length, 1);
  assert.equal(list.data.data.counts.open, 1);

  const otherList = await call('/api/support/tickets', { cookie: other.cookie });
  assert.equal(otherList.data.data.tickets.length, 0);
  const forbidden = await call(`/api/support/tickets/${ticketId}`, { cookie: other.cookie });
  assert.equal(forbidden.status, 404);

  const reply = await call(`/api/support/tickets/${ticketId}/replies`, {
    method: 'POST',
    body: { body: 'Still stuck, here is the error message.' },
    cookie: owner.cookie,
  });
  assert.equal(reply.status, 200);
  assert.equal(reply.data.data.messages.length, 3);

  await call(`/api/support/tickets/${ticketId}/status`, { method: 'POST', body: { status: 'closed' }, cookie: owner.cookie });
  const closedReply = await call(`/api/support/tickets/${ticketId}/replies`, {
    method: 'POST',
    body: { body: 'Hello again, is anyone there?' },
    cookie: owner.cookie,
  });
  assert.equal(closedReply.status, 409);

  const hostile = await call(`/api/support/tickets/${ticketId}/status`, {
    method: 'POST',
    body: { status: 'constructor' },
    cookie: owner.cookie,
  });
  assert.equal(hostile.status, 409);

  // The first ticket is closed, so five more open tickets fill the limit and the sixth is refused.
  for (let i = 0; i < 5; i += 1) {
    const extra = await call('/api/support/tickets', { method: 'POST', body: ticketBody, cookie: owner.cookie });
    assert.equal(extra.status, 201);
  }
  const overLimit = await call('/api/support/tickets', { method: 'POST', body: ticketBody, cookie: owner.cookie });
  assert.equal(overLimit.status, 409);
});

test('card details keep only brand, last four digits and expiry', async () => {
  const { cookie } = await signup('card');

  const refused = await call('/api/subscription/card', {
    method: 'POST',
    body: { cardNumber: '4242 4242 4242 4242', brand: 'Visa', last4: '4242', expiry: '12/30' },
    cookie,
  });
  assert.equal(refused.status, 400);

  const saved = await call('/api/subscription/card', {
    method: 'POST',
    body: { brand: 'Visa', last4: '4242', expiry: '12/30' },
    cookie,
  });
  assert.equal(saved.status, 200);
  assert.deepEqual(saved.data.subscription.paymentMethod, { brand: 'Visa', last4: '4242', expiry: '12/30' });
});

test('paid plans need a payment method and create an invoice', async () => {
  const { cookie } = await signup('plan');

  const noCard = await call('/api/subscription/plan', { method: 'POST', body: { planId: 'pro', cycle: 'monthly' }, cookie });
  assert.equal(noCard.status, 400);

  await call('/api/subscription/card', { method: 'POST', body: { brand: 'Visa', last4: '4242', expiry: '12/30' }, cookie });
  const upgraded = await call('/api/subscription/plan', { method: 'POST', body: { planId: 'pro', cycle: 'annual' }, cookie });
  assert.equal(upgraded.status, 200);
  assert.equal(upgraded.data.subscription.planId, 'pro');
  assert.equal(upgraded.data.subscription.invoices[0].amount, 180); // $15 x 12 months

  const enterprise = await call('/api/subscription/plan', { method: 'POST', body: { planId: 'enterprise' }, cookie });
  assert.equal(enterprise.status, 400);
});

test('affiliate referrals track clicks, signups, conversions and payouts', async () => {
  const affiliate = await signup('aff');
  const joined = await call('/api/affiliate/join', { method: 'POST', cookie: affiliate.cookie });
  assert.equal(joined.status, 200);
  const { code, link } = joined.data.data;
  assert.equal(code.length, 8);
  assert.match(link, /\/\?ref=/);

  // One visitor clicking twice counts once. Unknown codes are accepted but not recorded.
  await call('/api/affiliate/clicks', { method: 'POST', body: { code } });
  await call('/api/affiliate/clicks', { method: 'POST', body: { code } });
  await call('/api/affiliate/clicks', { method: 'POST', body: { code: 'ZZZZZZZZ' } });
  const bad = await call('/api/affiliate/clicks', { method: 'POST', body: { code: 'bad code!' } });
  assert.equal(bad.status, 400);

  let summary = (await call('/api/affiliate/summary', { cookie: affiliate.cookie })).data.data;
  assert.equal(summary.clicks, 1);

  // A visitor signs up through the referral link.
  const referred = await signup('ref', { referralCode: code });
  summary = (await call('/api/affiliate/summary', { cookie: affiliate.cookie })).data.data;
  assert.equal(summary.signups, 1);

  // The referred customer buys Pro monthly: 20% of $19 is a pending $3.80 commission.
  await call('/api/subscription/card', { method: 'POST', body: { brand: 'Visa', last4: '4242', expiry: '12/30' }, cookie: referred.cookie });
  await call('/api/subscription/plan', { method: 'POST', body: { planId: 'pro', cycle: 'monthly' }, cookie: referred.cookie });
  summary = (await call('/api/affiliate/summary', { cookie: affiliate.cookie })).data.data;
  assert.equal(summary.conversions, 1);
  assert.equal(summary.pending, 3.8);
  assert.equal(summary.approved, 0);

  const tooSoon = await call('/api/affiliate/payouts', { method: 'POST', cookie: affiliate.cookie });
  assert.equal(tooSoon.status, 400);
  assert.match(tooSoon.data.message, /\$50/);

  // Move the commission past the 14-day hold and above the minimum, then request a payout.
  const conversion = db.data.affiliateEvents.find((event) => event.type === 'conversion' && event.code === code);
  conversion.at = new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString();
  conversion.commission = 60;

  const payout = await call('/api/affiliate/payouts', { method: 'POST', cookie: affiliate.cookie });
  assert.equal(payout.status, 201);
  assert.equal(payout.data.data.amount, 60);

  summary = (await call('/api/affiliate/summary', { cookie: affiliate.cookie })).data.data;
  assert.equal(summary.paidOut, 60);
  assert.equal(summary.available, 0);
});

test('a user cannot earn a commission from their own referral link', async () => {
  const self = await signup('self');
  const { code } = (await call('/api/affiliate/join', { method: 'POST', cookie: self.cookie })).data.data;

  // Simulate the user being attributed to their own code (for example, a second account created via a link).
  db.data.users.find((user) => user.email === self.email).referredBy = { code, at: new Date().toISOString() };
  await call('/api/subscription/card', { method: 'POST', body: { brand: 'Visa', last4: '4242', expiry: '12/30' }, cookie: self.cookie });
  await call('/api/subscription/plan', { method: 'POST', body: { planId: 'pro', cycle: 'monthly' }, cookie: self.cookie });

  const summary = (await call('/api/affiliate/summary', { cookie: self.cookie })).data.data;
  assert.equal(summary.conversions, 0);
});

test('contact and newsletter endpoints validate input', async () => {
  const badContact = await call('/api/contact', { method: 'POST', body: { name: 'A', email: 'nope', message: 'short' } });
  assert.equal(badContact.status, 400);
  assert.ok(badContact.data.fields.email);

  const contact = await call('/api/contact', {
    method: 'POST',
    body: { name: 'Ali Khan', email: 'ali@example.com', topic: 'Pricing', message: 'Do you offer annual discounts for teams?' },
  });
  assert.equal(contact.status, 201);

  const badNews = await call('/api/newsletter', { method: 'POST', body: { email: 'bad' } });
  assert.equal(badNews.status, 400);

  const news = await call('/api/newsletter', { method: 'POST', body: { email: 'news@example.com' } });
  assert.equal(news.status, 201);
});

test('unknown API routes return JSON 404', async () => {
  const res = await call('/api/does-not-exist');
  assert.equal(res.status, 404);
  assert.equal(res.data.error, 'not_found');
});
