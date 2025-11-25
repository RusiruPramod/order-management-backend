import express from 'express';
import { body } from 'express-validator';
import {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  getCouriers
} from '../controllers/userController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import handleValidationErrors from '../middleware/validationMiddleware.js';

const router = express.Router();

const createUserValidation = [
  body('fullName').notEmpty().withMessage('Full name is required'),
  body('email').isEmail().withMessage('Please include a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('mobile').matches(/^[0-9]{10}$/).withMessage('Please provide a valid 10-digit mobile number'),
  body('role').isIn(['user', 'admin', 'courier']).withMessage('Role must be user, admin, or courier')
];

router.get('/', protect, authorize('admin'), getUsers);
router.get('/couriers', protect, authorize('admin'), getCouriers);
router.get('/:id', protect, authorize('admin'), getUser);
router.post('/', protect, authorize('admin'), createUserValidation, handleValidationErrors, createUser);
router.put('/:id', protect, authorize('admin'), updateUser);
router.delete('/:id', protect, authorize('admin'), deleteUser);

export default router;