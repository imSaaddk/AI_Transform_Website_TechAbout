import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { buildConfig } from '../src/config.js';
import { openDb } from '../src/db.js';
import { createLimiters } from '../src/lib/policies.js';
import { MemoryStore } from '../src/lib/rateLimit.js';

// Runs only when TEST_MONGODB_URI is set. Checks that data survives a restart.
const uri = process.env.TEST_MONGODB_URI;
const dbName = `aitransform_persist_${Date.now()}`;
const config = buildConfig({}, {});
const limiters = createLimiters({ store: new MemoryStore(), overrides: { register: 1000 } });

test('users, sessions and counters are saved to MongoDB and reloaded after a restart', { skip: !uri }, async () => {
  const first = await openDb({ uri, dbName });
  const server = createApp({ db: first, config, limiters }).listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;

  const register = await fetch(`${base}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Persist Test', email: 'persist@example.com', password: 'secret123' }),
  });
  assert.equal(register.status, 201);
  const cookie = register.headers.get('set-cookie').split(';')[0];

  const ticket = await fetch(`${base}/api/support/tickets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ subject: 'Persistence check', category: 'Other', priority: 'low', message: 'Does this survive a restart?' }),
  });
  assert.equal(ticket.status, 201);
  const ticketId = (await ticket.json()).data.id;

  await first.save();
  await first.close();
  server.close();

  // Reopen the same database, as after a server restart.
  const second = await openDb({ uri, dbName });
  try {
    const user = second.data.users.find((u) => u.email === 'persist@example.com');
    assert.ok(user, 'user should be reloaded');
    assert.equal(second.data.sessions.length, 1);
    assert.ok(second.data.tickets.some((t) => t.id === ticketId), 'ticket should be reloaded');
    assert.ok(second.data.counters.ticket > 1000, 'ticket counter should continue from the saved value');
  } finally {
    await second.destroy();
  }
});
