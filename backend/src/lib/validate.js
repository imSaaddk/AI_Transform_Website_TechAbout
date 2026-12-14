import { HttpError } from './errors.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Returns a trimmed string capped at `max` characters, or '' for non-strings. */
export const clean = (value, max = 5000) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

/** Throws a 400 error listing every field whose rule returned a message. */
export function assertValid(errors) {
  const fields = Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
  if (Object.keys(fields).length > 0) {
    throw new HttpError(400, 'Please check the highlighted fields.', { code: 'validation_failed', fields });
  }
}

export const rules = {
  minLength: (min, message) => (value) => (value.length >= min ? '' : message),
  maxLength: (max, message) => (value) => (value.length <= max ? '' : message),
  oneOf: (allowed, message) => (value) => (allowed.includes(value) ? '' : message),
  email: (value) => (EMAIL_PATTERN.test(value) ? '' : 'Please enter a valid email address.'),
  password: (value) => {
    if (value.length < 8) return 'Password must be at least 8 characters.';
    if (value.length > 128) return 'Password must be 128 characters or fewer.';
    return /[A-Za-z]/.test(value) && /\d/.test(value) ? '' : 'Password must include at least one letter and one number.';
  },
};
