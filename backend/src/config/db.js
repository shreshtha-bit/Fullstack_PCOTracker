import mongoose from 'mongoose';

let memoryServer = null;

/**
 * Connects to MongoDB via MONGODB_URI, or starts an in-memory MongoDB instance
 * when USE_IN_MEMORY_DB=true (useful for automated tests or local demo without mongod).
 */
export async function connectDB(uriOverride) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  let uri = uriOverride || process.env.MONGODB_URI;

  if (!uri && process.env.USE_IN_MEMORY_DB === 'true') {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
  }

  if (!uri) {
    uri = 'mongodb://127.0.0.1:27017/pcosync';
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    return mongoose.connection;
  } catch (err) {
    if (process.env.USE_IN_MEMORY_DB === 'true' && !memoryServer) {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      await mongoose.connect(memoryServer.getUri());
      return mongoose.connection;
    }
    throw err;
  }
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

