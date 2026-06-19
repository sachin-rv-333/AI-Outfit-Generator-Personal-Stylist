const mongoose = require('mongoose');

const FashionProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add product name'],
    trim: true,
  },
  brand: {
    type: String,
    required: [true, 'Please add brand name'],
    trim: true,
  },
  image: {
    type: String,
    required: [true, 'Please add product image URL'],
  },
  price: {
    type: Number,
    required: [true, 'Please add product price'],
  },
  category: {
    type: String,
    required: [true, 'Please add product category'],
    enum: ['Topwear', 'Bottomwear', 'Footwear', 'Accessories'],
  },
  gender: {
    type: String,
    required: [true, 'Please add target gender category'],
    enum: ['Male', 'Female', 'Unisex'],
  },
  style: {
    type: String,
    required: [true, 'Please add design style category'],
    enum: ['Casual', 'Formal', 'Streetwear', 'Minimalist', 'Vintage'],
  },
  colors: {
    type: [String],
    required: [true, 'Please add color tags'],
  },
  productUrl: {
    type: String,
    required: [true, 'Please add product detail URL'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Text index to search brand, name, category, or style
FashionProductSchema.index({ name: 'text', brand: 'text', category: 'text', style: 'text' });

module.exports = mongoose.model('FashionProduct', FashionProductSchema);
