
require('dotenv').config();
const financeRoutes = require('./routes/financeRoutes');
const express = require('express');
const cors = require('cors');
const dietRoutes = require('./routes/dietRoutes');
const { connectDB, closeDB } = require('./config/database');
const authRoutes = require('./routes/authRoutes');
const errorMiddleware = require('./middleware/errorMiddleware');
const profileRoutes = require('./routes/profileRoutes');
const app = express();
const exerciseRoutes = require('./routes/exerciseRoutes');
const contentRoutes = require('./routes/contentRoutes');
const logRoutes = require('./routes/logRoutes');
const urDataRoutes = require('./routes/urDataRoutes');

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({
  extended: true,
  limit: '10mb'
}));

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'URAPP backend is running',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/profile', profileRoutes);
// Error handling (must be registered after routes)
app.use('/api/diet', dietRoutes);
app.use('/api/exercise', exerciseRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/log', logRoutes);
app.use('/api/ur-data', urDataRoutes);

app.use(errorMiddleware);

// Start server
const PORT = process.env.PORT || 5000;

let server;

async function startServer() {
  try {
    await connectDB();

    server = app.listen(PORT, () => {
      console.log('================================');
      console.log('URAPP Backend Started');
      console.log(`Port: ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`URL: http://localhost:${PORT}`);
      console.log('================================');
    });

  } catch (error) {
    console.error('Failed to start URAPP backend:', error);
    process.exit(1);
  }
}

// Graceful shutdown
async function shutdown() {
  console.log('Shutting down URAPP backend...');

  if (server) {
    server.close(async () => {
      try {
        await closeDB();
        console.log('MongoDB connection closed');
        process.exit(0);
      } catch (error) {
        console.error('Shutdown error:', error);
        process.exit(1);
      }
    });
  } else {
    await closeDB();
    process.exit(0);
  }
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

startServer();

module.exports = app;
