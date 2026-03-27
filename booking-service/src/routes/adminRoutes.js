const express = require('express');
const { verifyToken, checkRole } = require('../middleware/auth');
const { getAllBookings } = require('../controllers/adminController');
const router = express.Router();

// All admin routes require admin role
router.use(verifyToken, checkRole(['ADMIN']));

router.get('/bookings', getAllBookings);

module.exports = router;