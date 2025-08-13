const express = require('express');
const router = express.Router();
const earningsController = require('../controllers/earningsController');
const auth = require('../middleware/auth');
const kycGuard = require('../middleware/kycGuard');

// All earnings routes require KYC verification
router.use(auth, kycGuard);

router.get('/overview', earningsController.getEarningsOverview);
router.get('/level-progress', earningsController.getLevelProgress);
router.get('/transactions', earningsController.getTransactionHistory);
router.get('/test', earningsController.testEarnings);
router.get('/level/:level/transactions', earningsController.getLevelTransactions);
router.get('/level/:level/transactions/paginated', earningsController.getLevelTransactionsPaginated);

module.exports = router;