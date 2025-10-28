// backend/src/lib/db.js
import mongoose from 'mongoose';

export const connectDB = async () => {
  console.log('MONGODB_URI:', process.env.MONGODB_URL);
  if (!process.env.MONGODB_URL) {
    console.error('Error: MONGODB_URI is undefined. Check your .env file.');
    process.exit(1);
  }
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URL);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};