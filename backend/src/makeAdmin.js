import { User } from './models/userModel.js';

const username = process.argv[2];
console.log(User.setRole(username, 'admin') ? `${username} is now admin` : 'User not found');