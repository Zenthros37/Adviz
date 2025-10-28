const express = require('express');
const {
  getBusinessAnalytics,
  getCreatorAnalytics,
  getDashboardStats
} = require('../controllers/analyticsController');
const { authMiddleware, authorizeRoles } = require('../middlewares/auth');
const { apiLimiter } = require('../middlewares/rateLimiter');

const router = express.Router();

// Routes
router.get('/dashboard', authMiddleware, apiLimiter, getDashboardStats);
router.get('/business/me', authMiddleware, authorizeRoles('business'), apiLimiter, getBusinessAnalytics);
router.get('/creator/me', authMiddleware, authorizeRoles('creator'), apiLimiter, getCreatorAnalytics);

module.exports = router;

