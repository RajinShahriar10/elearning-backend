const express = require('express');
const {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  getStudentEnrollments,
  updateProgress,
  getStudentDashboard,
  getInstructorDashboard,
  getAdminDashboard,
  approveInstructor,
  rejectInstructor
} = require('../controllers/userController');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// ---------------------------
// Apply authentication to all routes
// ---------------------------
router.use(protect);

// ---------------------------
// Admin Routes
// Prefix: /admin
// ---------------------------
router.get('/admin/dashboard', authorize('admin'), getAdminDashboard);
router.get('/admin', authorize('admin'), getUsers);
router.get('/admin/user/:id', authorize('admin'), getUser);
router.patch('/admin/user/:id', authorize('admin'), updateUser);
router.delete('/admin/user/:id', authorize('admin'), deleteUser);
router.put('/admin/approve-instructor/:id', authorize('admin'), approveInstructor);
router.delete('/admin/reject-instructor/:id', authorize('admin'), rejectInstructor);

// ---------------------------
// Student Routes
// Prefix: /student
// ---------------------------
router.get('/student/dashboard', authorize('student'), getStudentDashboard);
router.get('/student/enrollments', authorize('student'), getStudentEnrollments);
router.put('/student/progress/:enrollmentId', authorize('student'), updateProgress);

// ---------------------------
// Instructor Routes
// Prefix: /instructor
// ---------------------------
router.get('/instructor/dashboard', authorize('instructor'), getInstructorDashboard);

module.exports = router;
