const { saveMessage } = require('../controllers/messageController');

const onlineUsers = new Map();

function addOnlineUser(username, socketId) {
  if (!onlineUsers.has(username)) {
    onlineUsers.set(username, new Set());
  }
  onlineUsers.get(username).add(socketId);
}

function removeOnlineUser(username, socketId) {
  const sockets = onlineUsers.get(username);
  if (!sockets) return;
  sockets.delete(socketId);
  if (sockets.size === 0) {
    onlineUsers.delete(username);
  }
}

function getOnlineUsernames() {
  return Array.from(onlineUsers.keys());
}

function registerChatSocket(io) {
  io.on('connection', (socket) => {
    console.log(`[socket] connected: ${socket.id}`);

    socket.on('user:join', (username) => {
      if (!username || typeof username !== 'string') return;

      const cleanName = username.trim().slice(0, 40);
      if (!cleanName) return;

      socket.data.username = cleanName;
      addOnlineUser(cleanName, socket.id);

      io.emit('users:online', getOnlineUsernames());
      socket.broadcast.emit('user:joined', cleanName);
    });

    socket.on('message:send', (payload, ack) => {
      try {
        const username = socket.data.username || (payload && payload.username);
        const text = payload && payload.text;

        const message = saveMessage({ username, text });
        io.emit('message:new', message);

        if (typeof ack === 'function') {
          ack({ ok: true, message });
        }
      } catch (err) {
        console.error('[socket] message:send failed', err.message);
        if (typeof ack === 'function') {
          ack({ ok: false, error: err.message });
        } else {
          socket.emit('error:message', err.message);
        }
      }
    });

    socket.on('typing:start', () => {
      if (!socket.data.username) return;
      socket.broadcast.emit('typing:update', {
        username: socket.data.username,
        isTyping: true,
      });
    });

    socket.on('typing:stop', () => {
      if (!socket.data.username) return;
      socket.broadcast.emit('typing:update', {
        username: socket.data.username,
        isTyping: false,
      });
    });

    socket.on('disconnect', (reason) => {
      console.log(`[socket] disconnected: ${socket.id} (${reason})`);
      const username = socket.data.username;
      if (!username) return;

      removeOnlineUser(username, socket.id);

      if (!onlineUsers.has(username)) {
        io.emit('user:left', username);
      }
      io.emit('users:online', getOnlineUsernames());
    });
  });
}

module.exports = { registerChatSocket };
