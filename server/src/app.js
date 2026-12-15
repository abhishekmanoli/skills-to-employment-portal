const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const routes = require('./routes');
const { mongoSanitize, notFound, errorHandler } = require('./middleware');

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  const origins = (process.env.CLIENT_ORIGIN || 'http://localhost:3000').split(',').map((s) => s.trim());
  app.use(cors({ origin: (origin, cb) => cb(null, !origin || origins.includes(origin) || /localhost|127\.0\.0\.1/.test(origin)), credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(mongoSanitize);
  if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

  app.get('/api/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));
  app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));
  app.use('/api', routes);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
