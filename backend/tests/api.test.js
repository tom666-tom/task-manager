import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { User } from '../src/models/userModel.js';
import { seedAdmin } from '../src/config/seed.js';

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

test('default admin can log in', async () => {
  seedAdmin();
  const res = await api.post('/api/auth/login')
    .send({ username: 'admin', password: 'admin123' }).expect(200);
  assert.equal(res.body.role, 'admin');
});

test('tasks are ordered: starred, normal, completed', async () => {
  const carol = await signUp('carol');
  const add = async (title) =>
    (await api.post('/api/tasks').set(auth(carol)).send({ title }).expect(201)).body;
  const a = await add('starred');
  const b = await add('completed');
  await add('normal');
  await api.patch(`/api/tasks/${a.id}`).set(auth(carol)).send({ starred: true }).expect(200);
  await api.patch(`/api/tasks/${b.id}`).set(auth(carol)).send({ done: true }).expect(200);
  const { body } = await api.get('/api/tasks').set(auth(carol)).expect(200);
  assert.deepEqual(body.map((t) => t.title), ['starred', 'normal', 'completed']);
});

test('admin accounts cannot be deleted', async () => {
  User.setRole('alice', 'admin');
  const { id } = User.findByUsername('alice');
  await api.delete(`/api/admin/users/${id}`).set(auth(alice)).expect(403);
  assert.ok(User.findById(id));
});