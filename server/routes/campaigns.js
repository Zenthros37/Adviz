const express = require('express');
const { body, param } = require('express-validator');
const {
  createCampaign,
  getAllCampaigns,
  getCampaign,
  updateCampaign,
  deleteCampaign,
  getUserCampaigns,
  updateCampaignViews
} = require('../controllers/campaignController');
const { authMiddleware, authorizeRoles } = require('../middlewares/auth');
const { apiLimiter } = require('../middlewares/rateLimiter');

const router = express.Router();

// Validation rules
const campaignValidation = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  body('platform')
    .isIn(['Instagram', 'YouTube', 'TikTok', 'Twitter', 'Facebook', 'LinkedIn', 'Other'])
    .withMessage('Invalid platform'),
  body('rewardRate')
    .isNumeric()
    .isFloat({ min: 1 })
    .withMessage('Reward rate must be at least ₹1 per 1000 views'),
  body('budget')
    .isNumeric()
    .isFloat({ min: 1000 })
    .withMessage('Minimum budget is ₹1000'),
  body('category')
    .isIn(['Technology', 'Fashion', 'Food', 'Travel', 'Health', 'Education', 'Entertainment', 'Sports', 'Lifestyle', 'Other'])
    .withMessage('Invalid category'),
  body('endDate')
    .isISO8601()
    .withMessage('End date must be a valid date'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),
  body('requirements')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Requirements cannot exceed 500 characters'),
  body('maxParticipants')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('Max participants must be between 1 and 1000'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array')
];

const updateCampaignValidation = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  body('platform')
    .optional()
    .isIn(['Instagram', 'YouTube', 'TikTok', 'Twitter', 'Facebook', 'LinkedIn', 'Other'])
    .withMessage('Invalid platform'),
  body('rewardRate')
    .optional()
    .isNumeric()
    .isFloat({ min: 1 })
    .withMessage('Reward rate must be at least ₹1 per 1000 views'),
  body('budget')
    .optional()
    .isNumeric()
    .isFloat({ min: 1000 })
    .withMessage('Minimum budget is ₹1000'),
  body('category')
    .optional()
    .isIn(['Technology', 'Fashion', 'Food', 'Travel', 'Health', 'Education', 'Entertainment', 'Sports', 'Lifestyle', 'Other'])
    .withMessage('Invalid category'),
  body('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid date'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),
  body('status')
    .optional()
    .isIn(['live', 'paused', 'completed', 'draft'])
    .withMessage('Invalid status')
];

const campaignIdValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid campaign ID')
];

// Routes
router.post('/', authMiddleware, authorizeRoles('business'), apiLimiter, campaignValidation, createCampaign);
router.get('/', apiLimiter, getAllCampaigns);
router.get('/my-campaigns', authMiddleware, authorizeRoles('business'), apiLimiter, getUserCampaigns);
router.get('/:id', campaignIdValidation, apiLimiter, getCampaign);
router.put('/:id', authMiddleware, authorizeRoles('business'), apiLimiter, campaignIdValidation, updateCampaignValidation, updateCampaign);
router.delete('/:id', authMiddleware, authorizeRoles('business'), apiLimiter, campaignIdValidation, deleteCampaign);
router.post('/update-views', authMiddleware, authorizeRoles('business'), apiLimiter, updateCampaignViews);

module.exports = router;

