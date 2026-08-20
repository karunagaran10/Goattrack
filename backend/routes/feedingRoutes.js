const express = require('express');
const router = express.Router();
const feedingController = require('../controllers/feedingController');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

router.use(authenticateToken);

router.get('/', feedingController.getFeedingRecords);
router.post('/', authorizeRoles('ADMIN', 'STAFF'), feedingController.createFeedingRecord);

module.exports = router;
