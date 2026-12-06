
const app = require('../app');
const connectDB = require('../config/db');
const createAdmin = require('../utils/createAdmin');

let dbConnectionPromise;

const handler = async (req, res) => {
  try {
    if (!dbConnectionPromise) {
      dbConnectionPromise = (async () => {
        await connectDB();
        await createAdmin();
      })().catch((error) => {
        dbConnectionPromise = null;
        throw error;
      });
    }

    await dbConnectionPromise;
    return app(req, res);
  } catch (error) {
    console.error('Database connection failed:', error.message);
    return res.status(503).json({
      success: false,
      message: 'Database connection unavailable. Please try again.',
    });
  }
};

module.exports = handler;
