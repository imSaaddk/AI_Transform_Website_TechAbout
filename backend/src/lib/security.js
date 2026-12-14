import crypto from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(crypto.scrypt);
const KEY_LENGTH = 64;

/** Hashes a password with scrypt and a random salt. Format: scrypt$<salt>$<hash>. */
export async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const key = await scrypt(password, salt, KEY_LENGTH);
  return `scrypt$${salt}$${key.toString('hex')}`;
}

/** Constant-time comparison against a stored scrypt hash. */
export async function verifyPassword(password, stored) {
  const [scheme, salt, hex] = String(stored ?? '').split('$');
  if (scheme !== 'scrypt' || !salt || !hex) return false;
  const expected = Buffer.from(hex, 'hex');
  const actual = await scrypt(password, salt, expected.length);
  return crypto.timingSafeEqual(expected, actual);
}

// Used when the email is unknown, so login takes the same time either way.
export const DUMMY_HASH = await hashPassword(crypto.randomBytes(16).toString('hex'));

export const newToken = () => crypto.randomBytes(32).toString('base64url');
export const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');
export const randomId = (prefix) => `${prefix}_${crypto.randomBytes(8).toString('hex')}`;
