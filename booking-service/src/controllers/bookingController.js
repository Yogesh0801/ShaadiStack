const Booking = require('../models/Booking');
const Availability = require('../models/Availability');

exports.createBooking = async (req, res) => {
  try {
    const { customer_id, vendor_id, service_id, date, total_price } = req.body;
    
    // Normalize date to start of day for comparison
    const bookingDate = new Date(date);
    bookingDate.setHours(0,0,0,0);

    const availability = await Availability.findOne({ 
        vendor_id, 
        date: bookingDate 
    });

    if (availability && availability.is_booked) {
        return res.status(400).json({ error: 'Vendor is not available on this date' });
    }

    const booking = await Booking.create({
        customer_id, vendor_id, service_id, date: bookingDate, total_price, status: 'PENDING'
    });

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, vendor_id } = req.body; 

    const booking = await Booking.findOne({ _id: id, vendor_id });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    
    booking.status = status;
    await booking.save();

    if (status === 'APPROVED' || status === 'CONFIRMED') {
        const bookingDate = new Date(booking.date);
        bookingDate.setHours(0,0,0,0);
        
        await Availability.findOneAndUpdate(
            { vendor_id, date: bookingDate },
            { is_booked: true },
            { upsert: true, new: true }
        );
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getBookingsByCustomer = async (req, res) => {
  try {
    const { customer_id } = req.params;
    const bookings = await Booking.find({ customer_id }).sort({ date: -1 }).lean();
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getBookingsByVendor = async (req, res) => {
  try {
    const { vendor_id } = req.params;
    const bookings = await Booking.find({ vendor_id }).sort({ date: -1 }).lean();
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
