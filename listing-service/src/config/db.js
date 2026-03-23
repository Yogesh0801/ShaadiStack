const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/listing_db');
        console.log('MongoDB Listing Database connected');
    } catch (err) {
        console.error('Database connection failed', err);
        process.exit(1);
    }
};

module.exports = connectDB;
