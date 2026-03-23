const VendorProfile = require('../models/VendorProfile');
const Service = require('../models/Service');

exports.getVendors = async (req, res) => {
  try {
    const vendors = await VendorProfile.find().lean();
    for (const vendor of vendors) {
      vendor.services = await Service.find({ vendor_id: vendor._id });
    }
    res.json(vendors);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createVendorProfile = async (req, res) => {
  try {
    const { user_id, business_name, description, location } = req.body;
    const vendor = await VendorProfile.create({ user_id, business_name, description, location });
    res.status(201).json(vendor);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.addService = async (req, res) => {
  try {
    const { vendor_id, category, name, description, base_price } = req.body;
    const service = await Service.create({ vendor_id, category, name, description, base_price });
    res.status(201).json(service);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
