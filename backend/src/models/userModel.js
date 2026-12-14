import db from '../config/db.js';

export const User = {
  create(username, passwordHash, role = 'user') {
    const { lastInsertRowid } = db
      .prepare('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)')
      .run(username, passwordHash, role);
    return { id: Number(lastInsertRowid), username, role };
  },

  findById(id) {
    return db.prepare('SELECT id, username, role FROM users WHERE id = ?').get(id);
  },

  findByUsername(username) {
    return db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  },

  findAll() {
    // never return password hashes
    return db.prepare('SELECT id, username, role, created_at FROM users ORDER BY id').all();
  },

  setRole(username, role) {
    return db.prepare('UPDATE users SET role = ? WHERE username = ?').run(role, username).changes > 0;
  },

  remove(id) {
    return db.prepare('DELETE FROM users WHERE id = ?').run(id).changes > 0;
  },
};