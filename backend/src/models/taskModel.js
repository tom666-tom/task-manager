import db from '../config/db.js';

// SQLite stores booleans as 0/1
const toTask = (row) => row && { ...row, done: Boolean(row.done) };

export const Task = {
  findAllByUser(userId) {
    return db
      .prepare('SELECT * FROM tasks WHERE user_id = ? ORDER BY id')
      .all(userId)
      .map(toTask);
  },

  findById(id, userId) {
    return toTask(
      db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(id, userId)
    );
  },

  findAll() {
    return db
      .prepare(
        `SELECT tasks.*, users.username FROM tasks
         JOIN users ON users.id = tasks.user_id ORDER BY tasks.id`
      )
      .all()
      .map(toTask);
  },

  create(userId, title) {
    const { lastInsertRowid } = db
      .prepare('INSERT INTO tasks (user_id, title) VALUES (?, ?)')
      .run(userId, title);
    return this.findById(Number(lastInsertRowid), userId);
  },

  update(id, userId, { title, done }) {
    db.prepare(
      `UPDATE tasks SET title = COALESCE(?, title), done = COALESCE(?, done)
       WHERE id = ? AND user_id = ?`
    ).run(title ?? null, done === undefined ? null : Number(done), id, userId);
    return this.findById(id, userId);
  },

  remove(id, userId) {
    const { changes } = db
      .prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?')
      .run(id, userId);
    return changes > 0;
  },
};