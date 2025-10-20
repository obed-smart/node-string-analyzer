import dotenv from 'dotenv';
import app from './src/app.js';
import { connectDB, disconnectDB } from './src/config/db.config.js';
dotenv.config();

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running in ${process.env.NODE_ENV} at port  ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};

startServer();

process.on('unhandledRejection', async (reason) => {
  logger.error('Unhandled Rejection:', reason);
  await disconnectDB();
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err);
  process.exit(1);
});
