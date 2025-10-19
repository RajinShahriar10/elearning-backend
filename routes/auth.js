const express = require('express');
const {
  register,
  login,
  getMe,
  updateDetails,
  updatePassword,
  verifyOtp,
  resendOtp
} = require('../controllers/authController');

const { protect } = require('../middleware/auth');

const router = express.Router();

// ---------------------------
// Public Auth Routes
// ---------------------------
router.post('/register', register);      // Register new user
router.post('/login', login);            // Login with email/phone + password

// ---------------------------
// OTP Routes
// ---------------------------
router.post('/verify-otp', verifyOtp);   // Verify OTP after registration
router.post('/resend-otp', resendOtp);   // Resend OTP if expired

// ---------------------------
// Protected Routes (require authentication)
// ---------------------------
router.use(protect);                     // All routes below require login
router.get('/me', getMe);               // Get current logged-in user
router.put('/update-details', updateDetails);   // Update user profile details
router.put('/update-password', updatePassword); // Update user password

module.exports = router;
