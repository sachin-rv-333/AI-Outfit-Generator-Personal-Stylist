const mongoose = require('mongoose');

const OutfitHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  promptData: {
    gender: { type: String, required: true },
    age: { type: Number, required: true },
    budget: { type: String, required: true },
    occasion: { type: String, required: true },
    location: { type: String, required: true },
    weather: { type: String, required: true },
    preferredStyle: { type: String, required: true },
  },
  generatedOutfit: {
    topWear: { type: String, required: true },
    bottomWear: { type: String, required: true },
    shoes: { type: String, required: true },
    accessories: { type: String, required: true },
    estimatedCost: { type: String, required: true },
    stylingReason: { type: String, required: true },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('OutfitHistory', OutfitHistorySchema);
