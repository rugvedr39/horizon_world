const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { auth } = require('../middleware/auth');

// Register new user
router.post('/register', authController.register);

// Login user
router.post('/login', authController.login);

// Admin login
router.post('/admin-login', authController.adminLogin);

// Get current user (protected)
router.get('/me', auth, authController.getCurrentUser);

module.exports = router; 