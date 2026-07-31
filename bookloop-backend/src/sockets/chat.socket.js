module.exports = (io, socket) => {
  socket.on('join_conversation', ({ conversationId }) => {
    socket.join(`conversation:${conversationId}`);
  });

  socket.on('leave_conversation', ({ conversationId }) => {
    socket.leave(`conversation:${conversationId}`);
  });

  socket.on('typing', ({ conversationId }) => {
    socket.to(`conversation:${conversationId}`).emit('user_typing', { userId: socket.userId });
  });

  socket.on('stop_typing', ({ conversationId }) => {
    socket.to(`conversation:${conversationId}`).emit('user_stop_typing', { userId: socket.userId });
  });

  socket.on('disconnect', () => {
    // rooms are cleaned up automatically by socket.io on disconnect
  });
};
