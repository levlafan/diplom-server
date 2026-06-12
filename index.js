const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: ['http://localhost:3000'] }
});

// Когда клиент подключается
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Присоединиться к комнате своего user_id
  socket.on('join', (userId) => {
    socket.join(`user_${userId}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Laravel дёргает этот endpoint когда создаёт уведомление
app.post('/send-notification', (req, res) => {
  const { userId, notification } = req.body;
  io.to(`user_${userId}`).emit('new_notification', notification);
  res.json({ success: true });
});

// Проверка здоровья
app.get('/health', (req, res) => {
  res.json({ status: 'ok', connections: io.engine.clientsCount });
});

const PORT = 4000;
server.listen(PORT, () => {
  console.log(`Notification server on http://localhost:${PORT}`);
});