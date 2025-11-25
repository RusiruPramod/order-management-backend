import Courier from '../models/Courier.js';
import User from '../models/User.js';
import Order from '../models/Order.js';

// @desc    Get all couriers
// @route   GET /api/couriers
// @access  Private/Admin
const getCouriers = async (req, res) => {
  try {
    const couriers = await Courier.find()
      .populate('user', 'fullName email mobile isActive')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: couriers
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching couriers',
      error: error.message
    });
  }
};

// @desc    Get courier profile
// @route   GET /api/couriers/profile
// @access  Private/Courier
const getCourierProfile = async (req, res) => {
  try {
    const courier = await Courier.findOne({ user: req.user.id })
      .populate('user', 'fullName email mobile address');

    if (!courier) {
      return res.status(404).json({
        success: false,
        message: 'Courier profile not found'
      });
    }

    res.json({
      success: true,
      data: courier
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching courier profile',
      error: error.message
    });
  }
};

// @desc    Update courier profile
// @route   PUT /api/couriers/profile
// @access  Private/Courier
const updateCourierProfile = async (req, res) => {
  try {
    const courier = await Courier.findOne({ user: req.user.id });

    if (!courier) {
      return res.status(404).json({
        success: false,
        message: 'Courier profile not found'
      });
    }

    const { vehicleType, vehicleNumber, licenseNumber, currentLocation } = req.body;

    if (vehicleType) courier.vehicleType = vehicleType;
    if (vehicleNumber) courier.vehicleNumber = vehicleNumber;
    if (licenseNumber) courier.licenseNumber = licenseNumber;
    if (currentLocation) courier.currentLocation = currentLocation;

    await courier.save();

    res.json({
      success: true,
      message: 'Courier profile updated successfully',
      data: courier
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error updating courier profile',
      error: error.message
    });
  }
};

// @desc    Update courier availability
// @route   PUT /api/couriers/availability
// @access  Private/Courier
const updateAvailability = async (req, res) => {
  try {
    const { isAvailable } = req.body;

    const courier = await Courier.findOne({ user: req.user.id });

    if (!courier) {
      return res.status(404).json({
        success: false,
        message: 'Courier profile not found'
      });
    }

    courier.isAvailable = isAvailable;
    await courier.save();

    res.json({
      success: true,
      message: `Courier ${isAvailable ? 'available' : 'unavailable'} successfully`,
      data: { isAvailable: courier.isAvailable }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error updating availability',
      error: error.message
    });
  }
};

// @desc    Update courier location
// @route   PUT /api/couriers/location
// @access  Private/Courier
const updateLocation = async (req, res) => {
  try {
    const { latitude, longitude, address } = req.body;

    const courier = await Courier.findOne({ user: req.user.id });

    if (!courier) {
      return res.status(404).json({
        success: false,
        message: 'Courier profile not found'
      });
    }

    courier.currentLocation = {
      latitude,
      longitude,
      address
    };

    await courier.save();

    res.json({
      success: true,
      message: 'Location updated successfully',
      data: courier.currentLocation
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error updating location',
      error: error.message
    });
  }
};

// @desc    Get courier performance stats
// @route   GET /api/couriers/stats
// @access  Private/Courier
const getCourierStats = async (req, res) => {
  try {
    const courier = await Courier.findOne({ user: req.user.id });

    if (!courier) {
      return res.status(404).json({
        success: false,
        message: 'Courier profile not found'
      });
    }

    // Get delivery statistics
    const totalDeliveries = await Order.countDocuments({
      assignedCourier: req.user.id,
      status: 'delivered'
    });

    const pendingDeliveries = await Order.countDocuments({
      assignedCourier: req.user.id,
      status: { $in: ['sent-to-courier', 'in-transit'] }
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todaysDeliveries = await Order.countDocuments({
      assignedCourier: req.user.id,
      status: 'delivered',
      deliveredAt: { $gte: today }
    });

    const stats = {
      totalDeliveries,
      pendingDeliveries,
      todaysDeliveries,
      rating: courier.rating,
      isAvailable: courier.isAvailable
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching courier stats',
      error: error.message
    });
  }
};

// @desc    Get available couriers
// @route   GET /api/couriers/available
// @access  Private/Admin
const getAvailableCouriers = async (req, res) => {
  try {
    const couriers = await Courier.find({ isAvailable: true })
      .populate('user', 'fullName mobile')
      .select('courierId vehicleType currentLocation rating');

    res.json({
      success: true,
      data: couriers
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching available couriers',
      error: error.message
    });
  }
};

export {
  getCouriers,
  getCourierProfile,
  updateCourierProfile,
  updateAvailability,
  updateLocation,
  getCourierStats,
  getAvailableCouriers
};