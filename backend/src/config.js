import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

const toNumber = (value, fallback) => {
  if (value === undefined || value === '') return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

/**
 * Builds the server configuration from environment variables.
 * `overrides` lets tests change individual values.
 */
export function buildConfig(env = process.env, overrides = {}) {
  const config = {
    port: toNumber(env.PORT, 4000),
    isProduction: env.NODE_ENV === 'production',
    // MongoDB connection string. When set, it is used instead of the JSON file.
    mongodbUri: env.MONGODB_URI || '',
    mongodbDb: env.MONGODB_DB || 'aitransform',
    dataFile: env.DATA_FILE || path.join(here, '..', 'data', 'db.json'),
    // Built website (vite build output). When present, the API also serves the website, so one service runs everything.
    staticDir: env.STATIC_DIR || path.join(here, '..', '..', 'dist'),
    siteUrl: (env.SITE_URL || 'http://localhost:5173').replace(/\/$/, ''),
    corsOrigin: env.CORS_ORIGIN || '',
    trustProxy: toNumber(env.TRUST_PROXY, 0),
    sessionDays: 1, // session length without "remember me"
    rememberDays: 30, // session length with "remember me"
    affiliate: {
      commissionRate: 0.2, // 20% of the first paid invoice
      attributionDays: 30, // a signup from a referral link credits the affiliate for this long
      holdDays: 14, // commissions stay pending for this many days
      minPayoutUsd: 50,
      clickDedupeHours: 24, // repeat clicks from the same visitor within this window are not counted
      blockSelfReferral: true,
    },
  };
  return { ...config, ...overrides };
}

export const config = buildConfig();
