const path = require('path');
const fs = require('fs');
const FashionProduct = require('../models/FashionProduct');
const { analyzeUploadedImage, generateVisionRecommendations } = require('../services/visionService');

/**
 * @desc    Analyze uploaded style photo
 * @route   POST /api/photo/analyze
 * @access  Private
 */
const analyzePhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a photo (.jpg, .jpeg, or .png)' });
    }

    // Run Vision classification simulator
    const analysisReport = await analyzeUploadedImage(req.file);

    // Save uploaded file relative path to return to user
    const imageUrl = `/uploads/${req.file.filename}`;

    res.json({
      success: true,
      imageUrl,
      analysis: analysisReport,
    });
  } catch (error) {
    console.error('Photo Analysis Error:', error);
    res.status(500).json({ success: false, message: 'Failed to process photo analysis' });
  }
};

/**
 * @desc    Generate outfit suggestions and query matching product catalog
 * @route   POST /api/photo/recommend
 * @access  Private
 */
const recommendPhotoOutfit = async (req, res) => {
  const { analysis } = req.body;

  if (!analysis) {
    return res.status(400).json({ success: false, message: 'Missing visual analysis profile metadata' });
  }

  try {
    // Generate outfit recommendation text and styling tips via Ollama
    const recommendation = await generateVisionRecommendations(analysis);

    // query matching products from seeded catalog
    // Find items matching the gender (or Unisex)
    const targetGender = analysis.gender === 'Female' ? 'Female' : 'Male';
    const candidateProducts = await FashionProduct.find({
      gender: { $in: [targetGender, 'Unisex'] }
    });

    const recommendedColors = (recommendation.colors || []).map(c => c.toLowerCase());
    const targetStyle = analysis.currentStyle;

    // Rank candidate products by matching criteria
    const scoredProducts = candidateProducts.map((prod) => {
      let score = 70; // Base score
      
      // Match style
      if (prod.style === targetStyle) {
        score += 15;
      } else if (prod.style === 'Casual') {
        score += 5; // Casual is highly versatile
      }

      // Match colors
      const matchesColor = prod.colors.some(c => recommendedColors.includes(c.toLowerCase()));
      if (matchesColor) {
        score += 10;
      }

      // Check category match with recommended outfit keywords
      const categoryText = (prod.category || '').toLowerCase();
      const nameText = (prod.name || '').toLowerCase();
      
      let keywordMatch = false;
      const recOutfit = recommendation.outfit || {};
      
      let searchBlock = '';
      if (prod.category === 'Topwear') searchBlock = recOutfit.topWear || '';
      else if (prod.category === 'Bottomwear') searchBlock = recOutfit.bottomWear || '';
      else if (prod.category === 'Footwear') searchBlock = recOutfit.shoes || '';
      else if (prod.category === 'Accessories') searchBlock = recOutfit.accessories || '';

      const searchWords = searchBlock.toLowerCase().split(' ');
      searchWords.forEach((word) => {
        if (word.length > 3 && nameText.includes(word)) {
          keywordMatch = true;
        }
      });

      if (keywordMatch) {
        score += 8;
      }

      // Cap maximum match score at 98
      score = Math.min(score, 98);

      return {
        product: prod,
        matchScore: score
      };
    });

    // Sort by match score descending
    scoredProducts.sort((a, b) => b.matchScore - a.matchScore);

    // Group items to ensure we return a diverse outfit: 
    // we want 2 Tops, 2 Bottoms, 2 Shoes, 2 Accessories
    const itemsByGroup = {
      Topwear: [],
      Bottomwear: [],
      Footwear: [],
      Accessories: []
    };

    scoredProducts.forEach((item) => {
      const cat = item.product.category;
      if (itemsByGroup[cat].length < 2) {
        itemsByGroup[cat].push({
          _id: item.product._id,
          name: item.product.name,
          brand: item.product.brand,
          image: item.product.image,
          price: item.product.price,
          category: item.product.category,
          gender: item.product.gender,
          style: item.product.style,
          colors: item.product.colors,
          productUrl: item.product.productUrl,
          matchScore: item.matchScore
        });
      }
    });

    // Flatten group lists into a single products array
    const recommendedProducts = [
      ...itemsByGroup.Topwear,
      ...itemsByGroup.Bottomwear,
      ...itemsByGroup.Footwear,
      ...itemsByGroup.Accessories
    ];

    // Build custom styling reason text
    const styleReason = `Based on your ${analysis.bodyType} build, we structured a ${targetStyle} profile highlighting tailored lines. The color palette of ${recommendedColors.join(', ')} works beautifully with your ${analysis.skinTone} skin tone, completed with styled products from ${targetGender === 'Male' ? 'Myntra & Ajio' : 'Zara & Ajio'}.`;

    res.json({
      success: true,
      recommendedOutfit: recommendation.outfit,
      matchingTips: recommendation.matchingTips,
      products: recommendedProducts,
      styleReason
    });

  } catch (error) {
    console.error('Vision Recommendation Error:', error);
    res.status(500).json({ success: false, message: 'Failed to process outfit recommendations' });
  }
};

module.exports = {
  analyzePhoto,
  recommendPhotoOutfit,
};
