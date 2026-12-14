import { User } from '../models/userModel.js';
import { Task } from '../models/taskModel.js';

export const listUsers = (req, res) => res.json(User.findAll());
export const listTasks = (req, res) => res.json(Task.findAll());

export function deleteUser(req, res) {
  const user = User.findById(Number(req.params.id));
  if (!user) return res.status(404).json({ error: 'User not found' });
  if (user.role === 'admin') {
    return res.status(403).json({ error: 'Admin accounts cannot be deleted' });
  }
  User.remove(user.id);
  return res.status(204).end();
}