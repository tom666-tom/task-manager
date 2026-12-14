import { useState } from 'react';
import AuthForm from './components/AuthForm';
import TaskList from './components/TaskList';
import AdminPanel from './components/AdminPanel';

export default function App() {
  const [session, setSession] = useState(() => JSON.parse(sessionStorage.getItem('session')));
  const [page, setPage] = useState('tasks');

  function login(s) {
    sessionStorage.setItem('session', JSON.stringify(s));
    setSession(s);
  }
  function logout() {
    sessionStorage.removeItem('session');
    setSession(null);
    setPage('tasks');
  }
  const tab = (name, label) => (
    <button className={page === name ? 'active' : ''} onClick={() => setPage(name)}>{label}</button>
  );

  return (
    <>
      <header>
        <strong>Tasks Manager</strong>
        {session && (
          <nav>
            {tab('tasks', 'My tasks')}
            {session.role === 'admin' && tab('admin', 'Admin')}
            <button onClick={logout}>Log out</button>
          </nav>
        )}
      </header>
      <div className="hero">
        <h1>{session ? `Welcome, ${session.username}` : 'Power through your day'}</h1>
        <p>Plan your work, track it and get it done.</p>
      </div>
      <main>
        {!session ? <AuthForm onLogin={login} />
          : page === 'admin' ? <AdminPanel token={session.token} onExpired={logout} />
          : <TaskList token={session.token} onExpired={logout} />}
      </main>
    </>
  );
}