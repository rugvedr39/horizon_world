const express = require('express');
const router = express.Router();
const kycController = require('../controllers/kycController');
const { auth, adminAuth } = require('../middleware/auth');

// User routes (require authentication)
router.post('/submit', auth, kycController.submitKYC);
router.get('/status', auth, kycController.getKYCStatus);

// Admin routes (require admin authentication)
router.get('/admin/submissions', adminAuth, kycController.getAllKYCSubmissions);
router.put('/admin/status', adminAuth, kycController.updateKYCStatus);

module.exports = router;
