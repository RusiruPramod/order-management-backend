import Joi from 'joi';

export const createUserValidation = (data) => {
  const schema = Joi.object({
    fullName: Joi.string().min(2).max(50).required().messages({
      'string.empty': 'Full name is required',
      'string.min': 'Full name must be at least 2 characters long',
      'string.max': 'Full name cannot exceed 50 characters'
    }),
    email: Joi.string().email().required().messages({
      'string.email': 'Please provide a valid email',
      'string.empty': 'Email is required'
    }),
    password: Joi.string().min(6).required().messages({
      'string.min': 'Password must be at least 6 characters long',
      'string.empty': 'Password is required'
    }),
    mobile: Joi.string().pattern(/^[6-9]\d{9}$/).required().messages({
      'string.pattern.base': 'Please provide a valid 10-digit mobile number',
      'string.empty': 'Mobile number is required'
    }),
    role: Joi.string().valid('user', 'admin', 'courier').required().messages({
      'any.only': 'Role must be user, admin, or courier',
      'any.required': 'Role is required'
    }),
    address: Joi.object({
      street: Joi.string().max(100),
      city: Joi.string().max(50),
      state: Joi.string().max(50),
      zipCode: Joi.string().max(10)
    }).optional(),
    vehicleType: Joi.when('role', {
      is: 'courier',
      then: Joi.string().valid('bike', 'scooter', 'car', 'truck').required().messages({
        'any.only': 'Vehicle type must be bike, scooter, car, or truck',
        'any.required': 'Vehicle type is required for courier'
      }),
      otherwise: Joi.optional()
    }),
    vehicleNumber: Joi.when('role', {
      is: 'courier',
      then: Joi.string().required().messages({
        'string.empty': 'Vehicle number is required for courier'
      }),
      otherwise: Joi.optional()
    }),
    licenseNumber: Joi.when('role', {
      is: 'courier',
      then: Joi.string().required().messages({
        'string.empty': 'License number is required for courier'
      }),
      otherwise: Joi.optional()
    })
  });

  return schema.validate(data);
};

export const updateUserValidation = (data) => {
  const schema = Joi.object({
    fullName: Joi.string().min(2).max(50),
    email: Joi.string().email(),
    mobile: Joi.string().pattern(/^[6-9]\d{9}$/),
    role: Joi.string().valid('user', 'admin', 'courier'),
    address: Joi.object({
      street: Joi.string().max(100),
      city: Joi.string().max(50),
      state: Joi.string().max(50),
      zipCode: Joi.string().max(10)
    }),
    isActive: Joi.boolean()
  });

  return schema.validate(data);
};

export const userQueryValidation = (data) => {
  const schema = Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    role: Joi.string().valid('user', 'admin', 'courier'),
    search: Joi.string().max(100)
  });

  return schema.validate(data);
};

export default {
  createUserValidation,
  updateUserValidation,
  userQueryValidation
};