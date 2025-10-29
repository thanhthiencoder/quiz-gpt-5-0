
const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

// Admin key middleware
router.use((req, res, next) => {
  const key = req.headers['x-admin-key'] || req.query.adminKey;
  if (!key || key !== process.env.ADMIN_KEY) return res.status(403).json({ error: 'Yêu cầu adminKey' });
  next();
});

// Tạo đề nhanh (body: {title, questions: [{text, options, answerIdx}]})
router.post('/create-quiz', async (req, res) => {
  const { title, questions } = req.body;
  const quiz = await prisma.quiz.create({ data: { title } });
  for (const q of questions) {
    await prisma.question.create({ data: { quizId: quiz.id, text: q.text, options: q.options, answerIdx: q.answerIdx, difficulty: q.difficulty || 'medium' } });
  }
  res.json({ ok: true, quizId: quiz.id });
});

// Upload file đề (PDF/DOCX) - placeholder: store file and return path
router.post('/upload', upload.single('file'), async (req, res) => {
  // For now simply return filename. OCR/parsing can be extended.
  res.json({ ok: true, file: req.file.path });
});

// List users
router.get('/users', async (req, res) => {
  const users = await prisma.user.findMany({ select: { id: true, username: true, name: true, role: true, createdAt: true } });
  res.json({ users });
});

module.exports = router;
