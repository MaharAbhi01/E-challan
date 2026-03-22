
const router = require('express').Router();
const {
  registerDriver,
  registerOfficer,
  login,
  forgotPassword,
  verifyOtp,
  resetPassword,
} = require('../controllers/auth.controller');

// Registration
router.post('/register-driver', registerDriver);
router.post('/register-officer', registerOfficer);

// Login
router.post('/login', login);

// Forgot password + OTP
router.post('/forgot-password', forgotPassword);
router.post('/verify-otp', verifyOtp);
router.post('/reset-password', resetPassword);

module.exports = router;
