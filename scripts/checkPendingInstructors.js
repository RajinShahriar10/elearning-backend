require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const checkPendingInstructors = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB\n');

    // Find all instructors
    const allInstructors = await User.find({ role: 'instructor' });
    console.log(`Total Instructors: ${allInstructors.length}`);
    
    // Find pending instructors
    const pendingInstructors = await User.find({ 
      role: 'instructor',
      isApproved: false 
    });
    
    console.log(`Pending Instructors: ${pendingInstructors.length}\n`);
    
    if (pendingInstructors.length > 0) {
      console.log('Pending Instructor Details:');
      console.log('-----------------------------------');
      pendingInstructors.forEach(instructor => {
        console.log(`Name: ${instructor.name}`);
        console.log(`Email: ${instructor.email}`);
        console.log(`Created: ${instructor.createdAt}`);
        console.log(`Approved: ${instructor.isApproved}`);
        console.log('-----------------------------------');
      });
    } else {
      console.log('✅ No pending instructors found.');
      console.log('\nTo test the approval feature:');
      console.log('1. Go to http://localhost:5173/register');
      console.log('2. Register as an instructor');
      console.log('3. Check the admin dashboard again');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

checkPendingInstructors();
