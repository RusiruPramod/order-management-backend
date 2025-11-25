import Joi from 'joi';

export const registerValidation = (data) => {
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
    role: Joi.string().valid('user', 'admin', 'courier').default('user').messages({
      'any.only': 'Role must be user, admin, or courier'
    })
  });

  return schema.validate(data);
};

export const loginValidation = (data) => {
  const schema = Joi.object({
    email: Joi.string().email().required().messages({
      'string.email': 'Please provide a valid email',
      'string.empty': 'Email is required'
    }),
    password: Joi.string().required().messages({
      'string.empty': 'Password is required'
    })
  });

  return schema.validate(data);
};

export const forgotPasswordValidation = (data) => {
  const schema = Joi.object({
    email: Joi.string().email().required().messages({
      'string.email': 'Please provide a valid email',
      'string.empty': 'Email is required'
    })
  });

  return schema.validate(data);
};

export const resetPasswordValidation = (data) => {
  const schema = Joi.object({
    token: Joi.string().required().messages({
      'string.empty': 'Reset token is required'
    }),
    password: Joi.string().min(6).required().messages({
      'string.min': 'Password must be at least 6 characters long',
      'string.empty': 'Password is required'
    })
  });

  return schema.validate(data);
};

export const updateProfileValidation = (data) => {
  const schema = Joi.object({
    fullName: Joi.string().min(2).max(50).messages({
      'string.min': 'Full name must be at least 2 characters long',
      'string.max': 'Full name cannot exceed 50 characters'
    }),
    email: Joi.string().email().messages({
      'string.email': 'Please provide a valid email'
    }),
    mobile: Joi.string().pattern(/^[6-9]\d{9}$/).messages({
      'string.pattern.base': 'Please provide a valid 10-digit mobile number'
    }),
    address: Joi.object({
      street: Joi.string().max(100),
      city: Joi.string().max(50),
      state: Joi.string().max(50),
      zipCode: Joi.string().max(10)
    })
  });

  return schema.validate(data);
};

export default {
  registerValidation,
  loginValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  updateProfileValidation
};