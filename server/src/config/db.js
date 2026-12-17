const mongoose = require('mongoose');

// Global plugin: every document serialises with `id` (string) instead of `_id`,
// drops `__v`, and never leaks password hashes / reset tokens to the client.
mongoose.plugin((schema) => {
  const transform = (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret._id;
    delete ret.__v;
    delete ret.passwordHash;
    delete ret.resetToken;
    delete ret.resetTokenExpires;
    return ret;
  };
  schema.set('toJSON', { virtuals: false, transform });
  schema.set('toObject', { virtuals: false, transform });
});

const cache = globalThis.__skillbridgeDbCache || (globalThis.__skillbridgeDbCache = { conn: null, promise: null, uri: null });

async function connectDB(uri = process.env.MONGO_URI) {
  if (!uri) throw new Error('MONGO_URI is not set. Copy server/.env.example to server/.env');

  // Reconnect if disconnected (e.g. test teardown) or target URI changed
  if (mongoose.connection.readyState === 0 || (cache.uri && cache.uri !== uri)) {
    cache.conn = null;
    cache.promise = null;
  }

  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  if (!cache.promise) {
    mongoose.set('strictQuery', true);
    cache.uri = uri;
    cache.promise = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 15000 })
      .then((m) => {
        cache.conn = m.connection;
        console.log(`[db] connected to MongoDB database "${m.connection.name}"`);
        return m.connection;
      })
      .catch((err) => {
        cache.promise = null;
        cache.conn = null;
        throw err;
      });
  }

  return cache.promise;
}

module.exports = { connectDB, mongoose };
