import { useResource } from '../useResource';
import { toDate } from '../toDate';

export default function AdminPanel({ token, onExpired }) {
  const users = useResource('/admin/users', token, onExpired);
  const tasks = useResource('/admin/tasks', token, onExpired);

  async function remove(u) {
    if (!window.confirm(`Delete ${u.username} and their tasks?`)) return;
    if (await users.run(`/admin/users/${u.id}`, { method: 'DELETE' })) tasks.reload();
  }

  return (
    <>
      <h2>Users</h2>
      {users.error && <p role="alert">{users.error}</p>}
      <ul>
        {users.data.map((u) => (
          <li key={u.id}>
            {u.username} ({u.role})
            {u.role !== 'admin' && (
              <button className="link" onClick={() => remove(u)}>Delete</button>
            )}
          </li>
        ))}
      </ul>
      <h2>All tasks</h2>
      {tasks.error && <p role="alert">{tasks.error}</p>}
      <ul>
        {tasks.data.map((t) => (
          <li key={t.id} className={`task ${t.done ? 'done' : t.starred ? 'starred' : ''}`}>
            {t.starred ? '★ ' : ''}{t.title} ({t.username}, {toDate(t.created_at)})
          </li>
        ))}
      </ul>
    </>
  );
}