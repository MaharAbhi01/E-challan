const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { auth } = require('../middleware/auth');

// Verify payment status
router.post('/verify', auth(), paymentController.verifyPayment);

module.exports = router;
