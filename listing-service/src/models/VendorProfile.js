const mongoose = require('mongoose');

const vendorProfileSchema = new mongoose.Schema({
  user_id: {
    type: String, // String ID from Auth service
    required: true,
    unique: true
  },
  business_name: {
    type: String,
    required: true
  },
  description: String,
  location: String,
  approved: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

module.exports = mongoose.model('VendorProfile', vendorProfileSchema);
