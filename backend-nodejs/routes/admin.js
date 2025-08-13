const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { adminAuth } = require('../middleware/auth');

// Get admin settings (admin only)
router.get('/settings', adminAuth, adminController.getSettings);

// Update admin settings (admin only)
router.post('/settings', adminAuth, adminController.updateSettings);

// Get company UPI ID (admin only)
router.get('/company-upi', adminAuth, adminController.getCompanyUpiId);

// Get payment amounts (admin only)
router.get('/payment-amounts', adminAuth, adminController.getPaymentAmounts);

// Get dashboard statistics (admin only)
router.get('/dashboard-stats', adminAuth, adminController.getDashboardStats);

// Get all users (admin only)
router.get('/users', adminAuth, adminController.getAllUsers);

// Get network structure (admin only)
router.get('/network', adminAuth, adminController.getNetworkStructure);

// E-PIN Management routes
router.get('/epins/stats', adminAuth, adminController.getEpinStats);
router.post('/epins/toggle-status', adminAuth, adminController.toggleEpinStatus);
router.get('/epins/usage-report', adminAuth, adminController.getEpinUsageReport);

// User lookup for E-PIN allocation
router.get('/user/:username', adminAuth, adminController.getUserByUsername);

// User Management routes
router.get('/users/all', adminAuth, adminController.getAllUsers);
router.get('/users/:userId/details', adminAuth, adminController.getUserDetails);
router.put('/users/:userId', adminAuth, adminController.updateUser);
router.post('/users/:userId/login-as', adminAuth, adminController.loginAsUser);
router.post('/users/:userId/change-password', adminAuth, adminController.changeUserPassword);
// Delete route removed - user deletion functionality disabled

module.exports = router; 