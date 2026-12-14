# Submission: aiTransform.com backend and server-side rate limiting

## What is delivered
- Node.js and Express 5 API in `src/` that serves the aiTransform.com website.
- Server-side rate limiting on every abuse-sensitive endpoint (`src/lib/policies.js`, `src/lib/rateLimit.js`).
- Frontend wired to the API (`src/utils/*Api.js`, `src/utils/http.js`), with the Vite dev proxy set to `/api`.
- Automated tests in `test/`.

## Rate limiting: how the requirements are met
| Requirement | Implementation |
| --- | --- |
| Enforced on the server, not in the browser | Limiters wrap each route in `src/routes/*.js`. Clearing browser storage does not bypass them. |
| Per-IP and per-account limits | IP for login (with email), register, contact, newsletter and click tracking. Account ID for tickets, plan changes, card updates and payouts. |
| HTTP 429 when exceeded | `rateLimit.js` returns 429 with a JSON body and a readable message. |
| `Retry-After` and `RateLimit-*` headers | Set on every limited response. |
| Limits match the frontend | Values in `policies.js` match `src/config/rateLimits.js`. |
| Failed logins are throttled | Login is limited to 5 attempts per 15 minutes per email and IP. |

## Tests
Run with `npm test` in `backend/`.
- Result: # pass 12 # fail 0 
- `test/rateLimit.test.mjs`: window limits, 429 with `Retry-After`, isolation between clients, window reset, store pruning.
- `test/api.test.mjs`: registration and sessions, login throttling, ticket ownership and limits, card data handling, paid-plan rules, affiliate commissions and payouts, self-referral block, input validation, JSON 404.

## How to run
1. `cd backend && npm install && npm start` (port 4000)
2. In the project root: `npm install && npm run dev` (port 5173, `/api` proxied to 4000)

## Known limitations
- Storage: MongoDB (set MONGODB_URI). Rate limit counters are in memory, so multiple server instances need a shared Redis store.
- Payments are simulated. Card numbers are rejected by the API; a real provider (for example Stripe) should tokenize them.
- No email delivery, password reset or admin console yet.
- The AI Vision and AI Code Generator pages still run locally.
