import bcrypt from 'bcryptjs';
import { User } from '../models/userModel.js';
import { logger } from './logger.js';

export function seedAdmin() {
  if (User.findByUsername('admin')) return;
  const password = process.env.ADMIN_PASSWORD || 'admin123';
  User.create('admin', bcrypt.hashSync(password, 10), 'admin');
  logger.info('Default admin created');
}