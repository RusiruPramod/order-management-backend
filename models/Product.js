import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add product name'],
    trim: true,
    unique: true,
    maxlength: [100, 'Product name cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please add product description'],
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  price: {
    type: Number,
    required: [true, 'Please add product price'],
    min: [0, 'Price cannot be negative']
  },
  salePrice: {
    type: Number,
    min: [0, 'Sale price cannot be negative']
  },
  images: [{
    url: String,
    publicId: String,
    alt: String
  }],
  category: {
    type: String,
    required: true,
    enum: ['herbal-cream', 'oil', 'capsule', 'powder', 'other']
  },
  ingredients: [String],
  benefits: [String],
  usageInstructions: String,
  stock: {
    type: Number,
    required: true,
    min: [0, 'Stock cannot be negative'],
    default: 0
  },
  lowStockAlert: {
    type: Number,
    default: 10
  },
  isActive: {
    type: Boolean,
    default: true
  },
  tags: [String],
  weight: {
    value: Number,
    unit: { type: String, default: 'g' }
  },
  expiryDate: Date,
  manufacturer: String
}, {
  timestamps: true
});

// Virtual for checking if product is on sale
productSchema.virtual('isOnSale').get(function() {
  return this.salePrice && this.salePrice < this.price;
});

// Virtual for current price
productSchema.virtual('currentPrice').get(function() {
  return this.isOnSale ? this.salePrice : this.price;
});

export default mongoose.model('Product', productSchema);