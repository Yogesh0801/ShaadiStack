const express = require('express');
const { getVendors, createVendorProfile, addService } = require('../controllers/listingController');
const router = express.Router();

router.get('/vendors', getVendors);
router.post('/vendors', createVendorProfile);
router.post('/services', addService);

module.exports = router;
