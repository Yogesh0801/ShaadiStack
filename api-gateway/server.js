require('dotenv').config();
const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(morgan('dev'));

// Routing setup
app.use(
  '/api/auth',
  createProxyMiddleware({
    target: 'http://auth-service:3001',
    changeOrigin: true,
    // Forward to auth-service routes like /login, /register, /health
    pathRewrite: { '^/api/auth': '' },
  })
);
app.use(
  '/api/listings',
  createProxyMiddleware({
    target: 'http://listing-service:3002',
    changeOrigin: true,
    // Forward to listing-service routes like /vendors, /services
    pathRewrite: { '^/api/listings': '' },
  })
);
app.use(
  '/api/bookings',
  createProxyMiddleware({
    target: 'http://booking-service:3003',
    changeOrigin: true,
    // Forward to booking-service routes like /, /customer/:id, /vendor/:id
    pathRewrite: { '^/api/bookings': '' },
  })
);

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'Gateway is running' });
});

app.listen(PORT, () => {
    console.log(`API Gateway is running on port ${PORT}`);
});
