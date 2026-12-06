import dotenv from 'dotenv';
import { connectDB, disconnectDB } from './config/db.js';
import { ensureSeedData } from './data/seedData.js';

dotenv.config();

async function run() {
  try {
    await connectDB();
    const res = await ensureSeedData({ force: true });
    console.log('[Seed] Complete:', res);
    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error('[Seed] Failed:', err);
    process.exit(1);
  }
}

run();
