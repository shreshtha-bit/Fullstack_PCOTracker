import 'dotenv/config';
import { connectDB, disconnectDB } from './config/db.js';
import { ensureDemoUserWithData } from './seedData.js';

async function runSeed() {
  try {
    await connectDB();
    const user = await ensureDemoUserWithData();
    console.log(`Seeded PCO Tracker MongoDB demo user: ${user.email} (password: pcosync123)`);
  } finally {
    await disconnectDB();
  }
}

runSeed();

