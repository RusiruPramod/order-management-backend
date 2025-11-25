import Joi from 'joi';

export const createOrderValidation = (data) => {
  const schema = Joi.object({
    product: Joi.string().required().messages({
      'string.empty': 'Product ID is required'
    }),
    quantity: Joi.number().integer().min(1).required().messages({
      'number.base': 'Quantity must be a number',
      'number.integer': 'Quantity must be an integer',
      'number.min': 'Quantity must be at least 1',
      'any.required': 'Quantity is required'
    }),
    fullName: Joi.string().min(2).max(50).required().messages({
      'string.empty': 'Full name is required',
      'string.min': 'Full name must be at least 2 characters long',
      'string.max': 'Full name cannot exceed 50 characters'
    }),
    mobile: Joi.string().pattern(/^[6-9]\d{9}$/).required().messages({
      'string.pattern.base': 'Please provide a valid 10-digit mobile number',
      'string.empty': 'Mobile number is required'
    }),
    address: Joi.object({
      street: Joi.string().max(100).required().messages({
        'string.empty': 'Street address is required',
        'string.max': 'Street address cannot exceed 100 characters'
      }),
      city: Joi.string().max(50).required().messages({
        'string.empty': 'City is required',
        'string.max': 'City cannot exceed 50 characters'
      }),
      state: Joi.string().max(50).required().messages({
        'string.empty': 'State is required',
        'string.max': 'State cannot exceed 50 characters'
      }),
      zipCode: Joi.string().max(10).required().messages({
        'string.empty': 'ZIP code is required',
        'string.max': 'ZIP code cannot exceed 10 characters'
      }),
      landmark: Joi.string().max(100).optional()
    }).required()
  });

  return schema.validate(data);
};

export const updateOrderStatusValidation = (data) => {
  const schema = Joi.object({
    status: Joi.string().valid(
      'pending', 
      'received', 
      'processing', 
      'issued', 
      'sent-to-courier', 
      'in-transit', 
      'delivered', 
      'cancelled'
    ).required().messages({
      'any.only': 'Invalid order status',
      'any.required': 'Status is required'
    }),
    note: Joi.string().max(200).optional()
  });

  return schema.validate(data);
};

export const assignCourierValidation = (data) => {
  const schema = Joi.object({
    courierId: Joi.string().required().messages({
      'string.empty': 'Courier ID is required'
    })
  });

  return schema.validate(data);
};

export const updateDeliveryStatusValidation = (data) => {
  const schema = Joi.object({
    status: Joi.string().valid(
      'sent-to-courier', 
      'in-transit', 
      'delivered'
    ).required().messages({
      'any.only': 'Invalid delivery status',
      'any.required': 'Status is required'
    }),
    note: Joi.string().max(200).optional()
  });

  return schema.validate(data);
};

export const orderQueryValidation = (data) => {
  const schema = Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    status: Joi.string().valid(
      'pending', 
      'received', 
      'processing', 
      'issued', 
      'sent-to-courier', 
      'in-transit', 
      'delivered', 
      'cancelled'
    ),
    product: Joi.string(),
    startDate: Joi.date(),
    endDate: Joi.date(),
    search: Joi.string().max(100)
  });

  return schema.validate(data);
};

export default {
  createOrderValidation,
  updateOrderStatusValidation,
  assignCourierValidation,
  updateDeliveryStatusValidation,
  orderQueryValidation
};