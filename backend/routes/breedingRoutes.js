const express = require('express');
const router = express.Router();
const breedingController = require('../controllers/breedingController');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

router.use(authenticateToken);

router.get('/', breedingController.getBreedingRecords);
router.post('/', authorizeRoles('ADMIN', 'STAFF', 'VETERINARIAN'), breedingController.createBreedingRecord);

module.exports = router;
