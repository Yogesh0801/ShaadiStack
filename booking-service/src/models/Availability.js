const mongoose = require('mongoose');

const availabilitySchema = new mongoose.Schema({
  vendor_id: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  is_booked: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

// Prevent duplicate blocking of same date
availabilitySchema.index({ vendor_id: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Availability', availabilitySchema);
