import { createSeed, save } from './db.js';
save(createSeed());
console.log('Database reset with 36 profiles.');
