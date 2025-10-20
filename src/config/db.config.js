import mongoose from 'mongoose';
import retry from 'async-retry';

import dotenv from 'dotenv';
dotenv.config();

const MONGODB_URI =
  process.env.NODE_ENV === 'production'
    ? process.env.DATABASE_PRODUCTION
    : process.env.DATABASE_LOCAL;

export const connectDB = async () => {
  try {
    await retry(
      async () => {
        await mongoose.connect(MONGODB_URI);
        console.log('MongoDB connected successfully');
      },
      {
        retries: 5,
        minTimeout: 1000,
        onRetry: (error, attempt) => {
          console.log(
            `MongoDB connection failed (attempt ${attempt}). Retrying...`
          );
          console.log('Error details', error.message);
        },
      }
    );
  } catch (error) {
    console.error(
      'Failed to connect to MongoDB after multiple attempts:',
      error
    );
    process.exit(1);
  }
};

export const disconnectDB = async () => {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log('MongoDB disconnected successfully');
    }
  } catch (error) {
    console.error('Error disconnecting from MongoDB:', error);
  }
};
