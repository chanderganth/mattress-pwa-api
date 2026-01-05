import mongoose from 'mongoose';
let memServer = null;

export async function connectDB() {
  const useMemory = String(process.env.MONGO_MEMORY).toLowerCase() === 'true';
  let uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mattress_pwa';

  if (useMemory) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memServer = await MongoMemoryServer.create();
    uri = memServer.getUri('mattress_pwa');
    console.log('Using in-memory MongoDB');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { autoIndex: true });
  console.log('MongoDB connected');
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memServer) {
    await memServer.stop();
    memServer = null;
  }
}
