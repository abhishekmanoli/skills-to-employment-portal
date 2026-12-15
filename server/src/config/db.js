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

async function connectDB(uri = process.env.MONGO_URI) {
  if (!uri) throw new Error('MONGO_URI is not set. Copy server/.env.example to server/.env');
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  console.log(`[db] connected to MongoDB database "${mongoose.connection.name}"`);
  return mongoose.connection;
}

module.exports = { connectDB, mongoose };
