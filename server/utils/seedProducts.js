const mongoose = require('mongoose');
const dotenv = require('dotenv');
const FashionProduct = require('../models/FashionProduct');

// Load environment variables
dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/stylegen';

// Predefined lists to programmatically construct 100 unique products
const categories = ['Topwear', 'Bottomwear', 'Footwear', 'Accessories'];
const genders = ['Male', 'Female', 'Unisex'];
const styles = ['Casual', 'Formal', 'Streetwear', 'Minimalist', 'Vintage'];
const sources = [
  { name: 'Myntra', url: 'https://www.myntra.com' },
  { name: 'Ajio', url: 'https://www.ajio.com' },
  { name: 'Flipkart Fashion', url: 'https://www.flipkart.com' },
  { name: 'Amazon Fashion', url: 'https://www.amazon.in' }
];

const brands = {
  Topwear: ['Roadster', 'HRX by Hrithik Roshan', 'Allen Solly', 'Zara', 'H&M', 'Levi\'s', 'Tommy Hilfiger', 'Puma'],
  Bottomwear: ['Levi\'s', 'Roadster', 'Zara', 'H&M', 'Louis Philippe', 'W for Woman', 'ONLY', 'Jack & Jones'],
  Footwear: ['Nike', 'Adidas', 'Puma', 'Woodland', 'Red Tape', 'Catwalk', 'Bata', 'Converse'],
  Accessories: ['Fossil', 'Casio', 'Fastrack', 'Ray-Ban', 'Tommy Hilfiger', 'Baggit', 'Wildhorn', 'Lavie']
};

const itemNames = {
  Topwear: [
    'Slim Fit Casual Cotton Shirt',
    'Heavyweight Oversized Graphic Hoodie',
    'Premium Polo Neck Solid T-Shirt',
    'Tailored Tweed Smart Blazer',
    'Relaxed Fit Linen Summer Shirt',
    'Denim Trucker Vintage Jacket',
    'Cable-Knit Wool Crewneck Sweater',
    'Chiffon Floral Print Crop Blouse'
  ],
  Bottomwear: [
    '511 Slim Fit Stretchable Jeans',
    'Structured Pleated Formal Trousers',
    'Multi-Pocket Cargo Utility Pants',
    'High-Waisted Distressed Denim Shorts',
    'Relaxed Chino Cotton Trousers',
    'Pleated A-line Midi Casual Skirt',
    'Tapered Fit Joggers',
    'Ankle-Length Cigarette Crepe Pants'
  ],
  Footwear: [
    'Air Max Classic Retro Sneakers',
    'Polished Leather Derby Dress Shoes',
    'Chelsea Suede Ankle Boots',
    'Minimalist Canvas Low-Top Sneakers',
    'Chunky Platform High-Top Trainers',
    'Suede Slip-on Dress Penny Loafers',
    'Comfort Strap Leather Walking Sandals',
    'Pointed-Toe Block Heel Pumps'
  ],
  Accessories: [
    'Minimalist Chronograph Leather Watch',
    'Classic Wayfarer Polarized Sunglasses',
    'G-Shock Digital Sport Watch',
    'Saffiano Leather Dual-Tone Tote Bag',
    'Braided Vintage Leather Dress Belt',
    'Vegan Leather Foldable Wallet',
    'Aviator Gold Metal Frame Glasses',
    'Unisex Structured Canvas Backpack'
  ]
};

const images = {
  Topwear: [
    'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1534126511673-b6899657816a?w=500&auto=format&fit=crop&q=60'
  ],
  Bottomwear: [
    'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1517423568366-8b83523034fd?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1584273143981-41c073dfe8f8?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1583496661160-fb488b2c1a82?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1509551388413-e18d0ac5d495?w=500&auto=format&fit=crop&q=60'
  ],
  Footwear: [
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1607522370275-f14206abe5d3?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1603808033192-082d6919d3e1?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=500&auto=format&fit=crop&q=60'
  ],
  Accessories: [
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1624222247344-550fb8ecf7db?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1627123424574-724758594e93?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1577803645773-f96470509666?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&auto=format&fit=crop&q=60'
  ]
};

const colorsList = [
  ['Black'], ['White'], ['Blue'], ['Beige'], ['Grey'], ['Olive'], ['Pink'], ['Red'], ['Blue', 'White'], ['Black', 'Grey']
];

const seedProducts = async () => {
  try {
    console.log(`Connecting to MongoDB Atlas for seeding: ${MONGO_URI}`);
    await mongoose.connect(MONGO_URI);
    
    // Clear out existing catalog
    console.log('Clearing existing FashionProducts database...');
    await FashionProduct.deleteMany({});
    
    const seededProducts = [];

    // Generate exactly 100 products programmatically
    for (let i = 0; i < 100; i++) {
      // Rotate categories
      const category = categories[i % categories.length];
      
      // Select appropriate list items
      const brandOptions = brands[category];
      const brand = brandOptions[i % brandOptions.length];
      
      const itemOption = itemNames[category];
      const namePattern = itemOption[Math.floor(i / categories.length) % itemOption.length];
      const name = `${brand} ${namePattern}`;
      
      const imageOptions = images[category];
      const image = imageOptions[i % imageOptions.length];
      
      // Rotate genders, styles, and colors
      const gender = genders[i % genders.length];
      const style = styles[i % styles.length];
      const colors = colorsList[i % colorsList.length];
      
      // Random price between 499 and 4999 INR
      const price = Math.floor(Math.random() * 45) * 100 + 499;
      
      // Rotate retail sources
      const source = sources[i % sources.length];
      const productSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const productUrl = `${source.url}/search?q=${encodeURIComponent(name)}`;

      seededProducts.push({
        name,
        brand,
        image,
        price,
        category,
        gender,
        style,
        colors,
        productUrl
      });
    }

    console.log(`Prepared ${seededProducts.length} items. Committing to DB...`);
    await FashionProduct.insertMany(seededProducts);

    console.log('================================================');
    console.log('SUCCESS: Seeding of 100 FashionProducts complete!');
    console.log('================================================');
    
    process.exit(0);
  } catch (error) {
    console.error('SEED ERROR:', error.message);
    process.exit(1);
  }
};

seedProducts();
