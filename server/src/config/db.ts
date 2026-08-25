import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let memoryServer: MongoMemoryServer | null = null;

export async function connectDB(uri = process.env.MONGO_URI || 'mongodb://localhost:27017/cinema_booking') {
  try {
    await mongoose.connect(uri);
    return;
  } catch (error) {
    if (process.env.NODE_ENV === 'production') {
      throw error;
    }

    memoryServer = await MongoMemoryServer.create();
    await mongoose.connect(memoryServer.getUri());
    console.log('MongoDB connection fell back to in-memory server for local development.');
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
