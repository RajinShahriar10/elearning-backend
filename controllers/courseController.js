const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');

// @desc    Get all courses
// @route   GET /api/courses
// @access  Public
exports.getCourses = async (req, res) => {
  try {
    const { category, difficulty, search } = req.query;
    let query = { isPublished: true };

    if (category) {
      query.category = category;
    }

    if (difficulty) {
      query.difficulty = difficulty;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by student's class if user is logged in and is a student
    if (req.user && req.user.role === 'student') {
      const student = await User.findById(req.user.id);
      if (student && student.class) {
        const studentClass = student.class;
        
        // Show courses for student's class
        query.$or = query.$or || [];
        query.$or.push(
          { targetClass: studentClass },
          { targetClass: { $size: 0 } } // Also show courses with no specific class target
        );

        // Add board exam courses for class 9-10 (SSC) and 11-12 (HSC)
        if (studentClass === 9 || studentClass === 10) {
          query.$or.push({ boardCategory: 'SSC' });
        } else if (studentClass === 11 || studentClass === 12) {
          query.$or.push({ boardCategory: 'HSC' });
        }
      }
    }

    const courses = await Course.find(query)
      .populate('instructor', 'name profile.avatar')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: courses.length,
      data: courses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single course
// @route   GET /api/courses/:id
// @access  Public
exports.getCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('instructor', 'name email profile');

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    res.status(200).json({
      success: true,
      data: course
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create new course
// @route   POST /api/courses
// @access  Private (Instructor/Admin)
exports.createCourse = async (req, res) => {
  try {
    console.log('Creating course...');
    console.log('File uploaded:', req.file);
    
    // Handle FormData parsing for file uploads
    let courseData = { ...req.body };

    // Parse modules if it's a string (from FormData)
    if (typeof courseData.modules === 'string') {
      courseData.modules = JSON.parse(courseData.modules);
    }

    // Parse targetClass if it's a string (from FormData)
    if (typeof courseData.targetClass === 'string') {
      try {
        courseData.targetClass = JSON.parse(courseData.targetClass);
      } catch (e) {
        // If parsing fails, set to empty array
        courseData.targetClass = [];
      }
    }

    // Parse boardCategory if needed
    if (courseData.boardCategory === 'undefined' || courseData.boardCategory === 'null') {
      courseData.boardCategory = 'None';
    }

    // Handle file upload
    if (req.file) {
      courseData.thumbnail = `/uploads/thumbnails/${req.file.filename}`;
      console.log('Thumbnail saved as:', courseData.thumbnail);
    } else {
      console.log('No thumbnail uploaded');
    }

    // Add instructor to course data
    courseData.instructor = req.user.id;

    const course = await Course.create(courseData);
    console.log('Course created with ID:', course._id);

    res.status(201).json({
      success: true,
      data: course
    });
  } catch (error) {
    console.error('Error creating course:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Private (Instructor/Admin)
exports.updateCourse = async (req, res) => {
  try {
    let course = await Course.findById(req.params.id);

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
        message: 'Not authorized to update this course'
      });
    }

    // Handle FormData parsing
    let updateData = { ...req.body };

    // Parse modules if it's a string (from FormData)
    if (typeof updateData.modules === 'string') {
      try {
        updateData.modules = JSON.parse(updateData.modules);
      } catch (e) {
        // Keep existing modules if parsing fails
        delete updateData.modules;
      }
    }

    // Parse targetClass if it's a string (from FormData)
    if (typeof updateData.targetClass === 'string') {
      try {
        updateData.targetClass = JSON.parse(updateData.targetClass);
      } catch (e) {
        delete updateData.targetClass;
      }
    }

    // Handle file upload
    if (req.file) {
      updateData.thumbnail = `/uploads/thumbnails/${req.file.filename}`;
    }

    course = await Course.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: course
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Private (Instructor/Admin)
exports.deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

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
        message: 'Not authorized to delete this course'
      });
    }

    await course.deleteOne();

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

// @desc    Enroll in a course
// @route   POST /api/courses/:id/enroll
// @access  Private (Student)
exports.enrollCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Check if already enrolled
    const existingEnrollment = await Enrollment.findOne({
      student: req.user.id,
      course: req.params.id
    });

    if (existingEnrollment) {
      return res.status(400).json({
        success: false,
        message: 'Already enrolled in this course'
      });
    }

    const enrollment = await Enrollment.create({
      student: req.user.id,
      course: req.params.id
    });

    // Update enrollment count
    course.enrollmentCount += 1;
    await course.save();

    res.status(201).json({
      success: true,
      data: enrollment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get instructor courses
// @route   GET /api/courses/instructor/my-courses
// @access  Private (Instructor)
exports.getInstructorCourses = async (req, res) => {
  try {
    const courses = await Course.find({ instructor: req.user.id });

    res.status(200).json({
      success: true,
      count: courses.length,
      data: courses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
