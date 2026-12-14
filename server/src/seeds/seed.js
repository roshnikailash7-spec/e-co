const bcrypt = require('bcryptjs');
const env = require('../config/env');
const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const Product = require('../models/Product');

const SAMPLE_PRODUCTS = [
  // Electronics (4)
  {
    name: 'PulsePro Wireless Noise-Canceling Headphones',
    description: 'Over-ear Bluetooth 5.3 headphones with active noise cancellation, 40-hour battery life, and plush memory foam ear cushions.',
    price: 179.99,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    stock: 25,
  },
  {
    name: 'ChronoFit Smart Watch Series 5',
    description: 'AMOLED fitness and health smartwatch featuring heart-rate monitoring, GPS tracking, sleep insights, and 7-day battery.',
    price: 229.00,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    stock: 18,
  },
  {
    name: 'KeyCraft Mechanical Wireless Keyboard',
    description: 'Compact 75% hot-swappable mechanical keyboard with tactile brown switches, aluminum frame, and dual USB-C/Bluetooth modes.',
    price: 119.50,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
    stock: 14,
  },
  {
    name: 'SoundBar Mini Portable Bluetooth Speaker',
    description: 'IP67 waterproof portable speaker with 360-degree rich bass sound and 16-hour playtime for indoor or outdoor listening.',
    price: 64.99,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80',
    stock: 0,
  },

  // Clothing (4)
  {
    name: 'NordicWeave Organic Cotton Hoodie',
    description: 'Heavyweight 400gsm brushed organic cotton fleece hoodie with relaxed fit and double-lined hood.',
    price: 68.00,
    category: 'Clothing',
    imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80',
    stock: 40,
  },
  {
    name: 'UrbanStride Classic Denim Jacket',
    description: 'Timeless mid-wash selvedge denim trucker jacket with reinforced stitching and brushed brass buttons.',
    price: 94.00,
    category: 'Clothing',
    imageUrl: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80',
    stock: 22,
  },
  {
    name: 'BreezeLinen Relaxed Button-Down Shirt',
    description: 'Breathable 100% European flax linen long-sleeve shirt tailored for warm-weather comfort and effortless layering.',
    price: 54.00,
    category: 'Clothing',
    imageUrl: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80',
    stock: 30,
  },
  {
    name: 'CloudRunner Knit Athletic Sneakers',
    description: 'Lightweight engineered-mesh running sneakers with responsive foam midsole and grippy rubber outsole.',
    price: 112.00,
    category: 'Clothing',
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
    stock: 16,
  },

  // Home & Kitchen (4)
  {
    name: 'BaristaCraft Pour-Over Coffee Kettle',
    description: 'Precision gooseneck stainless steel kettle with built-in thermometer and matte black finish for controlled pour-over brewing.',
    price: 49.99,
    category: 'Home & Kitchen',
    imageUrl: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80',
    stock: 35,
  },
  {
    name: 'Lumina Ceramic Table Lamp',
    description: 'Hand-glazed stoneware base paired with a warm linen drum shade, ideal for desks, nightstands, and reading corners.',
    price: 78.00,
    category: 'Home & Kitchen',
    imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
    stock: 12,
  },
  {
    name: 'ChefEdge Damascus 8-Inch Chef Knife',
    description: '67-layer Damascus steel blade with balanced pakkawood ergonomic handle for effortless slicing and dicing.',
    price: 135.00,
    category: 'Home & Kitchen',
    imageUrl: 'https://images.unsplash.com/photo-1593618998160-e34014e67546?auto=format&fit=crop&w=800&q=80',
    stock: 10,
  },
  {
    name: 'PureMist Ultrasonic Aroma Diffuser',
    description: 'Whisper-quiet 300ml wood-grain essential oil diffuser with ambient warm LED glow and auto shut-off timer.',
    price: 34.50,
    category: 'Home & Kitchen',
    imageUrl: 'https://images.unsplash.com/photo-1602928321679-560bb453f190?auto=format&fit=crop&w=800&q=80',
    stock: 45,
  },

  // Accessories (3)
  {
    name: 'Voyager Full-Grain Leather Backpack',
    description: 'Minimalist commuter backpack crafted from full-grain leather with padded 16-inch laptop sleeve and hidden passport pocket.',
    price: 159.00,
    category: 'Accessories',
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    stock: 15,
  },
  {
    name: 'Solstice Polarized Aviator Sunglasses',
    description: 'Lightweight titanium-frame polarized UV400 sunglasses with anti-reflective lenses and hard leather travel case.',
    price: 89.00,
    category: 'Accessories',
    imageUrl: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80',
    stock: 28,
  },
  {
    name: 'SlimVault RFID Leather Wallet',
    description: 'Ultra-slim vegetable-tanned leather bifold wallet holding up to 8 cards plus folded bills with RFID shielding.',
    price: 42.00,
    category: 'Accessories',
    imageUrl: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80',
    stock: 50,
  },

  // Sports & Outdoors (3)
  {
    name: 'ZenFlow Natural Cork Yoga Mat',
    description: 'Eco-friendly 5mm non-slip cork and natural tree rubber yoga mat with alignment markers and cotton carry strap.',
    price: 62.00,
    category: 'Sports & Outdoors',
    imageUrl: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=800&q=80',
    stock: 20,
  },
  {
    name: 'TrailBlaze Insulated Steel Bottle 32oz',
    description: 'Double-wall vacuum-insulated stainless steel water bottle that keeps drinks icy cold for 24 hours or piping hot for 12.',
    price: 29.99,
    category: 'Sports & Outdoors',
    imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80',
    stock: 60,
  },
  {
    name: 'SummitPro Adjustable Dumbbell Set',
    description: 'Space-saving quick-dial adjustable dumbbell pair ranging from 5 lb to 52.5 lb with durable molded storage trays.',
    price: 249.00,
    category: 'Sports & Outdoors',
    imageUrl: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=800&q=80',
    stock: 8,
  },
];

async function seedAdmin() {
  const existingAdmin = await User.findOne({ email: env.adminEmail.toLowerCase() });
  if (existingAdmin) {
    if (existingAdmin.role !== 'ADMIN') {
      existingAdmin.role = 'ADMIN';
      await existingAdmin.save();
    }
    return { created: false, admin: existingAdmin };
  }

  const passwordHash = await bcrypt.hash(env.adminPassword, 10);
  const admin = await User.create({
    name: env.adminName,
    email: env.adminEmail.toLowerCase(),
    passwordHash,
    role: 'ADMIN',
  });

  return { created: true, admin };
}

async function seedProducts() {
  const existingCount = await Product.countDocuments();
  if (existingCount > 0) {
    return { inserted: 0, total: existingCount };
  }
  const created = await Product.insertMany(SAMPLE_PRODUCTS);
  return { inserted: created.length, total: created.length };
}

async function seedAll() {
  const adminRes = await seedAdmin();
  const productRes = await seedProducts();
  return { adminRes, productRes };
}

async function runSeed() {
  await connectDB();
  const { adminRes, productRes } = await seedAll();
  console.log(
    adminRes.created
      ? `[Seed] Created default admin: ${adminRes.admin.email}`
      : `[Seed] Admin already exists: ${adminRes.admin.email}`
  );
  console.log(
    productRes.inserted > 0
      ? `[Seed] Inserted ${productRes.inserted} sample products`
      : `[Seed] Products already seeded (${productRes.total} total)`
  );
  await disconnectDB();
}

if (require.main === module) {
  runSeed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[Seed] Failed:', err);
      process.exit(1);
    });
}

module.exports = {
  SAMPLE_PRODUCTS,
  seedAdmin,
  seedProducts,
  seedAll,
  runSeed,
};
