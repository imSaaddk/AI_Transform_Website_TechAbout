import { createRateLimiter, MemoryStore, ipKey } from '../src/lib/rateLimit.js';

let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS' : 'FAIL') + ' - ' + msg); if (!cond) fails++; };

// Minimal response double that records headers and status.
const fakeRes = () => ({
  headers: {}, statusCode: 200, body: null,
  setHeader(k, v) { this.headers[k] = v; },
  end(b) { this.body = b; },
});

let clock = 1_000_000;
const now = () => clock;
const limiter = createRateLimiter({
  name: 'test', max: 3, windowMs: 60_000,
  keyGenerator: (req) => req.ip, now, store: new MemoryStore(),
});

const run = async (ip) => {
  const res = fakeRes();
  let nextCalled = false;
  await limiter({ ip }, res, () => { nextCalled = true; });
  return { res, nextCalled };
};

// 1-3 allowed, headers show remaining count
for (let i = 1; i <= 3; i++) {
  const { res, nextCalled } = await run('10.0.0.1');
  ok(nextCalled && res.statusCode === 200, `request ${i} allowed`);
  ok(res.headers['RateLimit-Remaining'] === String(3 - i), `request ${i} remaining header = ${3 - i}`);
}

// 4th blocked with 429 and Retry-After
const blocked = await run('10.0.0.1');
ok(!blocked.nextCalled, '4th request not passed to handler');
ok(blocked.res.statusCode === 429, '4th request returns 429');
ok(blocked.res.headers['Retry-After'] === '60', 'Retry-After = 60 seconds');
ok(JSON.parse(blocked.res.body).error === 'rate_limited', '429 body has error code');

// Different client is unaffected
const other = await run('10.0.0.2');
ok(other.nextCalled, 'another IP is not affected');

// After the window passes, the first client is allowed again
clock += 60_001;
const after = await run('10.0.0.1');
ok(after.nextCalled && after.res.statusCode === 200, 'client allowed again after the window');

// Store prunes expired entries when it grows beyond its size
const small = new MemoryStore({ maxEntries: 2 });
small.hit('a', 1000, 0); small.hit('b', 1000, 0); small.hit('c', 1000, 5000);
ok(small.entries.size <= 2, 'expired entries pruned when store exceeds its size');

// Config validation
let threw = false;
try { createRateLimiter({ name: 'x' }); } catch { threw = true; }
ok(threw, 'missing configuration is rejected');

ok(ipKey({ socket: { remoteAddress: '1.2.3.4' } }) === '1.2.3.4', 'ipKey falls back to socket address');

console.log(fails === 0 ? 'ALL PASSED' : fails + ' FAILED');
process.exit(fails ? 1 : 0);
