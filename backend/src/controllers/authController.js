import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/userModel.js';

export async function register(req, res) {
  const { username, password } = req.body ?? {};
  if (typeof username !== 'string' || username.length < 3 ||
      typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ error: 'Username (3+) and password (8+) required' });
  }
  const hash = await bcrypt.hash(password, 10);
  if (User.findByUsername(username)) {
    return res.status(409).json({ error: 'Username taken' });
  }
  res.status(201).json(User.create(username, hash)); // role is always 'user'
}

export async function login(req, res) {
  const { username, password } = req.body ?? {};
  const user = typeof username === 'string' && User.findByUsername(username);
  if (!user || !(await bcrypt.compare(String(password), user.password_hash))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = jwt.sign(
    { userId: user.id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
  res.json({ token, username: user.username, role: user.role });
}