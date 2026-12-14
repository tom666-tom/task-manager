import { useState } from 'react';
import { useResource } from '../useResource';

export default function TaskList({ token, onExpired }) {
  const { data, error, run } = useResource('/tasks', token, onExpired);
  const [title, setTitle] = useState('');

  async function add(e) {
    e.preventDefault();
    if (await run('/tasks', { method: 'POST', body: { title } })) setTitle('');
  }

  return (
    <>
      <h2>My tasks</h2>
      <form className="row" onSubmit={add}>
        <input aria-label="New task" placeholder="Task Title" value={title}
          onChange={(e) => setTitle(e.target.value)} required />
        <button className="primary">Add task</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {data.length === 0 && <p>No tasks yet. Add your first one above.</p>}
      <ul>
        {data.map((t) => (
          <li key={t.id}>
            <label className={t.done ? 'done' : ''}>
              <input type="checkbox" checked={t.done}
                onChange={() => run(`/tasks/${t.id}`, { method: 'PATCH', body: { done: !t.done } })} />
              {t.title}
            </label>
            <button className="link" onClick={() => run(`/tasks/${t.id}`, { method: 'DELETE' })}>Delete</button>
          </li>
        ))}
      </ul>
    </>
  );
}