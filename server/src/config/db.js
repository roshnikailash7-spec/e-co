const mongoose = require('mongoose');
const env = require('./env');

let memoryServer = null;
let replicaSetSupported = false;

async function connectDB(uriOverride) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const targetUri = uriOverride || env.mongodbUri;

  try {
    await mongoose.connect(targetUri, {
      serverSelectionTimeoutMS: env.useMemoryDb ? 2000 : 10000,
    });
  } catch (err) {
    if (!env.useMemoryDb) {
      throw err;
    }

    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const memUri = memoryServer.getUri();
    await mongoose.connect(memUri);
    console.log('[DB] Connected to in-memory MongoDB instance');
  }

  try {
    const admin = mongoose.connection.db.admin();
    const hello = await admin.command({ hello: 1 });
    replicaSetSupported = Boolean(hello.setName);
  } catch {
    replicaSetSupported = false;
  }

  return mongoose.connection;
}

async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

function isReplicaSet() {
  return replicaSetSupported;
}

module.exports = {
  connectDB,
  disconnectDB,
  isReplicaSet,
};
