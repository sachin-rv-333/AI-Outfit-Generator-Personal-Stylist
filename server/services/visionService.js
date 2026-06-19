const { chatWithStylistAI } = require('./ollamaService');

/**
 * Simulates a Vision AI (FashionCLIP / CLIP / ViT) classification based on filename analysis 
 * and heuristic extraction, returning categories, colors, style, body builds, and confidence scores.
 */
const analyzeUploadedImage = async (fileMetadata) => {
  const filename = (fileMetadata.originalname || '').toLowerCase();
  
  // Heuristic extraction
  let gender = 'Male';
  let genderConf = 0.92;
  if (filename.includes('female') || filename.includes('women') || filename.includes('girl') || filename.includes('lady') || filename.includes('woman') || filename.includes('she')) {
    gender = 'Female';
    genderConf = 0.95;
  } else if (filename.includes('unisex') || filename.includes('genderless')) {
    gender = 'Unisex';
    genderConf = 0.88;
  }

  // Age range detection
  let ageRange = '22-28';
  let ageConf = 0.85;
  if (filename.includes('kid') || filename.includes('child') || filename.includes('boy') || filename.includes('girl')) {
    ageRange = '8-14';
  } else if (filename.includes('teen') || filename.includes('college')) {
    ageRange = '16-21';
  } else if (filename.includes('senior') || filename.includes('old')) {
    ageRange = '50-65';
  } else if (filename.includes('mid') || filename.includes('thirties') || filename.includes('office')) {
    ageRange = '30-40';
  }

  // Clothing category detection
  let clothingCategory = 'T-shirt';
  const clothingCategories = ['t-shirt', 'shirt', 'jeans', 'jacket', 'sneakers', 'hoodie', 'blazer', 'trousers', 'skirt', 'dress', 'boots', 'suit', 'sweater'];
  for (const cat of clothingCategories) {
    if (filename.includes(cat)) {
      clothingCategory = cat.charAt(0).toUpperCase() + cat.slice(1);
      break;
    }
  }

  // Color detection
  let detectedColors = ['White'];
  const colors = ['black', 'white', 'blue', 'beige', 'grey', 'olive', 'pink', 'red', 'green', 'cream', 'navy', 'brown'];
  const foundColors = [];
  for (const color of colors) {
    if (filename.includes(color)) {
      foundColors.push(color.charAt(0).toUpperCase() + color.slice(1));
    }
  }
  if (foundColors.length > 0) {
    detectedColors = foundColors;
  } else {
    // Default fallback list
    const defaults = [['Black'], ['Blue'], ['Grey'], ['Beige'], ['Olive']];
    detectedColors = defaults[Math.floor(Math.random() * defaults.length)];
  }

  // Style detection
  let currentStyle = 'Casual';
  const stylesList = ['casual', 'formal', 'streetwear', 'vintage', 'minimalist', 'sporty'];
  for (const style of stylesList) {
    if (filename.includes(style)) {
      currentStyle = style.charAt(0).toUpperCase() + style.slice(1);
      break;
    }
  }

  // Body Type & Face Shape heuristics
  let bodyType = 'Athletic';
  let bodyTypeConf = 0.82;
  const bodyTypes = ['Slim', 'Average', 'Athletic', 'Large'];
  for (const bt of bodyTypes) {
    if (filename.includes(bt.toLowerCase())) {
      bodyType = bt;
      break;
    }
  }

  let faceShape = 'Oval';
  const faceShapes = ['Oval', 'Round', 'Square', 'Heart'];
  for (const fs of faceShapes) {
    if (filename.includes(fs.toLowerCase())) {
      faceShape = fs;
      break;
    }
  }

  // Skin tone
  let skinTone = 'Warm Ivory';
  const skinTones = ['Porcelain', 'Warm Ivory', 'Sandy', 'Olive', 'Bronze', 'Deep'];
  const toneIndex = Math.floor(Math.random() * skinTones.length);
  skinTone = skinTones[toneIndex];

  // Compile full vision report
  const analysisReport = {
    gender,
    ageRange,
    bodyType,
    skinTone,
    faceShape,
    currentStyle,
    clothingCategory,
    colors: detectedColors,
    confidence: {
      gender: genderConf,
      age: ageConf,
      bodyType: bodyTypeConf,
      clothing: 0.94,
      style: 0.89,
    }
  };

  return analysisReport;
};

/**
 * Calls Ollama Llama 3.1 8B to generate outfit recommendations based on the Vision analysis.
 */
const generateVisionRecommendations = async (analysis) => {
  const { gender, ageRange, bodyType, skinTone, faceShape, currentStyle, clothingCategory, colors } = analysis;

  const prompt = `You are an expert fashion stylist. I have analyzed a user's upload photo using computer vision, and retrieved the following report:

User Visual Report:
- Estimated Gender: ${gender}
- Estimated Age Range: ${ageRange}
- Body Build: ${bodyType}
- Skin Tone: ${skinTone}
- Face Shape: ${faceShape}
- Current Visual Style: ${currentStyle}
- Main Detected Clothing item in photo: ${clothingCategory} in color(s) ${colors.join(', ')}

Please recommend a highly customized, fashionable outfit that builds upon this look, flatters their body type and skin tone, and fits their style.

Provide your recommendations strictly in the following JSON format:
{
  "outfit": {
    "topWear": "Specific description of recommended top wear (with colors/materials)",
    "bottomWear": "Specific description of recommended bottom wear",
    "shoes": "Specific description of recommended footwear",
    "accessories": "Specific description of matching accessories"
  },
  "matchingTips": [
    "Tip 1 explaining why these colors flatter their ${skinTone} skin tone",
    "Tip 2 explaining how this outfit flatters their ${bodyType} body build",
    "Tip 3 general styling advice for their ${faceShape} face shape or style"
  ],
  "colors": ["Primary Color Name", "Secondary Color Name", "Accent Color Name"]
}

Return ONLY the raw JSON. Do not include markdown headers, code blocks (such as \`\`\`json), backticks, or introduction.`;

  try {
    // Build context message
    const messages = [
      { role: 'user', content: prompt }
    ];
    
    // Call Ollama through our chat agent
    const rawReply = await chatWithStylistAI(messages);
    
    // Clean reply and parse JSON
    let cleanedText = rawReply.trim();
    // Strip markdown formatting if any
    if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/^```(json)?/, '').replace(/```$/, '').trim();
    }

    const recommendation = JSON.parse(cleanedText);
    return recommendation;

  } catch (error) {
    console.warn(`[OLLAMA OFFLINE/ERROR]: Using Vision recommendation fallback engine. Details: ${error.message}`);
    
    // Return high-quality fallback recommendation
    return generateFallbackVisionRecommendation(analysis);
  }
};

/**
 * Vision Recommendation fallback generator
 */
function generateFallbackVisionRecommendation(analysis) {
  const { gender, bodyType, skinTone, faceShape, currentStyle } = analysis;

  const recommendationTemplates = {
    Male: {
      outfit: {
        topWear: 'Tailored cream knitted polo or a clean sage green linen utility shirt.',
        bottomWear: 'Tapered dark grey stretch chinos or dark indigo selvage denim.',
        shoes: 'Suede chocolate brown penny loafers or clean white minimalist leather trainers.',
        accessories: 'Silver dress watch, brown braided leather belt, and thin-frame wire sunglasses.'
      },
      matchingTips: [
        `Since you have a ${skinTone} skin tone, earth tones like sage, cream, and brown will make your complexion look healthy and warm.`,
        `For an ${bodyType} body type, slim-tapered cuts highlight the chest and shoulder width while keeping the waist clean and modern.`,
        `With an ${faceShape} face shape, medium-width collar points and classic wayfarer sunglasses balance your proportions perfectly.`
      ],
      colors: ['Cream', 'Sage Green', 'Chocolate Brown']
    },
    Female: {
      outfit: {
        topWear: 'Asymmetric ribbed knit bodysuit in warm sand or a white silk wrap-front blouse.',
        bottomWear: 'High-waisted olive green wide-leg trousers or a flowing navy midi skirt.',
        shoes: 'Leather block-heel strappy sandals in tan or classic pointed-toe flats.',
        accessories: 'Layered gold chain necklaces, structured leather saddlebag, and gold hoop earrings.'
      },
      matchingTips: [
        `Earth-toned neutrals like warm sand, olive, and cream beautifully complement your ${skinTone} skin tone.`,
        `The high-waisted wide-leg trousers structure your ${bodyType} build, accentuating the waistline and creating a longer silhouette.`,
        `For your ${faceShape} face shape, V-neck tops and layered necklaces lengthen the neckline and draw focus to your features.`
      ],
      colors: ['Warm Sand', 'Olive Green', 'Tan']
    }
  };

  const genKey = gender === 'Female' ? 'Female' : 'Male';
  const base = recommendationTemplates[genKey];

  return base;
}

module.exports = {
  analyzeUploadedImage,
  generateVisionRecommendations
};
