const express = require('express');
const {
  getCourseQuizzes,
  getQuiz,
  createQuiz,
  updateQuiz,
  deleteQuiz,
  submitQuiz,
  getQuizResults,
  getAllQuizResults
} = require('../controllers/quizController');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/course/:courseId', getCourseQuizzes);
router.get('/:id', getQuiz);

router.post('/', authorize('instructor', 'admin'), createQuiz);
router.put('/:id', authorize('instructor', 'admin'), updateQuiz);
router.delete('/:id', authorize('instructor', 'admin'), deleteQuiz);

router.post('/:id/submit', authorize('student'), submitQuiz);
router.get('/:id/results', authorize('student'), getQuizResults);
router.get('/:id/all-results', authorize('instructor', 'admin'), getAllQuizResults);

module.exports = router;
