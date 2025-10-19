const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const twilio = require('twilio');
const nodemailer = require('nodemailer');

// ------------------- Email Setup -------------------
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587', 10),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// ------------------- Twilio Setup (Optional) -------------------
const twilioClient = process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN 
  ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  : null;

// ------------------- Helpers -------------------
const sendOtpEmail = async (to, otp) => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log('SMTP not configured, skipping email send');
    return;
  }
  const message = {
    from: process.env.SMTP_FROM,
    to,
    subject: 'Your OTP Code',
    text: `Your verification OTP is ${otp}. It will expire in 5 minutes.`
  };
  await transporter.sendMail(message);
};

const sendOtpSMS = async (to, otp) => {
  if (!twilioClient || !process.env.TWILIO_PHONE_FROM) return;
  await twilioClient.messages.create({
    from: process.env.TWILIO_PHONE_FROM,
    to,
    body: `Your OTP for E-Learning App is ${otp}. Expires in 5 minutes.`
  });
};

// ------------------- Register -------------------
exports.register = async (req, res) => {
  try {
    const {
      name,
      emailOrPhone = req.body.email || req.body.phone || req.body.emailOrPhone,
      password,
      role,
      class: studentClass = req.body.grade || req.body.class,
      board
    } = req.body;

    const missingFields = [];
    if (!name) missingFields.push('name');
    if (!emailOrPhone) missingFields.push('emailOrPhone (or email/phone)');
    if (!password) missingFields.push('password');
    if (!role) missingFields.push('role');
    if (role === 'student' && !studentClass) missingFields.push('class (required for students)');

    if (missingFields.length > 0) {
      return res.status(400).json({ 
        success: false, 
        message: `Please provide all required fields: ${missingFields.join(', ')}`,
        missingFields 
      });
    }

    if (password.length < 6) {
      return res.status(400).json({ 
        success: false, 
        message: 'Password must be at least 6 characters long' 
      });
    }

    if (!['student', 'instructor', 'admin'].includes(role)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Role must be student, instructor, or admin' 
      });
    }

    if (role === 'student' && ![6,7,8,9,10,11,12].includes(Number(studentClass))) {
      return res.status(400).json({ 
        success: false, 
        message: 'Class must be a number between 6 and 12 for students' 
      });
    }

    // Check uniqueness
    const existingUser = await User.findOne({ emailOrPhone });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User already exists with this email/phone' });
    }

    // Create user
    const user = await User.create({
      name,
      emailOrPhone,
      password, // hashed in schema pre-save
      role,
      class: studentClass,
      board
    });

    // Generate OTP
    const otp = crypto.randomInt(100000, 999999).toString();
    const hashedOtp = await bcrypt.hash(otp, 10);
    user.otp = hashedOtp;
    user.otpExpires = Date.now() + 5 * 60 * 1000;
    await user.save({ validateBeforeSave: false });

    // Send OTP
    try { await sendOtpEmail(emailOrPhone, otp); } catch(e) { console.error('Email failed:', e); }
    if (/^\+?\d+$/.test(emailOrPhone)) {
      try { await sendOtpSMS(emailOrPhone, otp); } catch(e) { console.error('SMS failed:', e); }
    }

    res.status(201).json({
      success: true,
      message: 'User registered successfully. Please verify OTP to complete registration.',
      userId: user._id
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ------------------- Verify OTP -------------------
exports.verifyOtp = async (req, res) => {
  try {
    const { userId, otp } = req.body;
    if (!userId || !otp) return res.status(400).json({ success: false, message: 'Please provide userId and OTP' });

    const user = await User.findById(userId);
    if (!user) return res.status(400).json({ success: false, message: 'User not found' });

    if (!user.otp || !user.otpExpires) return res.status(400).json({ success: false, message: 'No OTP found. Please request again.' });
    if (user.otpExpires < Date.now()) return res.status(400).json({ success: false, message: 'OTP expired. Please request again.' });

    const isMatch = await bcrypt.compare(otp, user.otp);
    if (!isMatch) return res.status(400).json({ success: false, message: 'Invalid OTP' });

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save({ validateBeforeSave: false });

    const token = user.getSignedJwtToken();

    res.status(200).json({
      success: true,
      message: 'OTP verified successfully. You are now logged in.',
      token,
      user: {
        id: user._id,
        name: user.name,
        emailOrPhone: user.emailOrPhone,
        role: user.role,
        class: user.class,
        board: user.board,
        isApproved: user.isApproved
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ------------------- Resend OTP -------------------
exports.resendOtp = async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ success: false, message: 'Please provide userId' });

    const user = await User.findById(userId);
    if (!user) return res.status(400).json({ success: false, message: 'User not found' });

    const otp = crypto.randomInt(100000, 999999).toString();
    user.otp = await bcrypt.hash(otp, 10);
    user.otpExpires = Date.now() + 5 * 60 * 1000;
    await user.save({ validateBeforeSave: false });

    try { await sendOtpEmail(user.emailOrPhone, otp); } catch(e) { console.error('Email failed:', e); }
    if (/^\+?\d+$/.test(user.emailOrPhone)) {
      try { await sendOtpSMS(user.emailOrPhone, otp); } catch(e) { console.error('SMS failed:', e); }
    }

    res.status(200).json({ success: true, message: 'OTP resent successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ------------------- Login -------------------
exports.login = async (req, res) => {
  try {
    const { emailOrPhone, password } = req.body;
    if (!emailOrPhone || !password) return res.status(400).json({ success: false, message: 'Provide email/phone and password' });

    const user = await User.findOne({ emailOrPhone }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (user.role === 'instructor' && !user.isApproved) {
      return res.status(403).json({ success: false, message: 'Instructor application pending approval.' });
    }
    if (!user.isVerified) return res.status(403).json({ success: false, message: 'Please verify OTP before login.' });

    const token = user.getSignedJwtToken();
    res.status(200).json({ success: true, token, user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ------------------- Get Current User -------------------
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ------------------- Update User Details -------------------
exports.updateDetails = async (req, res) => {
  try {
    const fieldsToUpdate = {};
    ['name', 'emailOrPhone', 'class', 'board'].forEach(f => {
      if (req.body[f] !== undefined) fieldsToUpdate[f] = req.body[f];
    });

    const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
      new: true,
      runValidators: true
    });

    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ------------------- Update Password -------------------
exports.updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters' });
    }

    const user = await User.findById(req.user.id).select('+password');
    if (!await user.matchPassword(currentPassword)) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    const token = user.getSignedJwtToken();
    res.status(200).json({ success: true, token, user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
