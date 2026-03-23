const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  vendor_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'VendorProfile',
    required: true
  },
  category: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  description: String,
  base_price: Number
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);
