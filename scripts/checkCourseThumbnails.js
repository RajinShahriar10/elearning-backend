require('dotenv').config();
const mongoose = require('mongoose');
const Course = require('../models/Course');

const checkCourseThumbnails = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB\n');

    const courses = await Course.find().select('title thumbnail createdAt').sort('-createdAt').limit(5);
    
    console.log(`Found ${courses.length} recent courses:\n`);
    
    courses.forEach((course, index) => {
      console.log(`${index + 1}. ${course.title}`);
      console.log(`   Thumbnail: ${course.thumbnail || 'NOT SET'}`);
      console.log(`   Created: ${course.createdAt}`);
      console.log('-----------------------------------');
    });
    
    const coursesWithoutThumbnail = await Course.countDocuments({ 
      $or: [
        { thumbnail: null },
        { thumbnail: '' },
        { thumbnail: 'default-course.jpg' }
      ]
    });
    
    console.log(`\nCourses without custom thumbnail: ${coursesWithoutThumbnail}`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

checkCourseThumbnails();
