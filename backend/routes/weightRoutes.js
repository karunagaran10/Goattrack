const express = require('express');
const router = express.Router();
const weightController = require('../controllers/weightController');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

router.use(authenticateToken);

router.get('/', weightController.getWeightRecords);
router.post('/', authorizeRoles('ADMIN', 'STAFF', 'VETERINARIAN'), weightController.createWeightRecord);

module.exports = router;
