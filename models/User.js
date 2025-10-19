const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },

  // Accept email OR phone
  emailOrPhone: {
    type: String,
    required: [true, 'Please add an email or phone'],
    unique: true,
  },

  role: {
    type: String,
    enum: ['student', 'instructor', 'admin'],
    default: 'student'
  },

  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: 6,
    select: false
  },

  // Education Details
  class: {
    type: Number,
    enum: [6, 7, 8, 9, 10, 11, 12],
    required: function () {
      return this.role === 'student';
    }
  },
  board: {
    type: String
  },

  // OTP Verification Fields
  otp: String,
  otpExpires: Date,
  isVerified: {
    type: Boolean,
    default: false
  },

  // Instructor Approval
  isApproved: {
    type: Boolean,
    default: function () {
      return this.role !== 'instructor';
    }
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: {
    type: Date
  },

  // Password Reset
  resetPasswordToken: String,
  resetPasswordExpire: Date,

  createdAt: {
    type: Date,
    default: Date.now
  },

  profile: {
    bio: String,
    avatar: String,
    website: String,
    location: String,
    social: {
      youtube: String,
      twitter: String,
      facebook: String,
      linkedin: String,
      instagram: String
    }
  }
});

// Encrypt password using bcrypt
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Sign JWT and return
UserSchema.methods.getSignedJwtToken = function () {
  return jwt.sign(
    { id: this._id, role: this.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );
};

// Match user entered password to hashed password in database
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
