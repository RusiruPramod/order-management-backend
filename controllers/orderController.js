import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
  try {
    const { product, quantity, address, fullName, mobile } = req.body;

    // Get product details
    const productDetails = await Product.findById(product);
    if (!productDetails) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check stock
    if (productDetails.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Only ${productDetails.stock} items available`
      });
    }

    // Calculate total amount
    const totalAmount = (productDetails.salePrice || productDetails.price) * quantity;

    const order = await Order.create({
      user: req.user.id,
      product,
      quantity,
      totalAmount,
      address,
      fullName,
      mobile
    });

    // Update product stock
    productDetails.stock -= quantity;
    await productDetails.save();

    // Populate order details for response
    await order.populate('product', 'name price salePrice images');
    await order.populate('user', 'fullName email');

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: order
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error creating order',
      error: error.message
    });
  }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      status, 
      product, 
      startDate, 
      endDate,
      search 
    } = req.query;

    // Build query
    let query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (product) {
      query.product = product;
    }
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { mobile: { $regex: search, $options: 'i' } },
        { orderNumber: { $regex: search, $options: 'i' } },
        { trackingNumber: { $regex: search, $options: 'i' } }
      ];
    }

    const orders = await Order.find(query)
      .populate('product', 'name price salePrice images')
      .populate('user', 'fullName email')
      .populate('assignedCourier', 'fullName mobile')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Order.countDocuments(query);

    res.json({
      success: true,
      data: orders,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        results: { total, returned: orders.length }
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching orders',
      error: error.message
    });
  }
};

// @desc    Get user orders
// @route   GET /api/orders/my-orders
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate('product', 'name price salePrice images')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: orders
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching orders',
      error: error.message
    });
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
const getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('product', 'name price salePrice images description')
      .populate('user', 'fullName email mobile address')
      .populate('assignedCourier', 'fullName mobile');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user is authorized to view this order
    if (req.user.role === 'user' && order.user._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this order'
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching order',
      error: error.message
    });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res) => {
  try {
    const { status, note } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    order.status = status;
    
    if (status === 'delivered') {
      order.deliveredAt = new Date();
    }

    await order.save();

    res.json({
      success: true,
      message: 'Order status updated successfully',
      data: order
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error updating order status',
      error: error.message
    });
  }
};

// @desc    Assign order to courier
// @route   PUT /api/orders/:id/assign-courier
// @access  Private/Admin
const assignCourier = async (req, res) => {
  try {
    const { courierId } = req.body;

    const order = await Order.findById(req.params.id);
    const courier = await User.findOne({ _id: courierId, role: 'courier' });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (!courier) {
      return res.status(404).json({
        success: false,
        message: 'Courier not found'
      });
    }

    order.assignedCourier = courierId;
    order.status = 'sent-to-courier';
    await order.save();

    res.json({
      success: true,
      message: 'Order assigned to courier successfully',
      data: order
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error assigning courier',
      error: error.message
    });
  }
};

// @desc    Get courier assigned orders
// @route   GET /api/orders/courier/my-orders
// @access  Private/Courier
const getCourierOrders = async (req, res) => {
  try {
    const orders = await Order.find({ assignedCourier: req.user.id })
      .populate('product', 'name images')
      .populate('user', 'fullName mobile address')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: orders
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching courier orders',
      error: error.message
    });
  }
};

// @desc    Update delivery status (for couriers)
// @route   PUT /api/orders/:id/delivery-status
// @access  Private/Courier
const updateDeliveryStatus = async (req, res) => {
  try {
    const { status, note } = req.body;

    const order = await Order.findOne({
      _id: req.params.id,
      assignedCourier: req.user.id
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found or not assigned to you'
      });
    }

    order.status = status;
    
    if (status === 'delivered') {
      order.deliveredAt = new Date();
    }

    await order.save();

    res.json({
      success: true,
      message: 'Delivery status updated successfully',
      data: order
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error updating delivery status',
      error: error.message
    });
  }
};

export {
  createOrder,
  getOrders,
  getMyOrders,
  getOrder,
  updateOrderStatus,
  assignCourier,
  getCourierOrders,
  updateDeliveryStatus
};