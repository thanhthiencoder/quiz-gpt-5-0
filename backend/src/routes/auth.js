
const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const jwt = require('jsonwebtoken');
const { hash, compare } = require('../utils/hash');

router.post('/register', async (req, res) => {
  const { username, name, password } = req.body;
  if (!username || !password || !name) return res.status(400).json({ error: 'Thiếu thông tin' });
  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) return res.status(400).json({ error: 'Tên tài khoản đã tồn tại' });
  const hp = await hash(password);
  const user = await prisma.user.create({ data: { username, name, password: hp } });
  const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, process.env.JWT_SECRET);
  res.json({ token, user: { id: user.id, username: user.username, name: user.name } });
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) return res.status(400).json({ error: 'Sai tên hoặc mật khẩu' });
  const ok = await compare(password, user.password);
  if (!ok) return res.status(400).json({ error: 'Sai tên hoặc mật khẩu' });
  const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, process.env.JWT_SECRET);
  res.json({ token, user: { id: user.id, username: user.username, name: user.name } });
});

module.exports = router;
