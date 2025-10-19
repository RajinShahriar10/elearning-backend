require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const createTestInstructor = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB\n');

    // Create a pending instructor
    const instructor = await User.create({
      name: 'Test Instructor',
      email: 'instructor@test.com',
      password: 'password123',
      role: 'instructor',
      isApproved: false // This makes them pending
    });

    console.log('✅ Test instructor created successfully!');
    console.log('-----------------------------------');
    console.log(`Name: ${instructor.name}`);
    console.log(`Email: ${instructor.email}`);
    console.log(`Role: ${instructor.role}`);
    console.log(`Approved: ${instructor.isApproved}`);
    console.log('-----------------------------------');
    console.log('\n🎯 Now refresh your admin dashboard to see the approval option!');
    
    process.exit(0);
  } catch (error) {
    if (error.code === 11000) {
      console.log('⚠️  This instructor already exists!');
      console.log('Email: instructor@test.com');
      console.log('\nTry registering a new instructor from the website instead.');
    } else {
      console.error('Error:', error.message);
    }
    process.exit(1);
  }
};

createTestInstructor();
