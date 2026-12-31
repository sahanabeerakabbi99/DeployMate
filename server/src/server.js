const dotenv = require('dotenv');

// Load environment variables before importing app or reading process.env
dotenv.config();

const app = require('./app');
const { connectDB, disconnectDB } = require('./config/db');

const PORT = process.env.PORT || 5000;

let server;
let isShuttingDown = false;

const startServer = async () => {
  try {
    await connectDB();
    server = app.listen(PORT, () => {
      console.log(`DeployMate server listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    try {
      await disconnectDB();
    } catch (cleanupError) {
      console.error('Error during database cleanup:', cleanupError.message);
    }
    process.exit(1);
  }
};

// Gracefully close HTTP server, Mongoose connection, and MongoMemoryServer (if active)
const shutdown = async (signal) => {
  if (isShuttingDown) {
    return;
  }
  isShuttingDown = true;

  console.log(`${signal} received. Shutting down gracefully...`);

  const cleanupAndExit = async () => {
    try {
      await disconnectDB();
      process.exit(0);
    } catch (error) {
      console.error('Error during graceful shutdown:', error.message);
      process.exit(1);
    }
  };

  if (server && server.listening) {
    server.close(() => {
      cleanupAndExit();
    });
  } else {
    await cleanupAndExit();
  }
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
