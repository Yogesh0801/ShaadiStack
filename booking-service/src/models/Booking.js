const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  customer_id: {
    type: String, // from Auth service JWT User ID
    required: true
  },
  vendor_id: {
    type: String, // from VendorProfile in Listing service
    required: true
  },
  service_id: {
    type: String, // ID of Service in Listing service
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['PENDING', 'APPROVED', 'CONFIRMED', 'REJECTED', 'CANCELLED'],
    default: 'PENDING'
  },
  total_price: Number
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
