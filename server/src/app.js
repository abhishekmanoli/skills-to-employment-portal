const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const routes = require('./routes');
const { connectDB, mongoose } = require('./config/db');
const { mongoSanitize, notFound, errorHandler } = require('./middleware');
const { HttpError } = require('./utils/http');

function isProductionEnv() {
  return process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
}

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

  const origins = (process.env.CLIENT_ORIGIN || 'http://localhost:3000')
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin) return cb(null, true);
        const normalized = origin.replace(/\/+$/, '');
        if (origins.includes(normalized)) return cb(null, true);
        if (!isProductionEnv() && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normalized)) {
          return cb(null, true);
        }
        return cb(new HttpError(403, 'CORS origin not allowed.'), false);
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(mongoSanitize);
  if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

  app.get('/', (_req, res) =>
    res.json({
      service: 'SkillBridge API',
      status: 'ok',
      health: '/api/health',
    })
  );

  app.get('/api/health', (_req, res) =>
    res.json({
      status: 'ok',
      dbConnected: mongoose.connection.readyState === 1,
      time: new Date().toISOString(),
    })
  );

  // Ensure MongoDB connection is established on serverless cold starts
  app.use('/api', async (req, _res, next) => {
    if (req.path === '/health') return next();
    try {
      if (mongoose.connection.readyState !== 1) await connectDB();
      next();
    } catch (err) {
      next(err);
    }
  });

  app.use('/api', routes);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
