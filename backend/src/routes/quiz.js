
const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const auth = require('../middleware/auth');

// Lấy danh sách đề (title + id)
router.get('/list', auth, async (req, res) => {
  const quizzes = await prisma.quiz.findMany({ select: { id: true, title: true, createdAt: true } });
  res.json({ quizzes });
});

// Lấy đề theo id (trả câu hỏi không kèm đáp án)
router.get('/:id', auth, async (req, res) => {
  const id = parseInt(req.params.id);
  const quiz = await prisma.quiz.findUnique({ where: { id }, include: { questions: true } });
  if (!quiz) return res.status(404).json({ error: 'Không tìm thấy đề' });
  // mask answers
  const questions = quiz.questions.map(q => ({ id: q.id, text: q.text, options: q.options, difficulty: q.difficulty }));
  res.json({ quiz: { id: quiz.id, title: quiz.title, questions } });
});

// Nộp kết quả (tính điểm) body: {quizId, answers: [{questionId, chosenIndex}], timeMs}
router.post('/submit', auth, async (req, res) => {
  const { quizId, answers, timeMs } = req.body;
  const quiz = await prisma.quiz.findUnique({ where: { id: quizId }, include: { questions: true } });
  if (!quiz) return res.status(404).json({ error: 'Không tìm thấy đề' });
  let correct = 0;
  for (const a of answers) {
    const q = quiz.questions.find(x => x.id === a.questionId);
    if (!q) continue;
    if (q.answerIdx === a.chosenIndex) correct++;
  }
  const score = (correct / quiz.questions.length) * 10;
  const result = await prisma.result.create({ data: { userId: req.user.id, quizId, score, timeMs: timeMs || 0 } });
  res.json({ result: { id: result.id, score } });
});

module.exports = router;
