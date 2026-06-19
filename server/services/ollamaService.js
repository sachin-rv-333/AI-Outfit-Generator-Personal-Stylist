const dotenv = require('dotenv');
dotenv.config();

const OLLAMA_API_URL = process.env.OLLAMA_API_URL || 'http://127.0.0.1:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3.1:8b';

/**
 * Generates outfit recommendation using Ollama, or falls back to mock generator if offline.
 */
const generateOutfitAI = async (promptData) => {
  const { gender, age, budget, occasion, location, weather, preferredStyle } = promptData;

  const prompt = `You are an expert fashion stylist.
Based on the following profile, generate a highly detailed and stylish outfit recommendation.

User Profile:
- Gender: ${gender}
- Age: ${age}
- Budget: ${budget}
- Occasion: ${occasion}
- Location: ${location}
- Weather: ${weather}
- Preferred Style: ${preferredStyle}

Provide these details exactly in the following JSON format:
{
  "topWear": "Detailed recommendation for top wear",
  "bottomWear": "Detailed recommendation for bottom wear",
  "shoes": "Detailed recommendation for shoes",
  "accessories": "Detailed recommendation for accessories",
  "estimatedCost": "Estimated total cost of the outfit (e.g. $120)",
  "stylingReason": "A detailed explanation of why this outfit works for this occasion, weather, style, budget, and age."
}

Return ONLY the raw JSON object. Do not include markdown code blocks, backticks, or any introductory/concluding text. Ensure it is valid JSON.`;

  try {
    console.log(`Connecting to Ollama at ${OLLAMA_API_URL}/api/generate using model ${OLLAMA_MODEL}...`);
    
    // Call Ollama REST API
    const response = await fetch(`${OLLAMA_API_URL}/api/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        prompt: prompt,
        stream: false,
        options: {
          temperature: 0.7,
        },
        format: 'json'
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama HTTP Error: ${response.status}`);
    }

    const data = await response.json();
    console.log('Ollama Response Received successfully.');
    
    // Parse response
    const parsedOutfit = JSON.parse(data.response.trim());
    return parsedOutfit;

  } catch (error) {
    console.warn(`[OLLAMA OFFLINE/ERROR]: Using expert mock styling engine instead. Details: ${error.message}`);
    console.info('Ensure Ollama is running (`ollama serve`) and the model is downloaded (`ollama run llama3.1:8b`) to use local AI.');
    
    // Return high-quality fallback based on inputs
    return generateFallbackOutfit(promptData);
  }
};

/**
 * Chat with Stylist using Ollama, or falls back to mock dialogue if offline.
 */
const chatWithStylistAI = async (messages) => {
  // Format messages for Ollama Chat API
  const formattedMessages = [
    {
      role: 'system',
      content: 'You are "StyleGen AI", a high-end luxury fashion consultant, personal stylist, and wardrobe coach. You are helping a client select the perfect outfits, style options, and fashion guidelines. Give detailed, sophisticated, and encouraging replies. Keep answers concise but rich in details, colors, brands, and layering advice. Use friendly, premium fashion terms.'
    },
    ...messages.map(m => ({
      role: m.role,
      content: m.content
    }))
  ];

  try {
    const response = await fetch(`${OLLAMA_API_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        messages: formattedMessages,
        stream: false,
        options: {
          temperature: 0.8,
        }
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama HTTP Error: ${response.status}`);
    }

    const data = await response.json();
    return data.message.content;

  } catch (error) {
    console.warn(`[OLLAMA OFFLINE/ERROR]: Using chat fallback engine. Details: ${error.message}`);
    
    // Get last user query to produce realistic fallback answer
    const lastUserMessage = messages[messages.length - 1]?.content || '';
    return generateFallbackChatResponse(lastUserMessage, messages);
  }
};

/**
 * Context-aware mock outfit generator
 */
function generateFallbackOutfit(data) {
  const { gender, age, budget, occasion, location, weather, preferredStyle } = data;
  
  // Custom outfits database
  const outfitTemplates = {
    Office: {
      Male: {
        topWear: 'Crisp French-cuffed powder blue dress shirt or premium light grey merino wool knit sweater.',
        bottomWear: 'Tailored dark navy Italian wool dress pants or charcoal flat-front chinos.',
        shoes: 'Tan premium calfskin leather Oxford shoes or brown leather double monk straps.',
        accessories: 'Matching tan leather dress belt, silver classic watch, and structured leather brief-bag.',
        cost: '$150 - $280',
        reason: 'Perfect professional balance for office environments. The blue shirt offers crisp contrast with navy pants, while premium leather oxfords complete the clean aesthetic. Merino wool adds great layering capability if weather shifts.'
      },
      Female: {
        topWear: 'Sleek white silk wrap blouse or tailored cream double-breasted blazer.',
        bottomWear: 'High-waisted navy blue wide-leg trousers or a structured midi pencil skirt.',
        shoes: 'Nude or black pointed-toe leather block heels (2.5-inch).',
        accessories: 'Delicate gold hoop earrings, minimalist wristwatch, and structured saffiano leather tote bag.',
        cost: '$160 - $310',
        reason: 'Commanding yet stylishly elegant workwear. Wide-leg trousers look sophisticated and modern, while a silk wrap blouse feels luxurious and professional. The block heels ensure comfortable all-day wear around the office.'
      }
    },
    Wedding: {
      Male: {
        topWear: 'Sharp midnight blue tailored wedding suit jacket over a crisp white cotton dress shirt.',
        bottomWear: 'Matching midnight blue tailored dress trousers.',
        shoes: 'Highly polished black patent leather loafers or oxfords.',
        accessories: 'Silk pocket square in burgundy, slim black leather belt, and premium cufflinks.',
        cost: '$300 - $600',
        reason: 'A sophisticated wedding guest look that honors the celebration. Midnight blue is modern and sleek compared to plain black. Polished leather shoes and a silk pocket square offer refined details.'
      },
      Female: {
        topWear: 'Stunning emerald green satin cowl-neck midi cocktail bodice or tailored blazer overlay.',
        bottomWear: 'Flowing satin A-line midi dress skirt or elegant drape wrap skirt.',
        shoes: 'Metallic gold strappy high heels or elegant kitten heel sandals.',
        accessories: 'Statement gold pendant necklace, matching drop earrings, and a metallic gold envelope clutch.',
        cost: '$250 - $500',
        reason: 'Gorgeous satin textures in deep emerald green look premium and photogenic for a wedding. The metallic gold accents add a luxurious festive shine, and the midi length is tasteful and chic.'
      }
    },
    Party: {
      Male: {
        topWear: 'Premium black velvet bomber jacket or a fitted dark charcoal open-collar shirt.',
        bottomWear: 'Sleek black slim-fit stretch denim or tailored cropped trousers.',
        shoes: 'Black suede Chelsea boots or leather fashion sneakers.',
        accessories: 'Silver chain necklace, minimalist silver signet ring, and a black leather band watch.',
        cost: '$120 - $220',
        reason: 'Edgy, modern, and party-ready. Velvet textures capture light nicely in evening environments, while black slim-fit denim and Chelsea boots deliver a clean, confident silhouette.'
      },
      Female: {
        topWear: 'Sequin-embellished crop top or a metallic wrap bodysuit under a sleek black leather jacket.',
        bottomWear: 'High-waisted black leather pants or a sparkly pleated mini skirt.',
        shoes: 'Black ankle-strap high-heeled sandals or platform boots.',
        accessories: 'Chunky silver hoop earrings, rhinestone choker, and a glittery shoulder baguette bag.',
        cost: '$140 - $260',
        reason: 'A perfect party combo that balances sparkles and edge. The sequins or metallic colors shimmer under club/party lighting, while the leather jacket adds instant cool-girl contrast and practical warmth.'
      }
    },
    Casual: {
      Male: {
        topWear: 'High-quality heavyweight white crewneck t-shirt layered with an unbuttoned sage green flannel shirt-jacket.',
        bottomWear: 'Medium-wash relaxed-fit tapered denim jeans.',
        shoes: 'Clean minimalist white leather sneakers.',
        accessories: 'Retro amber-tinted sunglasses and a canvas utility crossbody bag.',
        cost: '$80 - $150',
        reason: 'Effortless street casual. Layering a sage green shirt-jacket over a crisp white tee adds depth to the look. White leather sneakers are versatile, clean, and incredibly comfortable for running errands or meeting friends.'
      },
      Female: {
        topWear: 'Oversized knit cream sweater or a ribbed crop top layered under a beige utility shacket.',
        bottomWear: 'High-rise light blue boyfriend jeans or cozy rib-knit wide-leg pants.',
        shoes: 'Classic chunky retro sneakers or leather platform loafers.',
        accessories: 'Dainty gold chain layers, claw clip hair accessory, and a canvas tote bag.',
        cost: '$90 - $170',
        reason: 'Perfect cozy-chic casual style. Tucking a ribbed top into light-wash denim creates a flattering waistline, while the shacket/sweater adds effortless comfort and aesthetic warmth suitable for daily strolls.'
      }
    },
    College: {
      Male: {
        topWear: 'Oversized varsity crewneck sweatshirt or a graphic tee under a corduroy button-down shirt.',
        bottomWear: 'Slim tapered black joggers or beige cargo trousers.',
        shoes: 'Retro athletic sneakers (like New Balance or Nike Dunks).',
        accessories: 'Utility tech backpack, dad cap, and a sporty smartband.',
        cost: '$70 - $140',
        reason: 'Relaxed student vibe prioritizing mobility and style. Corduroy and cargo styles are highly trendy, while the varsity sweater gives an academic comfort aesthetic. Great for walking across campus.'
      },
      Female: {
        topWear: 'Cropped collegiate zip-up hoodie or a fitted baby tee layered with a denim jacket.',
        bottomWear: 'Pleated tennis skirt with fleece tights or high-waisted olive cargo pants.',
        shoes: 'Classic white canvas high-top sneakers or platform boots.',
        accessories: 'Pastel aesthetic backpack, gold chain necklace, and blue-light blocking glasses.',
        cost: '$75 - $150',
        reason: 'Cute, comfortable, and trendy collegiate aesthetic. Cargo pants offer useful pocket storage, and the denim jacket layer is easily packed away if classrooms get warm. Sneakers ensure comfort between lectures.'
      }
    },
    Interview: {
      Male: {
        topWear: 'Tailored charcoal grey single-breasted suit jacket over a crisp white ironed dress shirt.',
        bottomWear: 'Matching charcoal grey tailored suit trousers.',
        shoes: 'Polished dark brown or black leather Derby dress shoes.',
        accessories: 'Formal silk tie in solid navy, matching leather dress belt, and a classic leather watch.',
        cost: '$200 - $450',
        reason: 'Instills confidence and exudes respect. Charcoal grey is highly versatile, professional, and less severe than plain black. A solid navy tie is universally considered trustworthy and competent.'
      },
      Female: {
        topWear: 'Tailored black blazer over a conservative silk jewel-neck blouse in ivory.',
        bottomWear: 'Matching black ankle-length tailored trousers or knee-length sheath dress.',
        shoes: 'Conservative black leather closed-toe pumps or flat loafers.',
        accessories: 'Simple pearl studs, sleek professional wrist watch, and an structured folio folder.',
        cost: '$180 - $400',
        reason: 'An immaculate corporate presentation. A structured blazer creates strong lines, highlighting authority and preparation. The minimalist pearl studs and closed-toe flats keep the focus strictly on your qualifications.'
      }
    }
  };

  // Resolve occasion default
  const occKey = outfitTemplates[occasion] ? occasion : 'Casual';
  const genKey = (gender === 'Female' || gender === 'female') ? 'Female' : 'Male';
  const baseOutfit = outfitTemplates[occKey][genKey];

  // Adjust details based on weather, budget, style, and age
  let topWear = baseOutfit.topWear;
  let bottomWear = baseOutfit.bottomWear;
  let shoes = baseOutfit.shoes;
  let accessories = baseOutfit.accessories;
  let estimatedCost = baseOutfit.cost;
  let stylingReason = baseOutfit.reason;

  // Weather modifications
  if (weather === 'Rainy') {
    topWear = `[Waterproof Shell Layer Added] ` + topWear.replace('blazer', 'light waterproof trenchcoat').replace('jacket', 'water-resistant windbreaker');
    shoes = shoes + ' (waterproof protected or treated leather)';
    accessories = accessories + ', and a compact windproof umbrella';
    stylingReason += ` Adjusted for wet weather by introducing a water-repellent outer layer to protect the underlying outfit.`;
  } else if (weather === 'Winter' || weather === 'Cold') {
    topWear = `[Heavy Warm Layer Added] Premium wool overcoat layered over ` + topWear;
    accessories = accessories + ', soft cashmere scarf, and insulated gloves';
    shoes = shoes.includes('boots') ? shoes : shoes + ' paired with thermal wool socks';
    stylingReason += ` Prepared for winter cold with insulated layering: a premium wool overcoat and throat protection via a soft scarf.`;
  } else if (weather === 'Cloudy') {
    topWear = `[Mid-weight Layer] Light cardigan or denim jacket layered over ` + topWear;
    stylingReason += ` Selected mid-weight layering option to deal with cool breeze on an overcast, cloudy day.`;
  }

  // Style modifications
  if (preferredStyle === 'Minimalist') {
    topWear = topWear.replace(/patterned|graphic|sequin|velvet/i, 'clean plain').replace('flannel shirt-jacket', 'minimal beige overshirt');
    accessories = 'Ultra-minimalist silver chain, plain leather watch';
    stylingReason += ` Streamlined with a Minimalist touch focusing on neutral color blocking, zero flashy branding, and clean lines.`;
  } else if (preferredStyle === 'Vintage') {
    topWear = `Retro thrifted vintage ` + topWear.replace('modern', 'classic-cut');
    shoes = shoes.replace('sneakers', 'retro high-tops').replace('Oxford shoes', 'vintage brogues');
    stylingReason += ` Infused with a Vintage appeal using heritage silhouettes, classic textures, and classic leather finishes.`;
  } else if (preferredStyle === 'Streetwear') {
    topWear = `Oversized Streetwear ` + topWear.replace('dress shirt', 'heavyweight drop-shoulder tee').replace('blazer', 'utility cargo vest');
    bottomWear = bottomWear.replace('trousers', 'relaxed utility cargo pants').replace('dress pants', 'baggy skate jeans');
    shoes = `Hyped streetwear sneakers or chunky platform boots`;
    stylingReason += ` Styled with a Streetwear silhouette focusing on relaxed, oversized proportions, utility cargo pockets, and high-top fashion sneakers.`;
  } else if (preferredStyle === 'Formal' && occKey !== 'Interview' && occKey !== 'Office' && occKey !== 'Wedding') {
    topWear = `Tailored formal blazer over ` + topWear;
    bottomWear = `Slim dress trousers instead of standard pants`;
    stylingReason += ` Elevated with formal tailoring elements to give the outfit a more polished, upscale presentation.`;
  }

  // Budget modifications
  if (budget === 'Low' || budget === 'Under $50') {
    estimatedCost = '$35 - $65';
    stylingReason += ` Curated using budget-friendly high-street brands (like H&M, Uniqlo, or Zara) and smart thrift options without compromising on fit and styling logic.`;
  } else if (budget === 'Medium' || budget === '$50 - $150') {
    estimatedCost = '$90 - $180';
    stylingReason += ` Configured with mid-tier fashion brands (such as Everlane, Cos, Levi\'s, or Madewell) known for solid material quality and durability.`;
  } else {
    estimatedCost = '$300 - $650+';
    stylingReason += ` Sourced from luxury and premium boutique labels (like Theory, Reiss, Acne Studios, or Common Projects) to ensure maximum luxury craftsmanship and premium fabrics.`;
  }

  return {
    topWear,
    bottomWear,
    shoes,
    accessories,
    estimatedCost,
    stylingReason
  };
}

/**
 * Context-aware mock chatbot responses
 */
function generateFallbackChatResponse(query, chatHistory) {
  const q = query.toLowerCase();

  if (q.includes('wedding')) {
    return `For a wedding, the key is matching the dress code. 

**For Men**:
- **Black Tie**: Classic black tuxedo, white tuxedo shirt, black bow tie.
- **Cocktail/Formal**: A well-fitted suit (navy, charcoal, or deep olive), clean dress shirt, tie, and leather oxfords.
- **Smart Casual**: A structured blazer, tailored chinos, open-collar shirt, and clean suede loafers.

**For Women**:
- **Formal**: A floor-length gown or high-end midi dress in fabrics like satin, chiffon, or crepe. Avoid white/cream.
- **Cocktail**: An elegant knee-length or midi cocktail dress. Rich colors (like emerald, navy, or plum) always work beautifully.
- **Smart Casual**: A chic jumpsuit or a silk blouse paired with high-waisted wide-leg trousers and statement jewelry.

Would you like me to generate a specific outfit recommendation for a wedding? If so, tell me the venue, expected weather, and your style preferences!`;
  }

  if (q.includes('office') || q.includes('interview') || q.includes('job') || q.includes('work')) {
    return `Preparing for an interview or office setting requires a polished first impression. Here are my stylist suggestions:

1. **Research the Company Culture**: A finance firm requires a formal suit. A tech startup is usually fine with smart casual (a nice sweater/blazer and clean trousers).
2. **Focus on Fit**: A $100 suit that is custom tailored will look better than a $1000 suit that fits poorly.
3. **Keep Colors Neutral**: Base your look around Navy, Charcoal, Black, Cream, or White. These convey stability, professional competence, and confidence.
4. **Footwear**: Clean, scuff-free shoes are critical. Oxfords, loafers, or minimalist block heels/flats work best.

What industry is the interview for? I can tailor a specific outfit for that exact setting!`;
  }

  if (q.includes('winter') || q.includes('cold') || q.includes('rain') || q.includes('weather')) {
    return `Dressing for cold or wet weather is all about the art of **layering**. 

Here is the stylist-approved 3-layer system:
1. **Base Layer (Moisture/Comfort)**: A lightweight breathable cotton tee, long-sleeve top, or silk tank.
2. **Mid Layer (Insulation)**: A merino wool crewneck, cashmere cardigan, or knit sweater. This traps heat close to the body.
3. **Outer Layer (Protection)**: A heavy wool overcoat (for dry cold), a down puffer (for extreme cold), or a tailored trench coat (for rain).

For accessories, lean into texture. A ribbed knit beanie, cashmere scarf, and leather gloves look incredibly chic while keeping you warm. 

What's the temperature like where you are? Let's design a customized layering template!`;
  }

  if (q.includes('casual') || q.includes('date') || q.includes('street') || q.includes('party')) {
    return `For dates, parties, or casual outings, you want to look effortless but intentional. 

My favorite formula is **"The Rule of Thirds"** or **"Contrast Styling"**:
- If you wear loose, baggy pants, pair them with a slightly more fitted top.
- If you go all black or monochrome, introduce a pop of color with a cap, bag, or sneakers.
- Layering an unbuttoned overshirt/flannel over a crisp white tee instantly elevates a basic casual outfit.

For dates, a knit polo or a soft cashmere sweater with slim dark denim and clean Chelsea boots creates a perfect "approachable yet sophisticated" vibe.

Tell me a bit more about the occasion: is it a dinner date, a casual lunch, or a night out at a club?`;
  }

  // Generic stylish response
  return `Hello darling! I'm StyleGen AI, your personal digital stylist. 

I can help you:
- Curate the perfect outfit for any event (Office, Wedding, Date Night, Travel)
- Explain fashion rules like the "three-color rule", layering, or color seasons
- Help you transition your wardrobe between seasons (e.g., Summer to Autumn)
- Recommend style types (Minimalist, Streetwear, Vintage, Parisian chic)

What fashion dilemma can I help you solve today? Just tell me what you're planning, your budget, or your style preferences!`;
}

module.exports = {
  generateOutfitAI,
  chatWithStylistAI
};
