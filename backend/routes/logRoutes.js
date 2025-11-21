import express from 'express';
import { upload, handleUploadError } from '../middleware/upload.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';
import {
  uploadLog,
  getAllLogs,
  getLogById,
  deleteLog,
  getStats
} from '../controllers/logController.js';

const router = express.Router();

router.post('/upload', uploadLimiter, upload.single('logFile'), handleUploadError, uploadLog);

router.get('/', getAllLogs);

router.get('/stats', getStats);

router.get('/:id', getLogById);

router.delete('/:id', deleteLog);

export default router;
