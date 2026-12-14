/**
 * API layer for the public forms and accounts. Calls the aiTransform backend (backend/ folder).
 * Each limited function is also checked by the client rate limiter (src/utils/apiClient.js) to give
 * instant feedback. The server enforces the same limits and is the real protection.
 */
import { getActiveAttribution } from './affiliateStore';
import { withRateLimit } from './apiClient';
import { request } from './http';
import { setSignedInUser } from './authState';

export const submitContactForm = withRateLimit(
  'contact',
  (data) => request('/contact', { method: 'POST', body: data }),
  (data) => data.email
);

export const subscribeToNewsletter = withRateLimit(
  'newsletter',
  (email) => request('/newsletter', { method: 'POST', body: { email } }),
  (email) => email
);

export const loginUser = withRateLimit(
  'login',
  ({ email, password, remember }) =>
    request('/auth/login', { method: 'POST', body: { email, password, remember } }).then((result) => {
      setSignedInUser(result.user);
      return result;
    }),
  ({ email }) => email
);

export const registerUser = withRateLimit(
  'register',
  ({ name, email, password }) =>
    request('/auth/register', {
      method: 'POST',
      // Credit the referral (if any) to the affiliate who sent this visitor.
      body: { name, email, password, referralCode: getActiveAttribution()?.code },
    }).then((result) => {
      setSignedInUser(result.user);
      return result;
    }),
  ({ email }) => email
);
