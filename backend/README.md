# aiTransform.com backend

Node.js and Express API for the aiTransform.com website. It handles accounts and sessions, contact and
newsletter forms, support tickets, subscriptions, the affiliate program, and server-side rate limiting.

## Quick start

```bash
cd backend
cp .env.example .env        # optional: edit values
npm install
npm test                    # runs the API and rate limit tests
npm start                   # http://localhost:4000
```

In a second terminal, start the website from the project root with `npm run dev`. Vite forwards `/api`
requests to port 4000 (see `vite.config.js`), so the frontend and backend work together without CORS setup.

## Requirements

- Node.js 20 or newer
- The only runtime dependency is `express` 5

## Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `4000` | Port the API listens on |
| `NODE_ENV` | `development` | Set to `production` to mark cookies `Secure` |
| `SITE_URL` | `http://localhost:5173` | Public website URL, used to build affiliate links |
| `CORS_ORIGIN` | empty | Only needed when the frontend is served from another origin |
| `TRUST_PROXY` | `0` | Number of proxies in front of the API. Use `1` behind Nginx, a load balancer or a PaaS |
| `MONGODB_URI` | empty | MongoDB connection string. Required in production |
| `MONGODB_DB` | `aitransform` | Database name inside the MongoDB cluster |
| `DATA_FILE` | `data/db.json` | JSON file, used only when `MONGODB_URI` is empty (local development) |

Set `TRUST_PROXY` correctly. If it is `1` and the API is exposed directly, clients can fake their IP
address and bypass IP-based rate limits. If it is `0` behind a proxy, every user appears to share one IP.

## API

All responses are JSON. Errors look like `{ "error": "code", "message": "Readable text", "fields": { ... } }`
(`fields` appears on validation errors). Authenticated routes use an HttpOnly `sid` session cookie.

| Method | Path | Auth | Rate limit | Purpose |
| --- | --- | --- | --- | --- |
| GET | `/api/health` | no | none | Health check |
| POST | `/api/auth/register` | no | 3 per hour per IP | Create an account. Accepts optional `referralCode` |
| POST | `/api/auth/login` | no | 5 per 15 min per email and IP | Log in. `remember: true` keeps the session 30 days |
| POST | `/api/auth/logout` | no | none | End the session |
| GET | `/api/auth/me` | yes | none | Current user |
| POST | `/api/contact` | no | 3 per 10 min per IP | Contact form |
| POST | `/api/newsletter` | no | 5 per hour per IP | Newsletter signup |
| GET | `/api/support/tickets` | yes | none | List own tickets with counts |
| POST | `/api/support/tickets` | yes | 5 per hour per account | Open a ticket (max 5 open at once) |
| GET | `/api/support/tickets/:id` | yes | none | Read one of own tickets |
| POST | `/api/support/tickets/:id/replies` | yes | 10 per 10 min per account | Reply to a ticket |
| POST | `/api/support/tickets/:id/status` | yes | none | Change status: `resolved`, `closed` or `open` |
| GET | `/api/subscription` | yes | none | Current plan, invoices and card summary |
| POST | `/api/subscription/plan` | yes | 5 per hour per account | Change plan: `{ planId, cycle }` |
| POST | `/api/subscription/cancel` | yes | 5 per hour per account | Cancel at period end |
| POST | `/api/subscription/resume` | yes | 5 per hour per account | Undo a pending cancellation |
| POST | `/api/subscription/card` | yes | 5 per hour per account | Save `{ brand, last4, expiry }` only |
| GET | `/api/affiliate/summary` | yes | none | Affiliate dashboard data |
| POST | `/api/affiliate/join` | yes | none | Join the program and receive a referral code |
| POST | `/api/affiliate/clicks` | no | 60 per 10 min per IP | Record a visit from `?ref=CODE` |
| POST | `/api/affiliate/payouts` | yes | 3 per day per account | Request a payout above the minimum |

Rate limits return HTTP 429 with `Retry-After` and `RateLimit-*` headers.

## Business rules (match the frontend)

- **Affiliates:** 20% commission on the first paid invoice of a referred customer. Commissions are pending for
  14 days, then approved. The minimum payout is $50 of approved earnings. A referral is credited for 30 days
  after signup. Repeat clicks from one visitor within 24 hours count once. Self-referrals are blocked.
- **Plans:** Free, Pro ($19 monthly or $15 per month billed annually) and Enterprise (sales-led, not self-serve).
  Paid plans need a saved payment method.
- **Support:** Tickets belong to the account that opened them. Closed tickets must be reopened before replying.
- **Passwords:** At least 8 characters with a letter and a number. Stored as scrypt hashes.

Prices and categories live in `src/lib/catalog.js` and the affiliate settings in `src/config.js`. Keep them in
sync with `src/data/pricing.js`, `src/config/support.js` and `src/config/affiliate.js` in the frontend.

## Project layout

```
src/
  server.js          entry point (listens, handles shutdown)
  app.js             Express app: middleware, routes, error handling
  config.js          environment-based settings
  db.js              JSON-file database with atomic writes
  middleware/        session cookie loading and requireAuth
  routes/            auth, public (contact, newsletter), tickets, subscription, affiliate
  lib/               catalog, validation, security (scrypt, tokens), cookies, affiliate logic,
                     rate limiter and policies
test/
  api.test.mjs       end-to-end API tests (in-memory database)
  rateLimit.test.mjs unit tests for the rate limiter
```

## Database

Data is stored in MongoDB when `MONGODB_URI` is set. Collections: `users`, `sessions`, `tickets`,
`affiliate_events`, `contacts`, `newsletter`, and `meta` (ticket and invoice counters). The API keeps a copy in
memory and writes only changed documents. Writes happen in order, and a failed write is retried on the next save.

Run `TEST_MONGODB_URI=mongodb://127.0.0.1:27017 npm test` to run the whole test suite against MongoDB,
including the restart test.

## Going to production

1. **Database:** MongoDB is configured. Use an Atlas cluster with a dedicated database user, and allow only the hosting provider's IP range (or 0.0.0.0/0 for free hosts that have no fixed IPs).
2. **Rate limits across instances:** replace `MemoryStore` with a Redis-backed store (`INCR` plus `PEXPIRE`).
3. **Payments:** connect Stripe (or another provider). Use Stripe Elements or Checkout so card numbers never reach
   this server, and handle webhooks to confirm invoices. The `/subscription/card` endpoint already refuses a
   `cardNumber` field.
4. **Email:** send confirmations for signups, ticket replies and payouts, and add password reset.
5. **Login protection:** add CAPTCHA or lockouts after repeated failures, on top of the rate limit.
6. **Admin tools:** staff replies to tickets, payout approval, and newsletter export.
7. **AI tools:** the AI Vision and AI Code Generator pages still run locally. Add `/api/vision/chat` and
   `/api/code/generate` routes that call your model provider, keep the API key on the server, and limit usage per account.
8. **Security headers and HTTPS:** serve the API behind HTTPS and set `NODE_ENV=production`.
9. **Logging and monitoring:** log 429 and 5xx responses, and review abuse patterns.
