import Joi from 'joi';

export const createCourierValidation = (data) => {
  const schema = Joi.object({
    vehicleType: Joi.string().valid('bike', 'scooter', 'car', 'truck').required().messages({
      'any.only': 'Vehicle type must be bike, scooter, car, or truck',
      'string.empty': 'Vehicle type is required'
    }),
    vehicleNumber: Joi.string().required().messages({
      'string.empty': 'Vehicle number is required'
    }),
    licenseNumber: Joi.string().required().messages({
      'string.empty': 'License number is required'
    })
  });

  return schema.validate(data);
};

export const updateCourierProfileValidation = (data) => {
  const schema = Joi.object({
    vehicleType: Joi.string().valid('bike', 'scooter', 'car', 'truck').messages({
      'any.only': 'Vehicle type must be bike, scooter, car, or truck'
    }),
    vehicleNumber: Joi.string(),
    licenseNumber: Joi.string(),
    currentLocation: Joi.object({
      latitude: Joi.number().min(-90).max(90),
      longitude: Joi.number().min(-180).max(180),
      address: Joi.string().max(200)
    })
  });

  return schema.validate(data);
};

export const updateAvailabilityValidation = (data) => {
  const schema = Joi.object({
    isAvailable: Joi.boolean().required().messages({
      'boolean.base': 'Availability must be a boolean value',
      'any.required': 'Availability status is required'
    })
  });

  return schema.validate(data);
};

export const updateLocationValidation = (data) => {
  const schema = Joi.object({
    latitude: Joi.number().min(-90).max(90).required().messages({
      'number.min': 'Latitude must be between -90 and 90',
      'number.max': 'Latitude must be between -90 and 90',
      'any.required': 'Latitude is required'
    }),
    longitude: Joi.number().min(-180).max(180).required().messages({
      'number.min': 'Longitude must be between -180 and 180',
      'number.max': 'Longitude must be between -180 and 180',
      'any.required': 'Longitude is required'
    }),
    address: Joi.string().max(200).required().messages({
      'string.empty': 'Address is required',
      'string.max': 'Address cannot exceed 200 characters'
    })
  });

  return schema.validate(data);
};

export default {
  createCourierValidation,
  updateCourierProfileValidation,
  updateAvailabilityValidation,
  updateLocationValidation
};