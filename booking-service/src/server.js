require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const bookingRoutes = require('./routes/bookingRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
app.use(express.json());
app.use(cors());
app.use(morgan('dev'));

// Connect to DB
connectDB();

app.use('/', bookingRoutes);
app.use('/admin', adminRoutes);

app.get('/health', (req, res) => res.json({ status: 'Booking Service OK' }));

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => {
  console.log(`Booking Service running on port ${PORT}`);
});
