import { HttpError } from '../lib/errors.js';
import { parseCookies } from '../lib/cookies.js';
import { hashToken } from '../lib/security.js';

export const SESSION_COOKIE = 'sid';

/** Sets req.user when a valid session cookie is present. Never rejects by itself. */
export function loadUser(db) {
  return (req, res, next) => {
    const token = parseCookies(req.headers.cookie)[SESSION_COOKIE];
    if (token) {
      const tokenHash = hashToken(token);
      const session = db.data.sessions.find((item) => item.tokenHash === tokenHash);
      if (session && session.expiresAt > Date.now()) {
        req.user = db.data.users.find((user) => user.id === session.userId);
      }
    }
    next();
  };
}

export function requireAuth(req, res, next) {
  if (!req.user) {
    return next(new HttpError(401, 'Please log in to continue.', { code: 'unauthenticated' }));
  }
  return next();
}
