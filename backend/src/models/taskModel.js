import db from '../config/db.js';

// SQLite stores booleans as 0/1
const toTask = (row) => row && { ...row, done: Boolean(row.done), starred: Boolean(row.starred) };

// starred, then normal, then completed; newest first in each group
const ORDER = `ORDER BY tasks.done, (tasks.starred AND NOT tasks.done) DESC,
  tasks.created_at DESC, tasks.id DESC`;

export const Task = {
  findAllByUser(userId) {
    return db
      .prepare(`SELECT * FROM tasks WHERE user_id = ? ${ORDER}`)
      .all(userId)
      .map(toTask);
  },

  findAll() {
    return db
      .prepare(
        `SELECT tasks.*, users.username FROM tasks
         JOIN users ON users.id = tasks.user_id ${ORDER}`
      )
      .all()
      .map(toTask);
  },

  findById(id, userId) {
    return toTask(
      db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(id, userId)
    );
  },

  create(userId, title) {
    const { lastInsertRowid } = db
      .prepare('INSERT INTO tasks (user_id, title) VALUES (?, ?)')
      .run(userId, title);
    return this.findById(Number(lastInsertRowid), userId);
  },

  update(id, userId, { title, done, starred }) {
    const flag = (v) => (v === undefined ? null : Number(v));
    db.prepare(
      `UPDATE tasks SET title = COALESCE(?, title), done = COALESCE(?, done),
       starred = COALESCE(?, starred) WHERE id = ? AND user_id = ?`
    ).run(title ?? null, flag(done), flag(starred), id, userId);
    return this.findById(id, userId);
  },

  remove(id, userId) {
    const { changes } = db
      .prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?')
      .run(id, userId);
    return changes > 0;
  },
};