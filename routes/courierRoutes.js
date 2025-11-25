import express from 'express';
import {
  getCouriers,
  getCourierProfile,
  updateCourierProfile,
  updateAvailability,
  updateLocation,
  getCourierStats,
  getAvailableCouriers
} from '../controllers/courierController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, authorize('admin'), getCouriers);
router.get('/available', protect, authorize('admin'), getAvailableCouriers);
router.get('/profile', protect, authorize('courier'), getCourierProfile);
router.get('/stats', protect, authorize('courier'), getCourierStats);
router.put('/profile', protect, authorize('courier'), updateCourierProfile);
router.put('/availability', protect, authorize('courier'), updateAvailability);
router.put('/location', protect, authorize('courier'), updateLocation);

export default router;