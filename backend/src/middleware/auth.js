import jwt from 'jsonwebtoken';
import { User } from '../models/userModel.js';

export function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = User.findById(payload.userId);
    if (!user || user.username !== payload.username) throw new Error('Unknown user');
    req.user = user;
  } catch {
    return res.status(401).json({ error: 'Please log in' });
  }
  next();
}

export const requireRole = (role) => (req, res, next) =>
  req.user.role === role ? next() : res.status(403).json({ error: 'Forbidden' });