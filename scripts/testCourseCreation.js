require('dotenv').config();
const mongoose = require('mongoose');
const Course = require('../models/Course');
const User = require('../models/User');

const testCourseCreation = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB\n');

    // Find Nasif's instructor account
    const instructor = await User.findOne({ email: 'nasif@gmail.com' });
    
    if (!instructor) {
      console.log('❌ Instructor not found');
      process.exit(1);
    }

    console.log('Testing with instructor:', instructor.name);
    console.log('Instructor ID:', instructor._id);
    console.log('Is Approved:', instructor.isApproved);
    console.log('');

    // Try to create a test course
    const testCourse = {
      title: 'Test Course',
      description: 'This is a test course',
      category: 'Web Development',
      difficulty: 'beginner',
      price: 0,
      instructor: instructor._id,
      modules: [
        {
          title: 'Module 1',
          lessons: [
            {
              title: 'Lesson 1',
              type: 'video',
              content: 'https://example.com/video',
              duration: 10
            }
          ]
        }
      ]
    };

    console.log('Creating test course...');
    const course = await Course.create(testCourse);
    
    console.log('✅ Course created successfully!');
    console.log('-----------------------------------');
    console.log('Course ID:', course._id);
    console.log('Title:', course.title);
    console.log('Instructor:', course.instructor);
    console.log('-----------------------------------');
    
    // Clean up - delete the test course
    await Course.findByIdAndDelete(course._id);
    console.log('\n✅ Test course deleted (cleanup)');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating course:');
    console.error('Message:', error.message);
    if (error.errors) {
      console.error('Validation Errors:');
      Object.keys(error.errors).forEach(key => {
        console.error(`  - ${key}: ${error.errors[key].message}`);
      });
    }
    process.exit(1);
  }
};

testCourseCreation();
