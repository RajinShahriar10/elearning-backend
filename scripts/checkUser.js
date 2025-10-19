require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const checkUser = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB\n');

    const email = process.argv[2] || 'nasif@gmail.com';
    
    const user = await User.findOne({ email });

    if (!user) {
      console.log(`❌ No user found with email: ${email}`);
      process.exit(1);
    }

    console.log('User Details:');
    console.log('-----------------------------------');
    console.log(`Name: ${user.name}`);
    console.log(`Email: ${user.email}`);
    console.log(`Role: ${user.role}`);
    console.log(`Approved: ${user.isApproved}`);
    console.log(`Verified: ${user.isVerified}`);
    console.log(`Created: ${user.createdAt}`);
    if (user.school) console.log(`School: ${user.school}`);
    if (user.class) console.log(`Class: ${user.class}`);
    console.log('-----------------------------------');
    
    if (user.role === 'instructor' && !user.isApproved) {
      console.log('\n⚠️  This instructor is NOT approved yet!');
      console.log('Run: node scripts/approveInstructor.js ' + email);
    } else if (user.role === 'instructor' && user.isApproved) {
      console.log('\n✅ This instructor is approved and can login!');
    } else {
      console.log('\n✅ This user can login!');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

checkUser();
