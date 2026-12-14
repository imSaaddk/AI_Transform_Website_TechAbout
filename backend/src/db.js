import fs from 'node:fs';
import path from 'node:path';

const EMPTY_DATA = () => ({
  users: [], // { id, name, email, passwordHash, createdAt, affiliate, referredBy, referralConverted, subscription }
  sessions: [], // { tokenHash, userId, expiresAt }
  tickets: [], // { id, userId, subject, category, priority, status, createdAt, updatedAt, messages }
  affiliateEvents: [], // { id, type: 'click' | 'signup' | 'conversion', code, at, ... }
  contacts: [],
  newsletter: [], // { email, subscribedAt }
  counters: { ticket: 1000, invoice: 1000 },
});

/**
 * Small JSON-file database. Data is loaded into memory and written back atomically
 * (write to a temp file, then rename). Suitable for a single server process and low traffic.
 * Replace with PostgreSQL or MongoDB before scaling out.
 * Pass `null` as the file for an in-memory database (tests).
 */
export function openDb(file) {
  let data = EMPTY_DATA();
  if (file && fs.existsSync(file)) {
    const stored = JSON.parse(fs.readFileSync(file, 'utf8'));
    data = { ...EMPTY_DATA(), ...stored, counters: { ...EMPTY_DATA().counters, ...stored.counters } };
  }

  const save = () => {
    if (!file) return;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
    fs.renameSync(tmp, file);
  };

  return { data, save };
}
