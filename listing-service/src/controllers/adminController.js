const VendorProfile = require('../models/VendorProfile');

exports.getPendingVendors = async (req, res) => {
    try {
        const vendors = await VendorProfile.find({ approved: false });
        res.json(vendors);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.approveVendor = async (req, res) => {
    try {
        const { id } = req.params;
        const vendor = await VendorProfile.findByIdAndUpdate(id, { approved: true }, { new: true });
        if (!vendor) return res.status(404).json({ error: 'Vendor not found' });
        res.json(vendor);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.rejectVendor = async (req, res) => {
    try {
        const { id } = req.params;
        const vendor = await VendorProfile.findByIdAndDelete(id);
        if (!vendor) return res.status(404).json({ error: 'Vendor not found' });
        res.json({ message: 'Vendor rejected and deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};