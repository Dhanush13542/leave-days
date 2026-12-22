const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/server');

let server;
let base;
before(async () => {
  server = createApp({ commit: 'a'.repeat(40) }).listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://localhost:${server.address().port}`;
});
after(() => server.close());

test('health tells which version is running', async () => {
  const res = await fetch(`${base}/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { success: true, commit: 'a'.repeat(40) });
  assert.equal((await fetch(`${base}/health/ready`)).status, 200);
});

test('the page loads with its security headers', async () => {
  const res = await fetch(base);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-security-policy'), /default-src 'self'/);
  assert.match(await res.text(), /<div id="root"/);
});

test('nothing outside public/ can be read, and nothing can be changed', async () => {
  for (const path of ['/package.json', '/../package.json', '/%2e%2e/package.json', '/src/server.js', '/nothing']) {
    assert.equal((await fetch(base + path)).status, 404, path);
  }
  assert.equal((await fetch(`${base}/health`, { method: 'POST' })).status, 405);
});

test('the API counts, and explains a wrong date', async () => {
  const ok = await fetch(`${base}/api/leave-days?from=2026-12-10&to=2026-12-13`);
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).data.leaveDays, 2);
  const bad = await fetch(`${base}/api/leave-days?from=2026-12-13&to=2026-12-10`);
  assert.equal(bad.status, 400);
  assert.deepEqual(await bad.json(), { success: false, message: 'The last day is before the first day.' });
});
