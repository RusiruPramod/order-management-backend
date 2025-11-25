import express from 'express';
import {
  getDashboardStats,
  getRevenueAnalytics,
  getProductAnalytics,
  getCourierPerformance
} from '../controllers/analyticsController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/dashboard', protect, authorize('admin'), getDashboardStats);
router.get('/revenue', protect, authorize('admin'), getRevenueAnalytics);
router.get('/products', protect, authorize('admin'), getProductAnalytics);
router.get('/couriers', protect, authorize('admin'), getCourierPerformance);

export default router;