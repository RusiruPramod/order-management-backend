import moment from 'moment';

export const formatDate = (date, format = 'DD MMM YYYY, hh:mm A') => {
  return moment(date).format(format);
};

export const calculateExpectedDelivery = () => {
  const minDays = 3;
  const maxDays = 7;
  const randomDays = Math.floor(Math.random() * (maxDays - minDays + 1)) + minDays;
  
  return moment().add(randomDays, 'days').toDate();
};

export const generateOrderNumber = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `ORD-${timestamp}-${random}`;
};

export const generateTrackingNumber = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `TRK${timestamp}${random}`.slice(0, 15);
};

export const calculateOrderTotal = (price, quantity, discount = 0) => {
  const subtotal = price * quantity;
  const discountAmount = (subtotal * discount) / 100;
  return subtotal - discountAmount;
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount);
};

export const paginate = (data, page = 1, limit = 10) => {
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;

  const results = {
    data: data.slice(startIndex, endIndex),
    pagination: {
      current: parseInt(page),
      total: Math.ceil(data.length / limit),
      results: {
        total: data.length,
        returned: Math.min(limit, data.length - startIndex)
      }
    }
  };

  return results;
};

export const capitalizeWords = (str) => {
  return str.replace(/\w\S*/g, (txt) => {
    return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
  });
};

export const isEmpty = (value) => {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim().length === 0;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  return false;
};

export default {
  formatDate,
  calculateExpectedDelivery,
  generateOrderNumber,
  generateTrackingNumber,
  calculateOrderTotal,
  formatCurrency,
  paginate,
  capitalizeWords,
  isEmpty
};