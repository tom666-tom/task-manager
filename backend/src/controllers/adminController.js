import { User } from '../models/userModel.js';
import { Task } from '../models/taskModel.js';

export const listUsers = (req, res) => res.json(User.findAll());
export const listTasks = (req, res) => res.json(Task.findAll());

export function deleteUser(req, res) {
  const id = Number(req.params.id);
  if (id === req.user.id) return res.status(400).json({ error: 'Cannot delete yourself' });
  return User.remove(id)
    ? res.status(204).end()
    : res.status(404).json({ error: 'User not found' });
}