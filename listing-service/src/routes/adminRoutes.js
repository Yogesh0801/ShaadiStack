const express = require('express');
const { verifyToken, checkRole } = require('../middleware/auth');
const { getPendingVendors, approveVendor, rejectVendor } = require('../controllers/adminController');
const router = express.Router();

// All admin routes require admin role
router.use(verifyToken, checkRole(['ADMIN']));

router.get('/vendors/pending', getPendingVendors);
router.put('/vendors/:id/approve', approveVendor);
router.delete('/vendors/:id/reject', rejectVendor);

module.exports = router;