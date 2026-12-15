require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const { connectDB } = require('./config/db');
const { createApp } = require('./app');

const PORT = Number(process.env.PORT) || 5000;

connectDB()
  .then(() => {
    createApp().listen(PORT, () => console.log(`[api] SkillBridge API listening on http://localhost:${PORT}/api`));
  })
  .catch((e) => {
    console.error('[db] connection failed:', e.message);
    process.exit(1);
  });
