const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const config = require('../config');
const chatSocket = require('./chat.socket');

const initSockets = (server) => {
  const io = new Server(server, {
    cors: {
      origin: config.clientUrl,
      credentials: true,
    },
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication required'));

      const decoded = jwt.verify(token, config.jwt.accessSecret);
      socket.userId = decoded.id;
      next();
    } catch (err) {
      next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.userId}`); // personal room for direct notifications
    chatSocket(io, socket);
  });

  return io;
};

module.exports = initSockets;
