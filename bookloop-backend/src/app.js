const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const path = require('path');

const config = require('./config');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: config.clientUrl,
    credentials: true,
  })
);
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
  morgan(config.env === 'production' ? 'combined' : 'dev', {
    skip: (req) => config.env === 'test' || req.path === '/health' || req.path === '/health/live',
  })
);

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', globalLimiter);

app.get('/health/live', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/health', (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? 'ok' : 'degraded',
    dependencies: { database: databaseConnected ? 'connected' : 'disconnected' },
    timestamp: new Date().toISOString(),
  });
});

app.use('/uploads', express.static(path.resolve(__dirname, '../uploads'), {
  fallthrough: true,
  dotfiles: 'deny',
  index: false,
  immutable: true,
  maxAge: '1y',
}));

app.use('/api/v1', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
