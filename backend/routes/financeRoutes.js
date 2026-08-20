const express = require('express');
const router = express.Router();
const financeController = require('../controllers/financeController');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

router.use(authenticateToken);

router.get('/sales', financeController.getSales);
router.post('/sales', authorizeRoles('ADMIN', 'STAFF'), financeController.createSale);

router.get('/expenses', financeController.getExpenses);
router.post('/expenses', authorizeRoles('ADMIN', 'STAFF'), financeController.createExpense);

module.exports = router;
