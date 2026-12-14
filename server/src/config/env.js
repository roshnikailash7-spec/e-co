const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shopsphere',
  jwtSecret: process.env.JWT_SECRET || 'shopsphere_fallback_secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  adminName: process.env.ADMIN_NAME || 'ShopSphere Admin',
  adminEmail: process.env.ADMIN_EMAIL || 'admin@shopsphere.com',
  adminPassword: process.env.ADMIN_PASSWORD || 'Admin@123456',
  useMemoryDb: process.env.USE_MEMORY_DB === 'true',
};

module.exports = env;
