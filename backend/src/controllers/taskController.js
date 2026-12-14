import { Task } from '../models/taskModel.js';

const validTitle = (t) => typeof t === 'string' && t.trim().length > 0;
const notFound = (res) => res.status(404).json({ error: 'Task not found' });

export const list = (req, res) => res.json(Task.findAllByUser(req.user.id));

export function create(req, res) {
  const { title } = req.body ?? {};
  if (!validTitle(title)) return res.status(400).json({ error: 'Title required' });
  res.status(201).json(Task.create(req.user.id, title.trim()));
}

export function update(req, res) {
  const { title, done, starred } = req.body ?? {};
  const badFlag = (v) => v !== undefined && typeof v !== 'boolean';
  if ((title !== undefined && !validTitle(title)) || badFlag(done) || badFlag(starred)) {
    return res.status(400).json({ error: 'Invalid input' });
  }
  const task = Task.update(Number(req.params.id), req.user.id, { title: title?.trim(), done, starred });
  return task ? res.json(task) : notFound(res);
}

export const remove = (req, res) =>
  Task.remove(Number(req.params.id), req.user.id) ? res.status(204).end() : notFound(res);