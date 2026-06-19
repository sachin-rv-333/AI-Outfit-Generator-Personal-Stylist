const VirtualWardrobe = require('../models/VirtualWardrobe');
const OutfitHistory = require('../models/OutfitHistory');
const FashionProduct = require('../models/FashionProduct');

/**
 * Helper to retrieve or create empty wardrobe document for a user
 */
const getOrCreateWardrobe = async (userId) => {
  let wardrobe = await VirtualWardrobe.findOne({ userId });
  if (!wardrobe) {
    wardrobe = await VirtualWardrobe.create({
      userId,
      savedOutfits: [],
      savedProducts: [],
      analyzedPhotos: []
    });
  }
  return wardrobe;
};

/**
 * @desc    Get user's complete Virtual Wardrobe
 * @route   GET /api/wardrobe
 * @access  Private
 */
const getWardrobe = async (req, res) => {
  try {
    let wardrobe = await VirtualWardrobe.findOne({ userId: req.user._id })
      .populate('savedOutfits')
      .populate('savedProducts');

    if (!wardrobe) {
      wardrobe = await getOrCreateWardrobe(req.user._id);
    }

    res.json({
      success: true,
      data: wardrobe
    });
  } catch (error) {
    console.error('Get Wardrobe Error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve virtual wardrobe' });
  }
};

/**
 * @desc    Add outfit reference to wardrobe
 * @route   POST /api/wardrobe/outfit
 * @access  Private
 */
const saveOutfitToWardrobe = async (req, res) => {
  const { outfitId } = req.body;

  if (!outfitId) {
    return res.status(400).json({ success: false, message: 'Please provide outfitId' });
  }

  try {
    const outfit = await OutfitHistory.findById(outfitId);
    if (!outfit) {
      return res.status(404).json({ success: false, message: 'Outfit history record not found' });
    }

    const wardrobe = await getOrCreateWardrobe(req.user._id);

    // Check if already saved
    if (wardrobe.savedOutfits.includes(outfitId)) {
      return res.status(400).json({ success: false, message: 'Outfit already saved in wardrobe' });
    }

    wardrobe.savedOutfits.push(outfitId);
    await wardrobe.save();

    res.status(201).json({
      success: true,
      message: 'Outfit bookmarked to wardrobe',
      data: wardrobe
    });
  } catch (error) {
    console.error('Save Outfit to Wardrobe Error:', error);
    res.status(500).json({ success: false, message: 'Failed to save outfit to wardrobe' });
  }
};

/**
 * @desc    Add product reference to wardrobe
 * @route   POST /api/wardrobe/product
 * @access  Private
 */
const saveProductToWardrobe = async (req, res) => {
  const { productId } = req.body;

  if (!productId) {
    return res.status(400).json({ success: false, message: 'Please provide productId' });
  }

  try {
    const product = await FashionProduct.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Fashion product not found' });
    }

    const wardrobe = await getOrCreateWardrobe(req.user._id);

    // Check if already saved
    if (wardrobe.savedProducts.includes(productId)) {
      return res.status(400).json({ success: false, message: 'Product already favorited' });
    }

    wardrobe.savedProducts.push(productId);
    await wardrobe.save();

    res.status(201).json({
      success: true,
      message: 'Product saved to wardrobe favorites',
      data: wardrobe
    });
  } catch (error) {
    console.error('Save Product to Wardrobe Error:', error);
    res.status(500).json({ success: false, message: 'Failed to save product to wardrobe' });
  }
};

/**
 * @desc    Save an analyzed photo and recommendation to wardrobe
 * @route   POST /api/wardrobe/photo
 * @access  Private
 */
const savePhotoToWardrobe = async (req, res) => {
  const { imageUrl, analysis, recommendation } = req.body;

  if (!imageUrl || !analysis || !recommendation) {
    return res.status(400).json({ success: false, message: 'Missing photo scan details' });
  }

  try {
    const wardrobe = await getOrCreateWardrobe(req.user._id);

    wardrobe.analyzedPhotos.push({
      imageUrl,
      analysis,
      recommendation,
      createdAt: new Date()
    });

    await wardrobe.save();

    res.status(201).json({
      success: true,
      message: 'Photo analysis logged to wardrobe',
      data: wardrobe
    });
  } catch (error) {
    console.error('Save Photo to Wardrobe Error:', error);
    res.status(500).json({ success: false, message: 'Failed to log photo to wardrobe' });
  }
};

/**
 * @desc    Remove outfit reference from wardrobe
 * @route   DELETE /api/wardrobe/outfit/:id
 * @access  Private
 */
const deleteOutfitFromWardrobe = async (req, res) => {
  try {
    const wardrobe = await getOrCreateWardrobe(req.user._id);
    
    wardrobe.savedOutfits = wardrobe.savedOutfits.filter(
      id => id.toString() !== req.params.id
    );
    await wardrobe.save();

    res.json({
      success: true,
      message: 'Outfit removed from wardrobe favorites',
      data: wardrobe
    });
  } catch (error) {
    console.error('Remove Outfit Error:', error);
    res.status(500).json({ success: false, message: 'Failed to remove outfit' });
  }
};

/**
 * @desc    Remove product reference from wardrobe
 * @route   DELETE /api/wardrobe/product/:id
 * @access  Private
 */
const deleteProductFromWardrobe = async (req, res) => {
  try {
    const wardrobe = await getOrCreateWardrobe(req.user._id);

    wardrobe.savedProducts = wardrobe.savedProducts.filter(
      id => id.toString() !== req.params.id
    );
    await wardrobe.save();

    res.json({
      success: true,
      message: 'Product removed from wardrobe favorites',
      data: wardrobe
    });
  } catch (error) {
    console.error('Remove Product Error:', error);
    res.status(500).json({ success: false, message: 'Failed to remove product' });
  }
};

/**
 * @desc    Remove analyzed photo subdocument from wardrobe
 * @route   DELETE /api/wardrobe/photo/:id
 * @access  Private
 */
const deletePhotoFromWardrobe = async (req, res) => {
  try {
    const wardrobe = await getOrCreateWardrobe(req.user._id);

    wardrobe.analyzedPhotos = wardrobe.analyzedPhotos.filter(
      photo => photo._id.toString() !== req.params.id
    );
    await wardrobe.save();

    res.json({
      success: true,
      message: 'Photo analysis scan removed from wardrobe logs',
      data: wardrobe
    });
  } catch (error) {
    console.error('Remove Photo Error:', error);
    res.status(500).json({ success: false, message: 'Failed to remove photo log' });
  }
};

module.exports = {
  getWardrobe,
  saveOutfitToWardrobe,
  saveProductToWardrobe,
  savePhotoToWardrobe,
  deleteOutfitFromWardrobe,
  deleteProductFromWardrobe,
  deletePhotoFromWardrobe,
};
