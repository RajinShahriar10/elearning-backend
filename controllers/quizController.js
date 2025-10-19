const Quiz = require('../models/Quiz');
const QuizResult = require('../models/QuizResult');
const Course = require('../models/Course');

// @desc    Get all quizzes for a course
// @route   GET /api/quizzes/course/:courseId
// @access  Private
exports.getCourseQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find({
      course: req.params.courseId,
      isPublished: true
    }).select('-questions.correctAnswer -questions.options.isCorrect');

    res.status(200).json({
      success: true,
      count: quizzes.length,
      data: quizzes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single quiz
// @route   GET /api/quizzes/:id
// @access  Private
exports.getQuiz = async (req, res) => {
  try {
    let quiz = await Quiz.findById(req.params.id).populate('course', 'title');

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    // If student, hide correct answers
    if (req.user.role === 'student') {
      quiz = quiz.toObject();
      quiz.questions = quiz.questions.map(q => {
        const question = { ...q };
        delete question.correctAnswer;
        if (question.options) {
          question.options = question.options.map(opt => ({
            text: opt.text,
            _id: opt._id
          }));
        }
        return question;
      });
    }

    res.status(200).json({
      success: true,
      data: quiz
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create quiz
// @route   POST /api/quizzes
// @access  Private (Instructor/Admin)
exports.createQuiz = async (req, res) => {
  try {
    // Verify course exists
    const course = await Course.findById(req.body.course);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Make sure user is course instructor or admin
    if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to create quiz for this course'
      });
    }

    req.body.instructor = req.user.id;

    const quiz = await Quiz.create(req.body);

    res.status(201).json({
      success: true,
      data: quiz
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update quiz
// @route   PUT /api/quizzes/:id
// @access  Private (Instructor/Admin)
exports.updateQuiz = async (req, res) => {
  try {
    let quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    // Make sure user is quiz instructor or admin
    if (quiz.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to update this quiz'
      });
    }

    quiz = await Quiz.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: quiz
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete quiz
// @route   DELETE /api/quizzes/:id
// @access  Private (Instructor/Admin)
exports.deleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    // Make sure user is quiz instructor or admin
    if (quiz.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to delete this quiz'
      });
    }

    await quiz.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Submit quiz
// @route   POST /api/quizzes/:id/submit
// @access  Private (Student)
exports.submitQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    const { answers, startedAt } = req.body;

    // Check attempt count
    const previousAttempts = await QuizResult.countDocuments({
      student: req.user.id,
      quiz: req.params.id
    });

    if (previousAttempts >= quiz.maxAttempts && !quiz.allowRetake) {
      return res.status(400).json({
        success: false,
        message: 'Maximum attempts reached'
      });
    }

    // Calculate score
    let totalScore = 0;
    const gradedAnswers = answers.map(answer => {
      const question = quiz.questions.id(answer.questionId);
      let isCorrect = false;
      let pointsEarned = 0;

      if (question.questionType === 'multiple-choice') {
        const correctOption = question.options.find(opt => opt.isCorrect);
        isCorrect = correctOption && correctOption._id.toString() === answer.selectedAnswer;
      } else if (question.questionType === 'true-false') {
        isCorrect = question.correctAnswer.toLowerCase() === answer.selectedAnswer.toLowerCase();
      } else if (question.questionType === 'fill-in-blank') {
        isCorrect = question.correctAnswer.toLowerCase().trim() === answer.selectedAnswer.toLowerCase().trim();
      }

      if (isCorrect) {
        pointsEarned = question.points;
        totalScore += pointsEarned;
      }

      return {
        questionId: answer.questionId,
        selectedAnswer: answer.selectedAnswer,
        isCorrect,
        pointsEarned
      };
    });

    const percentage = (totalScore / quiz.totalPoints) * 100;
    const passed = percentage >= quiz.passingScore;

    const result = await QuizResult.create({
      student: req.user.id,
      quiz: req.params.id,
      course: quiz.course,
      answers: gradedAnswers,
      score: totalScore,
      percentage,
      passed,
      attemptNumber: previousAttempts + 1,
      startedAt,
      timeSpent: Math.floor((Date.now() - new Date(startedAt)) / 1000)
    });

    // Populate the result with quiz details
    await result.populate('quiz', 'title totalPoints passingScore');

    res.status(201).json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get quiz results for a student
// @route   GET /api/quizzes/:id/results
// @access  Private (Student)
exports.getQuizResults = async (req, res) => {
  try {
    const results = await QuizResult.find({
      student: req.user.id,
      quiz: req.params.id
    }).sort('-submittedAt');

    res.status(200).json({
      success: true,
      count: results.length,
      data: results
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all results for a quiz (Instructor)
// @route   GET /api/quizzes/:id/all-results
// @access  Private (Instructor/Admin)
exports.getAllQuizResults = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    // Make sure user is quiz instructor or admin
    if (quiz.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to view these results'
      });
    }

    const results = await QuizResult.find({ quiz: req.params.id })
      .populate('student', 'name email')
      .sort('-submittedAt');

    res.status(200).json({
      success: true,
      count: results.length,
      data: results
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
