import mongoose from 'mongoose';

const courierSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  courierId: {
    type: String,
    unique: true,
    required: true
  },
  vehicleType: {
    type: String,
    enum: ['bike', 'scooter', 'car', 'truck'],
    required: true
  },
  vehicleNumber: {
    type: String,
    required: true,
    uppercase: true
  },
  licenseNumber: {
    type: String,
    required: true
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  currentLocation: {
    latitude: Number,
    longitude: Number,
    address: String
  },
  assignedOrders: [{
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order'
    },
    assignedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['assigned', 'picked-up', 'in-transit', 'delivered'],
      default: 'assigned'
    }
  }],
  totalDeliveries: {
    type: Number,
    default: 0
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  reviews: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rating: Number,
    comment: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Generate courier ID before saving
courierSchema.pre('save', async function(next) {
  if (this.isNew) {
    const count = await mongoose.model('Courier').countDocuments();
    this.courierId = `COUR-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

export default mongoose.model('Courier', courierSchema);