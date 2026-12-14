import express from 'express';
import { serializeCookie, parseCookies } from '../lib/cookies.js';
import { HttpError } from '../lib/errors.js';
import { findAffiliateByCode, normalizeCode } from '../lib/affiliate.js';
import { defaultSubscription } from '../lib/catalog.js';
import { assertValid, clean, rules } from '../lib/validate.js';
import { DUMMY_HASH, hashPassword, hashToken, newToken, randomId, verifyPassword } from '../lib/security.js';
import { requireAuth, SESSION_COOKIE } from '../middleware/session.js';

const DAY_SECONDS = 24 * 60 * 60;

export const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email });

function startSession(db, res, user, config, { remember = false }) {
  const days = remember ? config.rememberDays : config.sessionDays;
  const token = newToken();
  const now = Date.now();
  db.data.sessions = db.data.sessions.filter((session) => session.expiresAt > now);
  db.data.sessions.push({ tokenHash: hashToken(token), userId: user.id, expiresAt: now + days * DAY_SECONDS * 1000 });
  res.append(
    'Set-Cookie',
    serializeCookie(SESSION_COOKIE, token, { maxAgeSeconds: days * DAY_SECONDS, secure: config.isProduction })
  );
}

export function authRouter({ db, config, limiters }) {
  const router = express.Router();

  router.post('/register', limiters.register, async (req, res) => {
    const body = req.body ?? {};
    const name = clean(body.name, 80);
    const email = clean(body.email, 254).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    assertValid({
      name: rules.minLength(2, 'Name must be at least 2 characters.')(name),
      email: rules.email(email),
      password: rules.password(password),
    });

    // Hash before the duplicate check so the check and the insert run without an await in between.
    const passwordHash = await hashPassword(password);
    if (db.data.users.some((user) => user.email === email)) {
      throw new HttpError(409, 'An account with this email already exists. Please log in instead.', { code: 'email_taken' });
    }

    const now = new Date().toISOString();
    const user = {
      id: randomId('usr'),
      name,
      email,
      passwordHash,
      createdAt: now,
      affiliate: null,
      referredBy: null,
      referralConverted: false,
      subscription: defaultSubscription(),
    };

    const referrer = findAffiliateByCode(db, normalizeCode(body.referralCode));
    if (referrer) {
      user.referredBy = { code: referrer.affiliate.code, at: now };
      db.data.affiliateEvents.push({ id: randomId('evt'), type: 'signup', code: referrer.affiliate.code, at: now });
    }

    db.data.users.push(user);
    startSession(db, res, user, config, { remember: false });
    db.save();
    res.status(201).json({ ok: true, user: publicUser(user) });
  });

  router.post('/login', limiters.login, async (req, res) => {
    const body = req.body ?? {};
    const email = clean(body.email, 254).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const user = db.data.users.find((item) => item.email === email);
    const valid = await verifyPassword(password, user ? user.passwordHash : DUMMY_HASH);
    if (!user || !valid) {
      throw new HttpError(401, 'Email or password is incorrect.', { code: 'invalid_credentials' });
    }

    startSession(db, res, user, config, { remember: body.remember === true });
    db.save();
    res.json({ ok: true, user: publicUser(user) });
  });

  router.post('/logout', (req, res) => {
    const token = parseCookies(req.headers.cookie)[SESSION_COOKIE];
    if (token) {
      const tokenHash = hashToken(token);
      db.data.sessions = db.data.sessions.filter((session) => session.tokenHash !== tokenHash);
      db.save();
    }
    res.append('Set-Cookie', serializeCookie(SESSION_COOKIE, '', { maxAgeSeconds: 0, secure: config.isProduction }));
    res.json({ ok: true });
  });

  router.get('/me', requireAuth, (req, res) => {
    res.json({ ok: true, user: publicUser(req.user) });
  });

  return router;
}
