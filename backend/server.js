import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import connectDB from './config/database.js';
import logRoutes from './routes/logRoutes.js';
import { apiLimiter } from './middleware/rateLimiter.js';

dotenv.config();

const app = express();

connectDB();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/', apiLimiter);

app.use('/api/logs', logRoutes);

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'AI Bug Tracker API is running',
    timestamp: new Date().toISOString()
  });
});

app.get('/', (req, res) => {
  res.json({
    message: 'AI Bug Tracker - Smart Debug Assistant API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      logs: '/api/logs',
      upload: '/api/logs/upload',
      stats: '/api/logs/stats'
    }
  });
});

app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

app.use((err, req, res, next) => {
  console.error('Server Error:', err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`
🚀 AI Bug Tracker API Server Started
📡 Port: ${PORT}
🌍 Environment: ${process.env.NODE_ENV || 'development'}
📝 API Docs: http://localhost:${PORT}
  `);
});


export default app;
