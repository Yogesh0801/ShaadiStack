require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const listingRoutes = require('./routes/listingRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
app.use(express.json());
app.use(cors());
app.use(morgan('dev'));

// Connect to DB
connectDB();

app.use('/', listingRoutes);
app.use('/admin', adminRoutes);

app.get('/health', (req, res) => res.json({ status: 'Listing Service OK' }));

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`Listing Service running on port ${PORT}`);
});
