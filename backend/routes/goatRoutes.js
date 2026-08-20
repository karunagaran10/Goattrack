const express = require('express');
const router = express.Router();
const goatController = require('../controllers/goatController');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

router.use(authenticateToken);

router.get('/', goatController.getGoats);
router.get('/:id', goatController.getGoatById);
router.post('/', authorizeRoles('ADMIN', 'STAFF'), goatController.createGoat);
router.put('/:id', authorizeRoles('ADMIN', 'STAFF'), goatController.updateGoat);
router.delete('/:id', authorizeRoles('ADMIN'), goatController.deleteOrDeactivateGoat);

module.exports = router;
