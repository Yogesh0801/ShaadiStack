const express = require('express');
const { createBooking, updateBookingStatus, getBookingsByCustomer, getBookingsByVendor } = require('../controllers/bookingController');
const router = express.Router();

router.post('/', createBooking);
router.patch('/:id/status', updateBookingStatus);

// Dashboard reads
router.get('/customer/:customer_id', getBookingsByCustomer);
router.get('/vendor/:vendor_id', getBookingsByVendor);

module.exports = router;
