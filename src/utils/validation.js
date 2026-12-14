const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/*
 * Rule factories. Each returns a validator `(value, allValues) => errorMessage | ''`.
 * Rules other than `required` pass on empty values so messages don't stack.
 */

export const required = (message) => (value) => {
  if (typeof value === 'boolean') return value ? '' : message;
  return String(value ?? '').trim() ? '' : message;
};

export const email =
  (message = 'Please enter a valid email address.') =>
  (value) =>
    !value || EMAIL_PATTERN.test(String(value).trim()) ? '' : message;

export const minLength = (min, message) => (value) =>
  !value || String(value).trim().length >= min ? '' : message;

export const maxLength = (max, message) => (value) =>
  !value || String(value).trim().length <= max ? '' : message;

export const strongPassword =
  (message = 'Password must include at least one letter and one number.') =>
  (value) =>
    !value || (/[A-Za-z]/.test(value) && /\d/.test(value)) ? '' : message;

export const matchesField = (field, message) => (value, values) =>
  !value || value === values[field] ? '' : message;

/** Validate a single email value (used by the newsletter form). */
export function validateEmail(value) {
  return required('Please enter your email address.')(value) || email()(value);
}

/**
 * Run a schema of rules against form values.
 * @param {Record<string, any>} values
 * @param {Record<string, Function[]>} schema
 * @returns {Record<string, string>} map of field -> first error message
 */
export function validate(values, schema) {
  const errors = {};
  Object.entries(schema).forEach(([field, rules]) => {
    for (const rule of rules) {
      const message = rule(values[field], values);
      if (message) {
        errors[field] = message;
        break;
      }
    }
  });
  return errors;
}

/** Simple 0–4 password strength score for the signup meter. */
export function getPasswordStrength(password = '') {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];
  return { score, label: labels[score] };
}
