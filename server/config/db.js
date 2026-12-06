import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let memoryServer = null;
let cachedConnectionPromise = globalThis.__lumenMongoosePromise || null;

export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return { mode: 'cached' };
  }

  if (cachedConnectionPromise) {
    return cachedConnectionPromise;
  }

  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/lumen_optics';
  const isVercel = Boolean(process.env.VERCEL);
  const allowFallback = !isVercel && process.env.USE_IN_MEMORY_FALLBACK !== 'false';

  cachedConnectionPromise = (async () => {
    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: isVercel ? 5000 : 2500,
      });
      console.log(`[DB] Connected to MongoDB`);
      return { mode: 'external', uri };
    } catch (err) {
      if (!allowFallback) {
        cachedConnectionPromise = null;
        globalThis.__lumenMongoosePromise = null;
        if (isVercel && !process.env.MONGODB_URI) {
          throw new Error(
            'MONGODB_URI environment variable is not set in Vercel. Please add your MongoDB Atlas connection string in Vercel Project Settings -> Environment Variables.'
          );
        }
        throw err;
      }

      console.warn(
        `[DB] Local MongoDB unavailable (${err.message}). Starting MongoMemoryServer for seamless local development...`
      );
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
  })();

  globalThis.__lumenMongoosePromise = cachedConnectionPromise;
  return cachedConnectionPromise;
}

export async function disconnectDB() {
  await mongoose.disconnect();
  cachedConnectionPromise = null;
  globalThis.__lumenMongoosePromise = null;
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
