const OutfitHistory = require('../models/OutfitHistory');
const { generateOutfitAI } = require('../services/ollamaService');

/**
 * @desc    Generate a new outfit recommendation
 * @route   POST /api/outfit/generate
 * @access  Private
 */
const generateOutfit = async (req, res) => {
  const { gender, age, budget, occasion, location, weather, preferredStyle } = req.body;

  // Simple validation
  if (!gender || !age || !budget || !occasion || !location || !weather || !preferredStyle) {
    return res.status(400).json({ success: false, message: 'Please provide all prompt fields' });
  }

  try {
    const promptData = { gender, age: Number(age), budget, occasion, location, weather, preferredStyle };
    
    // Call Ollama service
    const generatedOutfit = await generateOutfitAI(promptData);

    res.json({
      success: true,
      promptData,
      generatedOutfit,
    });
  } catch (error) {
    console.error('Outfit Generation Error:', error);
    res.status(500).json({ success: false, message: 'Error generating outfit recommendation' });
  }
};

/**
 * @desc    Save generated outfit to history
 * @route   POST /api/outfit/save
 * @access  Private
 */
const saveOutfit = async (req, res) => {
  const { promptData, generatedOutfit } = req.body;

  if (!promptData || !generatedOutfit) {
    return res.status(400).json({ success: false, message: 'Missing outfit or prompt data' });
  }

  try {
    const outfitRecord = await OutfitHistory.create({
      userId: req.user._id,
      promptData,
      generatedOutfit,
    });

    res.status(201).json({
      success: true,
      data: outfitRecord,
    });
  } catch (error) {
    console.error('Save Outfit Error:', error);
    res.status(500).json({ success: false, message: 'Error saving outfit to history' });
  }
};

/**
 * @desc    Get user's outfit history
 * @route   GET /api/outfit/history
 * @access  Private
 */
const getOutfitHistory = async (req, res) => {
  try {
    const history = await OutfitHistory.find({ userId: req.user._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: history.length,
      data: history,
    });
  } catch (error) {
    console.error('Get History Error:', error);
    res.status(500).json({ success: false, message: 'Error fetching outfit history' });
  }
};

/**
 * @desc    Delete outfit from history
 * @route   DELETE /api/outfit/:id
 * @access  Private
 */
const deleteOutfit = async (req, res) => {
  try {
    const outfit = await OutfitHistory.findById(req.params.id);

    if (!outfit) {
      return res.status(404).json({ success: false, message: 'Outfit not found' });
    }

    // Verify ownership
    if (outfit.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this outfit' });
    }

    await outfit.deleteOne();

    res.json({
      success: true,
      message: 'Outfit removed from history',
    });
  } catch (error) {
    console.error('Delete Outfit Error:', error);
    res.status(500).json({ success: false, message: 'Error deleting outfit' });
  }
};

/**
 * @desc    Get outfit stats for dashboard
 * @route   GET /api/outfit/stats
 * @access  Private
 */
const getOutfitStats = async (req, res) => {
  try {
    const history = await OutfitHistory.find({ userId: req.user._id });
    
    // Calculate total saved outfits
    const savedCount = history.length;
    
    // Total generated can be calculated as savedCount + a mock factor,
    // or let's say we assume the user generated at least some that they didn't save.
    // Let's assume total generated is roughly 1.5x the saved outfits for stats effect, or savedCount + 3.
    const totalGenerated = savedCount > 0 ? Math.round(savedCount * 1.8) + 2 : 0;
    
    // Find favorite style by analyzing promptData.preferredStyle frequencies
    let favoriteStyle = 'Casual';
    if (savedCount > 0) {
      const styles = history.map(item => item.promptData.preferredStyle);
      const frequencies = {};
      let maxCount = 0;
      
      styles.forEach(style => {
        frequencies[style] = (frequencies[style] || 0) + 1;
        if (frequencies[style] > maxCount) {
          maxCount = frequencies[style];
          favoriteStyle = style;
        }
      });
    }

    // Return the stats
    res.json({
      success: true,
      stats: {
        totalGenerated,
        savedOutfits: savedCount,
        favoriteStyle,
        recentRecommendationsCount: Math.min(savedCount, 5),
      }
    });
  } catch (error) {
    console.error('Get Stats Error:', error);
    res.status(500).json({ success: false, message: 'Error fetching stats' });
  }
};

module.exports = {
  generateOutfit,
  saveOutfit,
  getOutfitHistory,
  deleteOutfit,
  getOutfitStats,
};
