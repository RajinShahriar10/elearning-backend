const express = require('express');
const {
  getCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollCourse,
  getInstructorCourses
} = require('../controllers/courseController');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', getCourses);
router.get('/:id', getCourse);

router.use(protect);

router.post('/', upload.single('thumbnail'), authorize('instructor', 'admin'), createCourse);
router.put('/:id', upload.single('thumbnail'), authorize('instructor', 'admin'), updateCourse);
router.delete('/:id', authorize('instructor', 'admin'), deleteCourse);

router.post('/:id/enroll', authorize('student'), enrollCourse);

router.get('/instructor/my-courses', authorize('instructor'), getInstructorCourses);

module.exports = router;
