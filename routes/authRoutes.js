const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getUserProfile } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Public routes
router.post('/login', loginUser);
router.post('/register', registerUser); // ✅ no middleware
// Protected route - middleware goes between path and controller
router.get('/profile', protect, getUserProfile);

module.exports = router;