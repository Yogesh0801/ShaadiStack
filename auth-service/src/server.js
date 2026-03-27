require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
app.use(express.json());
app.use(cors());
app.use(morgan('dev'));

// Connect to DB
connectDB();

app.use('/', authRoutes);
app.use('/admin', adminRoutes);

app.get('/health', (req, res) => res.json({ status: 'Auth Service OK' }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Auth Service running on port ${PORT}`);
});
