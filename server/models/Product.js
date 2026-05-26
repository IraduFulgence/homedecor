const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  comparePrice: Number,
  category: {
    type: String,
    enum: ['furniture', 'art', 'lighting', 'textiles', 'plants', 'accessories', 'decor'],
    default: 'decor'
  },
  imageUrl: { type: String, default: '/images/decor-default.jpg' },
  images: [String],
  stock: { type: Number, default: 0 },
  sku: String,
  tags: [String],
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

productSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Product', productSchema);
