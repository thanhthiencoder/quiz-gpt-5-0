
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const authRoutes = require('./routes/auth');
const quizRoutes = require('./routes/quiz');
const adminRoutes = require('./routes/admin');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const prisma = new PrismaClient();
app.set('prisma', prisma);

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

app.use('/api/auth', authRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/admin', adminRoutes);

// Socket.io simple for realtime leaderboard
io.on('connection', (socket) => {
  console.log('socket connected', socket.id);
  socket.on('joinContest', (room) => { socket.join(room); });
  socket.on('submitResult', (data) => {
    socket.to(data.room).emit('newResult', data);
  });
});

const PORT = process.env.PORT || 8080;
server.listen(PORT, () => {
  console.log(`QUIZ GPT 5.0 backend running on port ${PORT}`);
});
