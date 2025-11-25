import express from 'express';
import { body } from 'express-validator';
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImages,
  deleteProductImage,
  getLowStockProducts
} from '../controllers/productController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import handleValidationErrors from '../middleware/validationMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

const productValidation = [
  body('name').notEmpty().withMessage('Product name is required'),
  body('description').notEmpty().withMessage('Product description is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('category').isIn(['herbal-cream', 'oil', 'capsule', 'powder', 'other']).withMessage('Valid category is required'),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer')
];

router.get('/', getProducts);
router.get('/low-stock', protect, authorize('admin'), getLowStockProducts);
router.get('/:id', getProduct);
router.post('/', protect, authorize('admin'), productValidation, handleValidationErrors, createProduct);
router.put('/:id', protect, authorize('admin'), updateProduct);
router.delete('/:id', protect, authorize('admin'), deleteProduct);
router.post('/:id/images', protect, authorize('admin'), upload.array('images', 5), uploadProductImages);
router.delete('/:id/images/:imageId', protect, authorize('admin'), deleteProductImage);

export default router;