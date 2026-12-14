const app = require('./app');
const env = require('./config/env');
const { connectDB } = require('./config/db');

async function startServer() {
  try {
    await connectDB();
    console.log('[DB] MongoDB connected');

    app.listen(env.port, () => {
      console.log(`[Server] ShopSphere API running on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('[Server] Failed to start:', err.message);
    process.exit(1);
  }
}

startServer();
