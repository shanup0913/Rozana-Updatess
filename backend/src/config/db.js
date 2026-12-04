const mongoose = require('mongoose');

let memoryServer = null;

/**
 * Connects Mongoose to MongoDB.
 * Uses MONGODB_URI by default. Only spins up mongodb-memory-server when
 * USE_IN_MEMORY_DB=true (intended for automated tests or local zero-DB preview).
 */
async function connectDatabase() {
  const useInMemory = process.env.USE_IN_MEMORY_DB === 'true';
  let uri = process.env.MONGODB_URI;

  if (useInMemory) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    console.log('[DB] Connected using in-memory MongoDB instance (USE_IN_MEMORY_DB=true)');
  } else if (!uri) {
    throw new Error(
      'MONGODB_URI is not defined in environment variables. Provide a MongoDB URI or set USE_IN_MEMORY_DB=true for local evaluation.'
    );
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, {
    autoIndex: true,
  });

  console.log(`[DB] MongoDB connected: ${mongoose.connection.name}`);
  return mongoose.connection;
}

async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = {
  connectDatabase,
  disconnectDatabase,
};
