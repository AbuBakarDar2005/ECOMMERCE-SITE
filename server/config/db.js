import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let memoryServer = null;

export async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/lumen_optics';
  const allowFallback = process.env.USE_IN_MEMORY_FALLBACK !== 'false';

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500,
    });
    console.log(`[DB] Connected to MongoDB at ${uri}`);
    return { mode: 'external', uri };
  } catch (err) {
    if (!allowFallback) {
      console.error('[DB] MongoDB connection failed:', err.message);
      throw err;
    }

    console.warn(`[DB] Local MongoDB unavailable (${err.message}). Starting MongoMemoryServer for seamless local development...`);
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const downloadDir = path.resolve(__dirname, '../.mongodb-binaries');
    memoryServer = await MongoMemoryServer.create({
      instance: { dbName: 'lumen_optics' },
      binary: { downloadDir },
    });
    const memUri = memoryServer.getUri();
    await mongoose.connect(memUri);
    console.log(`[DB] Connected to MongoMemoryServer at ${memUri}`);
    return { mode: 'memory', uri: memUri };
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
