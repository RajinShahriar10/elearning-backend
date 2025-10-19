const mongoose = require('mongoose');

const QuizResultSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  quiz: {
    type: mongoose.Schema.ObjectId,
    ref: 'Quiz',
    required: true
  },
  course: {
    type: mongoose.Schema.ObjectId,
    ref: 'Course',
    required: true
  },
  answers: [{
    questionId: {
      type: mongoose.Schema.ObjectId,
      required: true
    },
    selectedAnswer: mongoose.Schema.Types.Mixed, // Can be string or array
    isCorrect: Boolean,
    pointsEarned: Number
  }],
  score: {
    type: Number,
    required: true
  },
  percentage: {
    type: Number,
    required: true
  },
  passed: {
    type: Boolean,
    required: true
  },
  attemptNumber: {
    type: Number,
    default: 1
  },
  timeSpent: {
    type: Number, // in seconds
    default: 0
  },
  startedAt: {
    type: Date,
    required: true
  },
  submittedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
QuizResultSchema.index({ student: 1, quiz: 1 });
QuizResultSchema.index({ course: 1 });

module.exports = mongoose.model('QuizResult', QuizResultSchema);
