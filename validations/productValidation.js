import Joi from 'joi';

export const createProductValidation = (data) => {
  const schema = Joi.object({
    name: Joi.string().min(2).max(100).required().messages({
      'string.empty': 'Product name is required',
      'string.min': 'Product name must be at least 2 characters long',
      'string.max': 'Product name cannot exceed 100 characters'
    }),
    description: Joi.string().min(10).max(500).required().messages({
      'string.empty': 'Product description is required',
      'string.min': 'Description must be at least 10 characters long',
      'string.max': 'Description cannot exceed 500 characters'
    }),
    price: Joi.number().min(0).required().messages({
      'number.base': 'Price must be a number',
      'number.min': 'Price cannot be negative',
      'any.required': 'Price is required'
    }),
    salePrice: Joi.number().min(0).optional().messages({
      'number.base': 'Sale price must be a number',
      'number.min': 'Sale price cannot be negative'
    }),
    category: Joi.string().valid('herbal-cream', 'oil', 'capsule', 'powder', 'other').required().messages({
      'any.only': 'Category must be herbal-cream, oil, capsule, powder, or other',
      'any.required': 'Category is required'
    }),
    ingredients: Joi.array().items(Joi.string()).optional(),
    benefits: Joi.array().items(Joi.string()).optional(),
    usageInstructions: Joi.string().max(1000).optional(),
    stock: Joi.number().integer().min(0).required().messages({
      'number.base': 'Stock must be a number',
      'number.integer': 'Stock must be an integer',
      'number.min': 'Stock cannot be negative',
      'any.required': 'Stock is required'
    }),
    lowStockAlert: Joi.number().integer().min(0).default(10),
    tags: Joi.array().items(Joi.string()).optional(),
    weight: Joi.object({
      value: Joi.number().min(0),
      unit: Joi.string().valid('g', 'kg', 'ml', 'l')
    }).optional(),
    expiryDate: Joi.date().optional(),
    manufacturer: Joi.string().max(100).optional()
  });

  return schema.validate(data);
};

export const updateProductValidation = (data) => {
  const schema = Joi.object({
    name: Joi.string().min(2).max(100),
    description: Joi.string().min(10).max(500),
    price: Joi.number().min(0),
    salePrice: Joi.number().min(0),
    category: Joi.string().valid('herbal-cream', 'oil', 'capsule', 'powder', 'other'),
    ingredients: Joi.array().items(Joi.string()),
    benefits: Joi.array().items(Joi.string()),
    usageInstructions: Joi.string().max(1000),
    stock: Joi.number().integer().min(0),
    lowStockAlert: Joi.number().integer().min(0),
    tags: Joi.array().items(Joi.string()),
    weight: Joi.object({
      value: Joi.number().min(0),
      unit: Joi.string().valid('g', 'kg', 'ml', 'l')
    }),
    expiryDate: Joi.date(),
    manufacturer: Joi.string().max(100),
    isActive: Joi.boolean()
  });

  return schema.validate(data);
};

export const productQueryValidation = (data) => {
  const schema = Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    category: Joi.string().valid('herbal-cream', 'oil', 'capsule', 'powder', 'other'),
    search: Joi.string().max(100),
    minPrice: Joi.number().min(0),
    maxPrice: Joi.number().min(0),
    inStock: Joi.boolean()
  });

  return schema.validate(data);
};

export default {
  createProductValidation,
  updateProductValidation,
  productQueryValidation
};