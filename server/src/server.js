const app = require('./app');
const env = require('./config/env');
const { connectDB } = require('./config/db');
const { seedAll } = require('./seeds/seed');

async function startServer() {
  try {
    await connectDB();
    console.log('[DB] MongoDB connected');

    if (env.useMemoryDb) {
      const { adminRes, productRes } = await seedAll();
      if (adminRes.created || productRes.inserted > 0) {
        console.log(
          `[Seed] Auto-seeded admin (${adminRes.admin.email}) and ${productRes.total} products for in-memory DB`
        );
      }
    }

    app.listen(env.port, () => {
      console.log(`[Server] ShopSphere API running on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('[Server] Failed to start:', err.message);
    process.exit(1);
  }
}

startServer();
