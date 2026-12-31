const mongoose = require('mongoose');

let memoryServer = null;

/**
 * Connects Mongoose to MongoDB.
 * - If MONGO_URI is provided, connects to that MongoDB Atlas or local instance.
 * - If MONGO_URI is missing in non-production environments, starts a temporary
 *   in-memory MongoDB server via mongodb-memory-server for local development.
 */
const connectDB = async () => {
  const configuredUri = process.env.MONGO_URI ? process.env.MONGO_URI.trim() : '';
  let mongoUri = configuredUri;
  let usingMemoryServer = false;

  if (!mongoUri) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('MONGO_URI is required when NODE_ENV is set to "production".');
    }

    // Load mongodb-memory-server lazily so production installs without devDependencies still work
    let MongoMemoryServer;
    try {
      ({ MongoMemoryServer } = require('mongodb-memory-server'));
    } catch (importError) {
      throw new Error(
        'MONGO_URI is not set and mongodb-memory-server is not installed. Run "npm install" inside server/ or configure MONGO_URI in server/.env.'
      );
    }

    console.log('MONGO_URI not provided. Starting temporary in-memory MongoDB server...');
    try {
      memoryServer = await MongoMemoryServer.create();
      mongoUri = memoryServer.getUri();
      usingMemoryServer = true;
      console.log(`Temporary in-memory MongoDB started (data resets on restart).`);
    } catch (startError) {
      memoryServer = null;
      throw new Error(`Failed to start MongoMemoryServer: ${startError.message}`);
    }
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    const mode = usingMemoryServer ? 'in-memory (temporary)' : 'configured URI';
    console.log(`MongoDB connected [${mode}]: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (connectError) {
    // Clean up the memory server if Mongoose fails to connect so no orphan process remains
    if (memoryServer) {
      try {
        await memoryServer.stop();
      } catch (stopError) {
        console.error('Failed to stop MongoMemoryServer after connection error:', stopError.message);
      } finally {
        memoryServer = null;
      }
    }
    throw new Error(`Failed to connect to MongoDB: ${connectError.message}`);
  }
};

/**
 * Gracefully closes the Mongoose connection and stops MongoMemoryServer if it is running.
 */
const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
    console.log('MongoDB connection closed.');
  }

  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
    console.log('Temporary in-memory MongoDB server stopped.');
  }
};

module.exports = { connectDB, disconnectDB };
