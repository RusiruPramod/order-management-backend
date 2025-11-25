import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import mongoose from 'mongoose';

// @desc    Get dashboard statistics
// @route   GET /api/analytics/dashboard
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfYear = new Date(today.getFullYear(), 0, 1);

    // Total orders count
    const totalOrders = await Order.countDocuments();
    const todaysOrders = await Order.countDocuments({ createdAt: { $gte: today } });
    const monthlyOrders = await Order.countDocuments({ createdAt: { $gte: startOfMonth } });

    // Revenue calculations
    const revenueStats = await Order.aggregate([
      {
        $match: {
          status: 'delivered',
          createdAt: { $gte: startOfMonth }
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          averageOrderValue: { $avg: '$totalAmount' }
        }
      }
    ]);

    const totalRevenue = revenueStats[0]?.totalRevenue || 0;
    const averageOrderValue = revenueStats[0]?.averageOrderValue || 0;

    // Order status counts
    const orderStatusCounts = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // User counts
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalCouriers = await User.countDocuments({ role: 'courier' });

    // Low stock products
    const lowStockProducts = await Product.countDocuments({
      stock: { $lte: '$lowStockAlert' },
      isActive: true
    });

    const stats = {
      orders: {
        total: totalOrders,
        today: todaysOrders,
        thisMonth: monthlyOrders
      },
      revenue: {
        total: totalRevenue,
        averageOrderValue: Math.round(averageOrderValue * 100) / 100
      },
      users: {
        total: totalUsers,
        couriers: totalCouriers
      },
      products: {
        lowStock: lowStockProducts
      },
      orderStatus: orderStatusCounts.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {})
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard stats',
      error: error.message
    });
  }
};

// @desc    Get revenue analytics
// @route   GET /api/analytics/revenue
// @access  Private/Admin
const getRevenueAnalytics = async (req, res) => {
  try {
    const { period = 'monthly' } = req.query;
    let groupBy, dateFormat;

    switch (period) {
      case 'daily':
        groupBy = { day: { $dayOfMonth: '$createdAt' }, month: { $month: '$createdAt' }, year: { $year: '$createdAt' } };
        dateFormat = '%Y-%m-%d';
        break;
      case 'weekly':
        groupBy = { week: { $week: '$createdAt' }, year: { $year: '$createdAt' } };
        dateFormat = 'Week %U, %Y';
        break;
      case 'yearly':
        groupBy = { year: { $year: '$createdAt' } };
        dateFormat = '%Y';
        break;
      default: // monthly
        groupBy = { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } };
        dateFormat = '%Y-%m';
    }

    const revenueData = await Order.aggregate([
      {
        $match: {
          status: 'delivered',
          createdAt: { $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) } // Last 365 days
        }
      },
      {
        $group: {
          _id: groupBy,
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.week': 1, '_id.day': 1 }
      }
    ]);

    res.json({
      success: true,
      data: revenueData
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching revenue analytics',
      error: error.message
    });
  }
};

// @desc    Get product analytics
// @route   GET /api/analytics/products
// @access  Private/Admin
const getProductAnalytics = async (req, res) => {
  try {
    const productSales = await Order.aggregate([
      {
        $match: {
          status: 'delivered',
          createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } // Last 30 days
        }
      },
      {
        $group: {
          _id: '$product',
          totalSold: { $sum: '$quantity' },
          totalRevenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'productDetails'
        }
      },
      {
        $unwind: '$productDetails'
      },
      {
        $project: {
          productName: '$productDetails.name',
          totalSold: 1,
          totalRevenue: 1,
          orders: 1
        }
      },
      {
        $sort: { totalSold: -1 }
      },
      {
        $limit: 10
      }
    ]);

    const categorySales = await Order.aggregate([
      {
        $match: {
          status: 'delivered',
          createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
        }
      },
      {
        $lookup: {
          from: 'products',
          localField: 'product',
          foreignField: '_id',
          as: 'productDetails'
        }
      },
      {
        $unwind: '$productDetails'
      },
      {
        $group: {
          _id: '$productDetails.category',
          totalSold: { $sum: '$quantity' },
          totalRevenue: { $sum: '$totalAmount' }
        }
      },
      {
        $sort: { totalRevenue: -1 }
      }
    ]);

    res.json({
      success: true,
      data: {
        topProducts: productSales,
        categorySales: categorySales
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching product analytics',
      error: error.message
    });
  }
};

// @desc    Get courier performance
// @route   GET /api/analytics/couriers
// @access  Private/Admin
const getCourierPerformance = async (req, res) => {
  try {
    const courierPerformance = await Order.aggregate([
      {
        $match: {
          status: 'delivered',
          createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
        }
      },
      {
        $group: {
          _id: '$assignedCourier',
          totalDeliveries: { $sum: 1 },
          totalRevenue: { $sum: '$totalAmount' },
          averageDeliveryTime: { $avg: { $subtract: ['$deliveredAt', '$createdAt'] } }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'courierDetails'
        }
      },
      {
        $unwind: '$courierDetails'
      },
      {
        $project: {
          courierName: '$courierDetails.fullName',
          totalDeliveries: 1,
          totalRevenue: 1,
          averageDeliveryTime: 1
        }
      },
      {
        $sort: { totalDeliveries: -1 }
      }
    ]);

    res.json({
      success: true,
      data: courierPerformance
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching courier performance',
      error: error.message
    });
  }
};

export {
  getDashboardStats,
  getRevenueAnalytics,
  getProductAnalytics,
  getCourierPerformance
};