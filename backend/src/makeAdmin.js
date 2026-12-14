import { User } from './models/userModel.js';

console.log('所有用户:', User.findAll()); 
const username = process.argv[2];
console.log(User.setRole(username, 'admin') ? `${username} is now admin` : 'User not found');