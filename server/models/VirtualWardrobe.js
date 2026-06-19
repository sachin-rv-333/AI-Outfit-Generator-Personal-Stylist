const mongoose = require('mongoose');

const AnalyzedPhotoSchema = new mongoose.Schema({
  imageUrl: {
    type: String,
    required: true,
  },
  analysis: {
    gender: String,
    ageRange: String,
    bodyType: String,
    skinTone: String,
    faceShape: String,
    currentStyle: String,
    clothingCategory: String,
    colors: [String],
    confidence: {
      gender: Number,
      age: Number,
      bodyType: Number,
    }
  },
  recommendation: {
    outfit: {
      topWear: String,
      bottomWear: String,
      shoes: String,
      accessories: String,
    },
    matchingTips: [String],
    colors: [String],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

const VirtualWardrobeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true, // Only one wardrobe document per user
  },
  savedOutfits: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'OutfitHistory'
  }],
  savedProducts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FashionProduct'
  }],
  analyzedPhotos: [AnalyzedPhotoSchema],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('VirtualWardrobe', VirtualWardrobeSchema);
