const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const config = require('./config/env');
const authRoutes = require('./routes/authRoutes');
const workflowRoutes = require('./routes/workflowRoutes');
const executionRoutes = require('./routes/executionRoutes');
const connectionRoutes = require('./routes/connectionRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const errorHandler = require('./middleware/error');

const app = express();

// Set HTTP security headers
app.use(helmet());

// Enable Cross-Origin Resource Sharing limited to CLIENT_URL
app.use(
  cors({
    origin: config.clientUrl,
    credentials: true,
  })
);

// Request logger middleware
app.use(morgan('dev'));

// Gzip compression middleware
app.use(compression());

// JSON and URL-encoded body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Apply rate limits to auth endpoints (max 100 requests per 15 minutes)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: {
    success: false,
    message: 'Too many requests from this IP to auth endpoints, please try again after 15 minutes',
  },
});
app.use('/api/auth', authLimiter);

// Health monitoring endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'healthy',
    timestamp: new Date(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    serverStatus: 'running',
    metadata: {
      platform: 'Agent Flow',
      version: '1.0.0',
    },
  });
});

// Mount route files
app.use('/api/auth', authRoutes);
app.use('/api/workflows', workflowRoutes);
app.use('/api/executions', executionRoutes);
app.use('/api/connections', connectionRoutes);
app.use('/api/notifications', notificationRoutes);

// Catch-all route handler for undefined endpoints (404)
app.use((req, res, next) => {
  const error = new Error(`API Endpoint Not Found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

// Global error handler middleware
app.use(errorHandler);

module.exports = app;
