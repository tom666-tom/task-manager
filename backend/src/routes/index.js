import { Router } from 'express';
import * as auth from '../controllers/authController.js';
import * as tasks from '../controllers/taskController.js';
import * as admin from '../controllers/adminController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.post('/auth/register', auth.register);
router.post('/auth/login', auth.login);

router.get('/tasks', requireAuth, tasks.list);
router.post('/tasks', requireAuth, tasks.create);
router.patch('/tasks/:id', requireAuth, tasks.update);
router.delete('/tasks/:id', requireAuth, tasks.remove);

router.get('/admin/users', requireAuth, requireRole('admin'), admin.listUsers);
router.get('/admin/tasks', requireAuth, requireRole('admin'), admin.listTasks);
router.delete('/admin/users/:id', requireAuth, requireRole('admin'), admin.deleteUser);

export default router;