import { useState } from 'react';
import { api } from '../api';

export default function AuthForm({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [body, setBody] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const change = (e) => setBody({ ...body, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      if (isNew) await api('/auth/register', { method: 'POST', body });
      onLogin(await api('/auth/login', { method: 'POST', body }));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="stack" onSubmit={submit}>
      <h2>{isNew ? 'Create account' : 'Log in'}</h2>
      <label>Username<input name="username" value={body.username} onChange={change} required /></label>
      <label>Password<input name="password" type="password" value={body.password} onChange={change} required /></label>
      {error && <p role="alert">{error}</p>}
      <button className="primary">{isNew ? 'Create account' : 'Log in'}</button>
      <button type="button" className="link" onClick={() => setIsNew(!isNew)}>
        {isNew ? 'I already have an account' : 'Create a new account'}
      </button>
    </form>
  );
}