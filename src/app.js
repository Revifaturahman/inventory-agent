require('dotenv').config();
const express = require('express');
const apiRoutes = require('./routes');
const { errorHandler, AppError } = require('./middleware/errorHandler');

const app = express();

// Global Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api', apiRoutes);

// Fallback 404 handler for undefined routes
app.use((req, res, next) => {
  next(new AppError(`Route '${req.originalUrl}' not found`, 404));
});

// Centralized Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
    console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
  });
}

module.exports = app;
