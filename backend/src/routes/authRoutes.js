const express = require('express');
const {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
  updateUserProfile,
} = require('../controllers/authController');
const { protectUser } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiters');
const { registerValidation, loginValidation } = require('../middleware/validators');

const router = express.Router();

router.post('/register', authLimiter, registerValidation, registerUser);
router.post('/login', authLimiter, loginValidation, loginUser);
router.post('/logout', logoutUser);
router.get('/me', protectUser, getCurrentUser);
router.put('/profile', protectUser, updateUserProfile);

module.exports = router;
