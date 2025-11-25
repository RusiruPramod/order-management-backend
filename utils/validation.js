import mongoose from 'mongoose';

export const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidMobile = (mobile) => {
  const mobileRegex = /^[6-9]\d{9}$/;
  return mobileRegex.test(mobile);
};

export const validatePassword = (password) => {
  const minLength = 6;
  const issues = [];

  if (password.length < minLength) {
    issues.push(`Password must be at least ${minLength} characters long`);
  }

  return {
    isValid: issues.length === 0,
    issues
  };
};

export const isValidStatusTransition = (currentStatus, newStatus) => {
  const validTransitions = {
    'pending': ['received', 'cancelled'],
    'received': ['processing', 'cancelled'],
    'processing': ['issued', 'cancelled'],
    'issued': ['sent-to-courier', 'cancelled'],
    'sent-to-courier': ['in-transit', 'cancelled'],
    'in-transit': ['delivered', 'cancelled'],
    'delivered': [],
    'cancelled': []
  };

  return validTransitions[currentStatus]?.includes(newStatus) || false;
};

export default {
  isValidObjectId,
  isValidEmail,
  isValidMobile,
  validatePassword,
  isValidStatusTransition
};