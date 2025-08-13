const express = require('express');
const router = express.Router();
const { auth, adminAuth } = require('../middleware/auth');
const epinController = require('../controllers/epinController');

// Admin routes - E-PIN management
router.post('/generate', adminAuth, epinController.generateEpins);
router.get('/all', adminAuth, epinController.getAllEpins);
router.get('/history/:epin_code', adminAuth, epinController.getEpinHistory);

// User routes - E-PIN operations
router.post('/transfer', auth, epinController.transferEpins);
router.get('/my-epins/:userId?', auth, epinController.getUserEpins);

// Public routes - E-PIN validation
router.post('/validate', epinController.validateEpin);

module.exports = router;
