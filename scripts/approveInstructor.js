require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const approveInstructor = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB\n');

    // Get email from command line or use default
    const email = process.argv[2] || 'nasif';
    
    // Find instructor by email or name
    const instructor = await User.findOne({
      role: 'instructor',
      $or: [
        { email: { $regex: email, $options: 'i' } },
        { name: { $regex: email, $options: 'i' } }
      ]
    });

    if (!instructor) {
      console.log(`❌ No instructor found with email/name containing: ${email}`);
      console.log('\nShowing all pending instructors:');
      const pending = await User.find({ role: 'instructor', isApproved: false });
      if (pending.length > 0) {
        pending.forEach(p => {
          console.log(`- ${p.name} (${p.email})`);
        });
      } else {
        console.log('No pending instructors found.');
      }
      process.exit(1);
    }

    if (instructor.isApproved) {
      console.log(`✅ ${instructor.name} is already approved!`);
      console.log(`Email: ${instructor.email}`);
      process.exit(0);
    }

    // Approve the instructor
    instructor.isApproved = true;
    instructor.approvedAt = new Date();
    await instructor.save();

    console.log('✅ Instructor approved successfully!');
    console.log('-----------------------------------');
    console.log(`Name: ${instructor.name}`);
    console.log(`Email: ${instructor.email}`);
    console.log(`Approved: ${instructor.isApproved}`);
    console.log('-----------------------------------');
    console.log('\n🎉 They can now login and create courses!');
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

approveInstructor();
