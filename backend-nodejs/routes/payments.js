const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const auth = require('../middleware/auth');
const kycGuard = require('../middleware/kycGuard');

// All payment routes require KYC verification
router.use(auth, kycGuard);

// Get pending payments for a user
router.post('/pending', auth, paymentController.getPendingPayments);

// Submit UTR number for a payment
router.post('/submit-utr', auth, paymentController.submitUtr);

// Get payments for approval (for upline users)
router.post('/for-approval', auth, paymentController.getPaymentsForApproval);

// Approve or reject a payment
router.post('/approve', auth, paymentController.approvePayment);

// Get company payments for approval (admin only)
router.get('/company-for-approval', auth, paymentController.getCompanyPaymentsForApproval);

// Approve or reject company payment (admin only)
router.post('/approve-company', auth, paymentController.approveCompanyPayment);

// Reject company payment (admin only)
router.post('/reject-company', auth, paymentController.rejectCompanyPayment);

// Update payment status (admin only)
router.post('/update-status', auth, paymentController.updatePaymentStatus);

// Get payment history with pagination and filters
router.get('/history', auth, paymentController.getPaymentHistory);

// Get user's help history (given and received helps)
router.get('/help-history', paymentController.getUserHelpHistory);

module.exports = router; 