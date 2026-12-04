require('dotenv').config();

const { connectDatabase } = require('./src/config/db');
const { createApp } = require('./src/app');
const { startScheduler } = require('./src/services/schedulerService');
const { seedIfEmpty } = require('./src/seeds/seedDatabase');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDatabase();

    // Ensure baseline categories and admin account exist when database is fresh
    if (process.env.AUTO_SEED !== 'false') {
      await seedIfEmpty();
    }

    startScheduler();

    const app = createApp();
    app.listen(PORT, () => {
      console.log(`[Server] NewsPulse backend running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('[Server] Startup failed:', error);
    process.exit(1);
  }
}

startServer();
