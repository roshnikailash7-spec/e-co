const bcrypt = require('bcryptjs');
const env = require('../config/env');
const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');

async function seedAdmin() {
  const existingAdmin = await User.findOne({ email: env.adminEmail.toLowerCase() });
  if (existingAdmin) {
    if (existingAdmin.role !== 'ADMIN') {
      existingAdmin.role = 'ADMIN';
      await existingAdmin.save();
    }
    return { created: false, admin: existingAdmin };
  }

  const passwordHash = await bcrypt.hash(env.adminPassword, 10);
  const admin = await User.create({
    name: env.adminName,
    email: env.adminEmail.toLowerCase(),
    passwordHash,
    role: 'ADMIN',
  });

  return { created: true, admin };
}

async function runSeed() {
  await connectDB();
  const { created, admin } = await seedAdmin();
  console.log(
    created
      ? `[Seed] Created default admin: ${admin.email}`
      : `[Seed] Admin already exists: ${admin.email}`
  );
  await disconnectDB();
}

if (require.main === module) {
  runSeed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[Seed] Failed:', err);
      process.exit(1);
    });
}

module.exports = {
  seedAdmin,
  runSeed,
};
