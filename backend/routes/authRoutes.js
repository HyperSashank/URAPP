
const express = require('express');
const rateLimit = require('express-rate-limit');

const router = express.Router();

const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false
});

const resetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false
});

router.post('/register', authLimiter, authController.register);

router.post(
  '/verify-registration',
  resetLimiter,
  authController.verifyRegistration
);

router.post('/login', authLimiter, authController.login);

router.get('/me', authMiddleware, authController.getMe);

router.post(
  '/forgot-password',
  resetLimiter,
  authController.forgotPassword
);

router.post(
  '/reset-password',
  resetLimiter,
  authController.resetPassword
);

module.exports = router;
