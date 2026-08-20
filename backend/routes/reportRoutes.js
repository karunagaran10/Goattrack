const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.use(authenticateToken);

router.get('/summary', reportController.getDashboardSummary);
router.get('/daily', reportController.getDailyReport);
router.get('/monthly', reportController.getMonthlyReport);

module.exports = router;
