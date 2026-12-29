const mongoose = require('mongoose');
const config = require('./env');

let mongoServer;

async function connectDB() {
  const options = {
    serverSelectionTimeoutMS: 5000,
  };

  // If MONGO_URI is not set or empty, immediately use the in-memory fallback
  if (!config.mongoUri || config.mongoUri.trim() === '') {
    console.log('MongoDB URI not specified. Attempting in-memory database fallback...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoServer = await MongoMemoryServer.create();
      const uri = mongoServer.getUri();
      console.log(`In-memory MongoDB started at: ${uri}`);
      await mongoose.connect(uri, options);
      console.log('MongoDB Connected to In-Memory Server');
      return;
    } catch (err) {
      console.error('Failed to start in-memory MongoDB server:', err.message);
      console.warn('Continuing without MongoDB connection. Database features will fail.');
      return;
    }
  }

  // Attempt connection to the specified MONGO_URI
  try {
    await mongoose.connect(config.mongoUri, options);
    console.log('MongoDB connected successfully.');
  } catch (err) {
    console.error('MongoDB connection failed:', err.name);
    console.log('Attempting in-memory database fallback after connection failure...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoServer = await MongoMemoryServer.create();
      const uri = mongoServer.getUri();
      console.log(`In-memory MongoDB started at: ${uri}`);
      await mongoose.connect(uri, options);
      console.log('MongoDB Connected to In-Memory Server after primary failure');
    } catch (fallbackErr) {
      console.error('Failed to start in-memory MongoDB server fallback:', fallbackErr.message);
      console.warn('Continuing without MongoDB connection. Database features will fail.');
    }
  }
}

// Graceful shutdown helper
async function disconnectDB() {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
}

const getDatabaseMode = () => mongoServer ? 'temporary' : 'configured';
module.exports = { connectDB, disconnectDB, getDatabaseMode };
