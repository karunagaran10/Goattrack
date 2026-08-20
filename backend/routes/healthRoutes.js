const express = require('express');
const router = express.Router();
const healthController = require('../controllers/healthController');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

router.use(authenticateToken);

router.get('/', healthController.getHealthRecords);
router.post('/', authorizeRoles('ADMIN', 'STAFF', 'VETERINARIAN'), healthController.createHealthRecord);
router.delete('/:id', authorizeRoles('ADMIN', 'VETERINARIAN'), healthController.deleteHealthRecord);

module.exports = router;
