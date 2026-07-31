const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const config = require('./config');
const initSockets = require('./sockets');
const logger = require('./utils/logger');

const server = http.createServer(app);
const io = initSockets(server);

app.set('io', io);

const startServer = async () => {
  await connectDB();
  server.listen(config.port, () => {
    logger.info(`BookLoop API running on port ${config.port} [${config.env}]`);
  });
};

startServer();

process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Rejection:', err);
  server.close(() => process.exit(1));
});
