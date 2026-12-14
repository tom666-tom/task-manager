import app from './app.js';
import { seedAdmin } from './config/seed.js';

seedAdmin();

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API listening on port ${PORT}`));