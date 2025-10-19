const User = require('../models/User');
const Enrollment = require('../models/Enrollment');
const QuizResult = require('../models/QuizResult');
const Course = require('../models/Course');

// ---------------------------
// Get all users (Admin)
// ---------------------------
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------
// Get single user (Admin)
// ---------------------------
exports.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------
// Update user (Admin)
// ---------------------------
exports.updateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).select('-password');

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------
// Delete user (Admin)
// ---------------------------
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    await user.deleteOne();
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------
// Get student enrollments (Student)
// ---------------------------
exports.getStudentEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user.id })
      .populate('course', 'title description thumbnail instructor category difficulty')
      .sort('-enrolledAt');

    res.status(200).json({
      success: true,
      count: enrollments.length,
      data: enrollments
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------
// Update lesson progress (Student)
// ---------------------------
exports.updateProgress = async (req, res) => {
  try {
    const { moduleId, lessonId } = req.body;
    if (!moduleId || !lessonId) {
      return res.status(400).json({ success: false, message: 'moduleId and lessonId are required' });
    }

    const enrollment = await Enrollment.findById(req.params.enrollmentId);
    if (!enrollment) return res.status(404).json({ success: false, message: 'Enrollment not found' });

    if (enrollment.student.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    const alreadyCompleted = enrollment.progress.completedLessons.some(
      lesson => lesson.moduleId.toString() === moduleId && lesson.lessonId.toString() === lessonId
    );

    if (!alreadyCompleted) {
      enrollment.progress.completedLessons.push({ moduleId, lessonId, completedAt: Date.now() });

      const course = await Course.findById(enrollment.course);
      if (course) {
        const totalLessons = course.modules.reduce((sum, mod) => sum + mod.lessons.length, 0);
        enrollment.progress.percentage = (enrollment.progress.completedLessons.length / totalLessons) * 100;

        if (enrollment.progress.percentage >= 100) {
          enrollment.status = 'completed';
          enrollment.completedAt = Date.now();
        }
      }
    }

    enrollment.lastAccessedAt = Date.now();
    await enrollment.save();

    res.status(200).json({ success: true, data: enrollment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------
// Student dashboard stats
// ---------------------------
exports.getStudentDashboard = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user.id }).populate('course', 'title thumbnail');
    const quizResults = await QuizResult.find({ student: req.user.id })
      .populate('quiz', 'title')
      .populate('course', 'title')
      .sort('-submittedAt')
      .limit(5);

    const totalCourses = enrollments.length;
    const completedCourses = enrollments.filter(e => e.status === 'completed').length;
    const inProgressCourses = enrollments.filter(e => e.status === 'active').length;
    const averageProgress = totalCourses
      ? Math.round(enrollments.reduce((sum, e) => sum + e.progress.percentage, 0) / totalCourses)
      : 0;

    res.status(200).json({
      success: true,
      data: {
        stats: { totalCourses, completedCourses, inProgressCourses, averageProgress },
        recentEnrollments: enrollments.slice(0, 5),
        recentQuizResults: quizResults
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------
// Instructor dashboard stats
// ---------------------------
exports.getInstructorDashboard = async (req, res) => {
  try {
    const courses = await Course.find({ instructor: req.user.id });
    const courseIds = courses.map(c => c._id);

    const totalStudents = await Enrollment.countDocuments({ course: { $in: courseIds } });
    const totalQuizzes = await QuizResult.countDocuments({ course: { $in: courseIds } });
    const totalEnrollments = courses.reduce((sum, c) => sum + (c.enrollmentCount || 0), 0);
    const averageRating = courses.length
      ? (courses.reduce((sum, c) => sum + (c.rating || 0), 0) / courses.length).toFixed(1)
      : 0;

    res.status(200).json({
      success: true,
      data: {
        stats: { totalCourses: courses.length, totalStudents, totalEnrollments, averageRating, totalQuizzes },
        courses: courses.slice(0, 5)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------
// Admin dashboard stats
// ---------------------------
exports.getAdminDashboard = async (req, res) => {
  try {
    const [totalUsers, totalCourses, totalEnrollments, totalQuizResults] = await Promise.all([
      User.countDocuments(),
      Course.countDocuments(),
      Enrollment.countDocuments(),
      QuizResult.countDocuments()
    ]);

    const [students, instructors, admins, pendingInstructors] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'instructor' }),
      User.countDocuments({ role: 'admin' }),
      User.countDocuments({ role: 'instructor', isApproved: false })
    ]);

    const [recentUsers, recentCourses, pendingInstructorsList] = await Promise.all([
      User.find().sort('-createdAt').limit(5).select('-password'),
      Course.find().sort('-createdAt').limit(5).populate('instructor', 'name'),
      User.find({ role: 'instructor', isApproved: false }).sort('-createdAt').select('-password')
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats: { totalUsers, totalCourses, totalEnrollments, totalQuizResults, students, instructors, admins, pendingInstructors },
        recentUsers,
        recentCourses,
        pendingInstructors: pendingInstructorsList
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------
// Approve instructor (Admin)
// ---------------------------
exports.approveInstructor = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.role !== 'instructor') return res.status(400).json({ success: false, message: 'User is not an instructor' });
    if (user.isApproved) return res.status(400).json({ success: false, message: 'Instructor is already approved' });

    user.isApproved = true;
    user.approvedBy = req.user.id;
    user.approvedAt = Date.now();
    await user.save();

    // TODO: Send email notification

    res.status(200).json({ success: true, message: 'Instructor approved successfully', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------
// Reject instructor application (Admin)
// ---------------------------
exports.rejectInstructor = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.role !== 'instructor') return res.status(400).json({ success: false, message: 'User is not an instructor' });

    await user.deleteOne();

    // TODO: Send email notification

    res.status(200).json({ success: true, message: 'Instructor application rejected' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
