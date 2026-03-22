const router = require('express').Router();
const { auth, requireRole } = require('../middleware/auth');
const { lookupByVehicle, addViolation, listViolations, getViolationTypes } = require('../controllers/officer.controller');

router.get('/lookup', auth(), requireRole('OFFICER'), lookupByVehicle);
router.get('/violation-types', auth(), requireRole('OFFICER'), getViolationTypes);
router.post('/violations', auth(), requireRole('OFFICER'), addViolation);
router.get('/violations', auth(), requireRole('OFFICER'), listViolations);

module.exports = router;