const dns = require('node:dns');

dns.setServers(['8.8.8.8', '8.8.4.4']);
const createAdmin = require('./utils/createAdmin');
require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET environment variable is required.');
    }

    await connectDB();
    await createAdmin();
    const server = app.listen(PORT, () => {
      console.log(`SmartBite API server running on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
    });

    process.on('unhandledRejection', (err) => {
      console.error('Unhandled Promise Rejection:', err.message);
      server.close(() => process.exit(1));
    });
  } catch (error) {
    console.error('Failed to start SmartBite server:', error.message);
    process.exit(1);
  }
};

startServer();
