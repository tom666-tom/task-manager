import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { setTimeout as sleep } from 'node:timers/promises';

const BASE = process.env.BASE_URL || 'http://localhost:8080';

const call = (path, { token, body } = {}) =>
  fetch(BASE + path, {
    method: body ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });

before(async () => {
  for (let i = 0; i < 30; i++) {
    const res = await call('/api/health').catch(() => null);
    if (res?.ok) return;
    await sleep(1000);
  }
  throw new Error('App did not become ready');
});

test('Nginx serves the React app', async () => {
  const res = await call('/');
  assert.equal(res.status, 200);
  assert.match(await res.text(), /id="root"/);
});

test('register, log in and create a task', async () => {
  const user = { username: `ci-${Date.now()}`, password: 'password123' };
  assert.equal((await call('/api/auth/register', { body: user })).status, 201);
  const { token } = await (await call('/api/auth/login', { body: user })).json();
  assert.equal((await call('/api/tasks', { token, body: { title: 'Smoke' } })).status, 201);
  const tasks = await (await call('/api/tasks', { token })).json();
  assert.deepEqual(tasks.map((t) => t.title), ['Smoke']);
});