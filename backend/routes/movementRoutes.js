const express = require('express');
const router = express.Router();
const movementController = require('../controllers/movementController');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

router.use(authenticateToken);

router.post('/out', authorizeRoles('ADMIN', 'STAFF'), movementController.recordOut);
router.post('/in', authorizeRoles('ADMIN', 'STAFF'), movementController.recordIn);
router.get('/overdue', movementController.getOverdueGoats);
router.get('/history', movementController.getMovementHistory);
router.get('/', movementController.getMovementHistory);

module.exports = router;
