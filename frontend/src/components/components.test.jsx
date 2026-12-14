import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import AuthForm from './AuthForm';
import TaskList from './TaskList';

// fake the backend so UI tests run on their own
const fakeApi = (body, status = 200) =>
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(body), { status })));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test('shows tasks from the API', async () => {
  fakeApi([{ id: 1, title: 'Write tests', done: false, starred: false, created_at: '2026-12-14 12:00:00' }]);
  render(<TaskList token="t" onExpired={() => {}} />);
  expect(await screen.findByText('Write tests')).toBeTruthy();
});

test('shows a login error', async () => {
  fakeApi({ error: 'Invalid credentials' }, 401);
  render(<AuthForm onLogin={() => {}} />);
  fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'alice' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrong-password' } });
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }));
  expect(await screen.findByText('Invalid credentials')).toBeTruthy();
});