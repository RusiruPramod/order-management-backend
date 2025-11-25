import express from 'express';
import { body } from 'express-validator';
import {
  createOrder,
  getOrders,
  getMyOrders,
  getOrder,
  updateOrderStatus,
  assignCourier,
  getCourierOrders,
  updateDeliveryStatus
} from '../controllers/orderController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import handleValidationErrors from '../middleware/validationMiddleware.js';
import { orderLimiter } from '../middleware/rateLimit.js';

const router = express.Router();

const orderValidation = [
  body('product').isMongoId().withMessage('Valid product ID is required'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('fullName').notEmpty().withMessage('Full name is required'),
  body('mobile').matches(/^[0-9]{10}$/).withMessage('Please provide a valid 10-digit mobile number'),
  body('address.street').notEmpty().withMessage('Street address is required'),
  body('address.city').notEmpty().withMessage('City is required'),
  body('address.state').notEmpty().withMessage('State is required'),
  body('address.zipCode').notEmpty().withMessage('ZIP code is required')
];

router.post('/', orderLimiter, protect, orderValidation, handleValidationErrors, createOrder);
router.get('/', protect, authorize('admin'), getOrders);
router.get('/my-orders', protect, getMyOrders);
router.get('/courier/my-orders', protect, authorize('courier'), getCourierOrders);
router.get('/:id', protect, getOrder);
router.put('/:id/status', protect, authorize('admin'), updateOrderStatus);
router.put('/:id/assign-courier', protect, authorize('admin'), assignCourier);
router.put('/:id/delivery-status', protect, authorize('courier'), updateDeliveryStatus);

export default router;