import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { authRouter } from './routes/auth.js';
import { publicRouter } from './routes/public.js';
import { ticketsRouter } from './routes/tickets.js';
import { subscriptionRouter } from './routes/subscription.js';
import { affiliateRouter } from './routes/affiliate.js';
import { HttpError } from './lib/errors.js';
import { createLimiters } from './lib/policies.js';
import { loadUser } from './middleware/session.js';

/**
 * Builds the Express application.
 * @param {object} options
 * @param {object} options.db database from openDb()
 * @param {object} options.config from buildConfig()
 * @param {object} [options.limiters] rate limiters from createLimiters()
 */
export function createApp({ db, config, limiters = createLimiters() }) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy);

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  if (config.corsOrigin) {
    app.use((req, res, next) => {
      res.setHeader('Access-Control-Allow-Origin', config.corsOrigin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
      if (req.method === 'OPTIONS') return res.sendStatus(204);
      return next();
    });
  }

  // Only JSON bodies are parsed. Cross-site HTML forms cannot send JSON, which limits CSRF risk.
  app.use(express.json({ limit: '16kb' }));
  app.use(loadUser(db));

  app.get('/api/health', (req, res) => res.json({ ok: true }));
  app.use('/api/auth', authRouter({ db, config, limiters }));
  app.use('/api', publicRouter({ db, limiters }));
  app.use('/api/support/tickets', ticketsRouter({ db, limiters }));
  app.use('/api/subscription', subscriptionRouter({ db, config, limiters }));
  app.use('/api/affiliate', affiliateRouter({ db, config, limiters }));

  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'not_found', message: 'This endpoint does not exist.' });
  });

  // Serve the built website and fall back to index.html so client-side routes (e.g. /login) load on refresh.
  const indexFile = path.join(config.staticDir, 'index.html');
  if (fs.existsSync(indexFile)) {
    app.use(express.static(config.staticDir, { maxAge: '1h', index: 'index.html' }));
    app.get(/^(?!\/api\/).*/, (req, res) => res.sendFile(indexFile));
  }

  // Error handler: keep messages user-friendly and never leak stack traces to clients.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof HttpError) {
      return res.status(err.status).json({
        error: err.code,
        message: err.message,
        ...(err.fields ? { fields: err.fields } : {}),
      });
    }
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'invalid_json', message: 'The request body is not valid JSON.' });
    }
    if (err.type === 'entity.too.large') {
      return res.status(413).json({ error: 'payload_too_large', message: 'The request is too large.' });
    }
    console.error(err);
    return res.status(500).json({ error: 'server_error', message: 'Something went wrong. Please try again.' });
  });

  return app;
}
