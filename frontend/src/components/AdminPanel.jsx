import { useResource } from '../useResource';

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
            <button className="link" onClick={() => remove(u)}>Delete</button>
          </li>
        ))}
      </ul>
      <h2>All tasks</h2>
      <ul>
        {tasks.data.map((t) => (
          <li key={t.id} className={t.done ? 'done' : ''}>{t.title} ({t.username})</li>
        ))}
      </ul>
    </>
  );
}