import { useState } from 'react';
import { useResource } from '../useResource';
import { toDate } from '../toDate';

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
        {data.map((t) => {
          const patch = (body) => run(`/tasks/${t.id}`, { method: 'PATCH', body });
          return (
            <li key={t.id} className={`task ${t.done ? 'done' : t.starred ? 'starred' : ''}`}>
              <label>
                <input type="checkbox" checked={t.done} onChange={() => patch({ done: !t.done })} />
                <span>{t.title}<small>Created on {toDate(t.created_at)}</small></span>
              </label>
              <button className="star" aria-label="Star task" aria-pressed={t.starred}
                onClick={() => patch({ starred: !t.starred })}>
                {t.starred ? '★' : '☆'}
              </button>
              <button className="link" onClick={() => run(`/tasks/${t.id}`, { method: 'DELETE' })}>Delete</button>
            </li>
          );
        })}
      </ul>
    </>
  );
}