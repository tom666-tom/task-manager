import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { User } from '../src/models/userModel.js';

const api = request(app);
const auth = (token) => ({ Authorization: `Bearer ${token}` });
const password = 'password123';
let alice, bob;

async function signUp(username) {
  await api.post('/api/auth/register').send({ username, password }).expect(201);
  const res = await api.post('/api/auth/login').send({ username, password }).expect(200);
  return res.body.token;
}

before(async () => {
  alice = await signUp('alice');
  bob = await signUp('bob');
});

test('health check responds', async () => {
  await api.get('/api/health').expect(200, { status: 'ok' });
});

test('tasks require login', async () => {
  await api.get('/api/tasks').expect(401);
});

test('registration cannot create an admin', async () => {
  const res = await api.post('/api/auth/register')
    .send({ username: 'mallory', password, role: 'admin' }).expect(201);
  assert.equal(res.body.role, 'user');
});

test('users only see and change their own tasks', async () => {
  const { body: task } = await api.post('/api/tasks').set(auth(alice)).send({ title: 'Secret' }).expect(201);
  await api.get('/api/tasks').set(auth(bob)).expect(200, []);
  await api.patch(`/api/tasks/${task.id}`).set(auth(bob)).send({ done: true }).expect(404);
  await api.delete(`/api/tasks/${task.id}`).set(auth(bob)).expect(404);
});

test('admin routes need the admin role', async () => {
  await api.get('/api/admin/users').set(auth(alice)).expect(403);
  User.setRole('alice', 'admin');
  await api.get('/api/admin/users').set(auth(alice)).expect(200);
});