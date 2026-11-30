const express = require('express');
const router = express.Router();
const {
  getSummary,
  getAnalytics,
  getSmartInsights,
  getMonthlyComparison,
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/summary', getSummary);
router.get('/analytics', getAnalytics);
router.get('/insights', getSmartInsights);
router.get('/comparison', getMonthlyComparison);

module.exports = router;
