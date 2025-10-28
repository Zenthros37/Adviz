const express = require('express');
const { body, param } = require('express-validator');
const {
  joinCampaign,
  leaveCampaign,
  getMyCampaigns,
  getEarnings,
  requestWithdrawal,
  getWithdrawalHistory
} = require('../controllers/creatorController');
const { authMiddleware, authorizeRoles } = require('../middlewares/auth');
const { apiLimiter } = require('../middlewares/rateLimiter');

const router = express.Router();

// Validation rules
const campaignIdValidation = [
  param('campaignId')
    .isMongoId()
    .withMessage('Invalid campaign ID')
];

const withdrawalValidation = [
  body('amount')
    .isNumeric()
    .isFloat({ min: 100 })
    .withMessage('Minimum withdrawal amount is ₹100'),
  body('paymentMethod')
    .isIn(['bank_transfer', 'upi', 'wallet'])
    .withMessage('Invalid payment method'),
  body('paymentDetails')
    .isObject()
    .withMessage('Payment details must be an object')
];

// Routes
router.post('/join/:campaignId', authMiddleware, authorizeRoles('creator'), apiLimiter, campaignIdValidation, joinCampaign);
router.post('/leave/:campaignId', authMiddleware, authorizeRoles('creator'), apiLimiter, campaignIdValidation, leaveCampaign);
router.get('/my-campaigns', authMiddleware, authorizeRoles('creator'), apiLimiter, getMyCampaigns);
router.get('/earnings', authMiddleware, authorizeRoles('creator'), apiLimiter, getEarnings);
router.post('/withdraw', authMiddleware, authorizeRoles('creator'), apiLimiter, withdrawalValidation, requestWithdrawal);
router.get('/withdrawals', authMiddleware, authorizeRoles('creator'), apiLimiter, getWithdrawalHistory);

module.exports = router;

