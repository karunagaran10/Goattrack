const express = require('express');
const router = express.Router();
const vaccinationController = require('../controllers/vaccinationController');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

router.use(authenticateToken);

router.get('/', vaccinationController.getVaccinations);
router.post('/', authorizeRoles('ADMIN', 'STAFF', 'VETERINARIAN'), vaccinationController.createVaccination);

module.exports = router;
