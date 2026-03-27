const Booking = require('../models/Booking');

exports.getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find().populate('customer_id vendor_id service_id');
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};