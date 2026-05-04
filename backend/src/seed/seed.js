const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
dotenv.config();

const User = require('../models/User');
const Product = require('../models/Product');
const MarketPrice = require('../models/MarketPrice');
const Order = require('../models/Order');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/agriconnect';

const indianStates = ['Maharashtra', 'Punjab', 'Karnataka', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Gujarat'];

const priceData = [
  { commodity: 'Tomato', variety: 'Local', market: 'Azadpur', state: 'Delhi', minPrice: 800, maxPrice: 1400, modalPrice: 1100 },
  { commodity: 'Tomato', variety: 'Hybrid', market: 'Vashi', state: 'Maharashtra', minPrice: 900, maxPrice: 1600, modalPrice: 1250 },
  { commodity: 'Onion', variety: 'Red', market: 'Lasalgaon', state: 'Maharashtra', minPrice: 600, maxPrice: 1200, modalPrice: 900 },
  { commodity: 'Onion', variety: 'White', market: 'Koyambedu', state: 'Tamil Nadu', minPrice: 700, maxPrice: 1300, modalPrice: 950 },
  { commodity: 'Potato', variety: 'Jyoti', market: 'Agra', state: 'Uttar Pradesh', minPrice: 400, maxPrice: 800, modalPrice: 600 },
  { commodity: 'Potato', variety: 'Kufri', market: 'Azadpur', state: 'Delhi', minPrice: 450, maxPrice: 900, modalPrice: 650 },
  { commodity: 'Rice', variety: 'Basmati', market: 'Amritsar', state: 'Punjab', minPrice: 2500, maxPrice: 4000, modalPrice: 3200 },
  { commodity: 'Rice', variety: 'Sona Masuri', market: 'Warangal', state: 'Telangana', minPrice: 1800, maxPrice: 2800, modalPrice: 2200 },
  { commodity: 'Wheat', variety: 'Sharbati', market: 'Bhopal', state: 'Madhya Pradesh', minPrice: 1800, maxPrice: 2400, modalPrice: 2100 },
  { commodity: 'Cotton', variety: 'Bt Cotton', market: 'Akola', state: 'Maharashtra', minPrice: 5000, maxPrice: 7000, modalPrice: 6200 },
  { commodity: 'Soybean', variety: 'Yellow', market: 'Indore', state: 'Madhya Pradesh', minPrice: 3500, maxPrice: 4800, modalPrice: 4200 },
  { commodity: 'Sugarcane', variety: 'CoC 671', market: 'Coimbatore', state: 'Tamil Nadu', minPrice: 280, maxPrice: 340, modalPrice: 310 },
  { commodity: 'Banana', variety: 'Robusta', market: 'Kolhapur', state: 'Maharashtra', minPrice: 1200, maxPrice: 2000, modalPrice: 1600 },
  { commodity: 'Mango', variety: 'Alphonso', market: 'Ratnagiri', state: 'Maharashtra', minPrice: 3000, maxPrice: 6000, modalPrice: 4500 },
  { commodity: 'Chilli', variety: 'Teja', market: 'Guntur', state: 'Andhra Pradesh', minPrice: 8000, maxPrice: 15000, modalPrice: 11000 },
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      MarketPrice.deleteMany({}),
      Order.deleteMany({}),
    ]);
    console.log('🧹 Cleared existing data');

    // Create users
    const hashedPass = await bcrypt.hash('password123', 12);

    const [admin, farmer1, farmer2, buyer1, buyer2] = await User.insertMany([
      { name: 'Admin User', email: 'admin@agriconnect.com', password: hashedPass, role: 'admin', phone: '9000000000', location: { state: 'Delhi', district: 'New Delhi' } },
      { name: 'Ramesh Patel', email: 'ramesh@farmer.com', password: hashedPass, role: 'farmer', phone: '9811111111', location: { state: 'Maharashtra', district: 'Nashik', village: 'Igatpuri' } },
      { name: 'Suresh Kumar', email: 'suresh@farmer.com', password: hashedPass, role: 'farmer', phone: '9822222222', location: { state: 'Punjab', district: 'Ludhiana', village: 'Khanna' } },
      { name: 'Priya Sharma', email: 'priya@buyer.com', password: hashedPass, role: 'buyer', phone: '9833333333', location: { state: 'Maharashtra', district: 'Mumbai' } },
      { name: 'Arjun Mehta', email: 'arjun@buyer.com', password: hashedPass, role: 'buyer', phone: '9844444444', location: { state: 'Delhi', district: 'New Delhi' } },
    ]);
    console.log('👥 Users created');

    // Create products
    const products = await Product.insertMany([
      { name: 'Fresh Tomatoes', category: 'vegetables', description: 'Freshly harvested hybrid tomatoes, pesticide-free', unit: 'kg', quantity: 500, askingPrice: 25, mspPrice: 18, farmerId: farmer1._id, location: { state: 'Maharashtra', district: 'Nashik', village: 'Igatpuri' }, status: 'available', harvestDate: new Date(), expiryDate: new Date(Date.now() + 7 * 86400000) },
      { name: 'Red Onions', category: 'vegetables', description: 'Premium quality red onions, well-dried and stored', unit: 'kg', quantity: 2000, askingPrice: 18, mspPrice: 12, farmerId: farmer1._id, location: { state: 'Maharashtra', district: 'Nashik' }, status: 'available', harvestDate: new Date(Date.now() - 5 * 86400000), expiryDate: new Date(Date.now() + 30 * 86400000) },
      { name: 'Basmati Rice', category: 'grains', description: 'Long-grain aromatic Basmati rice, 1121 variety', unit: 'quintal', quantity: 50, askingPrice: 3200, mspPrice: 2800, farmerId: farmer2._id, location: { state: 'Punjab', district: 'Ludhiana' }, status: 'available', harvestDate: new Date(Date.now() - 15 * 86400000) },
      { name: 'Organic Wheat', category: 'grains', description: 'Certified organic wheat, Sharbati variety', unit: 'quintal', quantity: 100, askingPrice: 2200, mspPrice: 2015, farmerId: farmer2._id, location: { state: 'Punjab', district: 'Ludhiana' }, status: 'available', harvestDate: new Date(Date.now() - 10 * 86400000) },
      { name: 'Fresh Potatoes', category: 'vegetables', description: 'New season potatoes, Kufri Jyoti variety', unit: 'kg', quantity: 800, askingPrice: 14, mspPrice: 0, farmerId: farmer1._id, location: { state: 'Maharashtra', district: 'Pune' }, status: 'available', harvestDate: new Date() },
      { name: 'Alphonso Mangoes', category: 'fruits', description: 'GI-tagged Alphonso mangoes from Ratnagiri', unit: 'dozen', quantity: 200, askingPrice: 450, mspPrice: 0, farmerId: farmer1._id, location: { state: 'Maharashtra', district: 'Ratnagiri' }, status: 'available', harvestDate: new Date(), expiryDate: new Date(Date.now() + 5 * 86400000) },
      { name: 'Cotton Bales', category: 'other', description: 'High quality Bt Cotton with good fibre length', unit: 'quintal', quantity: 30, askingPrice: 6200, mspPrice: 6080, farmerId: farmer2._id, location: { state: 'Punjab', district: 'Bathinda' }, status: 'available' },
      { name: 'Turmeric Powder', category: 'spices', description: 'Pure ground turmeric, high curcumin content', unit: 'kg', quantity: 150, askingPrice: 95, mspPrice: 0, farmerId: farmer2._id, location: { state: 'Punjab', district: 'Ludhiana' }, status: 'available' },
    ]);
    console.log('🌾 Products created');

    // Create historical market price data (last 30 days)
    const marketPrices = [];
    for (let d = 30; d >= 0; d--) {
      const date = new Date(Date.now() - d * 86400000);
      priceData.forEach(p => {
        const variance = 0.9 + Math.random() * 0.2;
        marketPrices.push({
          ...p,
          minPrice: Math.round(p.minPrice * variance),
          maxPrice: Math.round(p.maxPrice * variance),
          modalPrice: Math.round(p.modalPrice * variance),
          date,
        });
      });
    }
    await MarketPrice.insertMany(marketPrices);
    console.log(`📈 ${marketPrices.length} market price records created`);

    // Create sample orders
    const order1 = await Order.create({
      productId: products[0]._id,
      buyerId: buyer1._id,
      farmerId: farmer1._id,
      quantity: 100,
      agreedPrice: 24,
      totalAmount: 2400,
      status: 'shipped',
      supplyChainEvents: [
        { status: 'Order Placed', description: 'Buyer placed order', timestamp: new Date(Date.now() - 3 * 86400000) },
        { status: 'confirmed', description: 'Farmer confirmed the order', timestamp: new Date(Date.now() - 2 * 86400000) },
        { status: 'shipped', description: 'Produce dispatched via transport', location: 'Nashik, Maharashtra', timestamp: new Date(Date.now() - 1 * 86400000) },
      ],
      deliveryAddress: { city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
    });

    console.log('📦 Sample orders created');
    console.log('\n🎉 Seed complete! Demo credentials:');
    console.log('   Admin:  admin@agriconnect.com / password123');
    console.log('   Farmer: ramesh@farmer.com / password123');
    console.log('   Buyer:  priya@buyer.com / password123');

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    await mongoose.disconnect();
    process.exit(1);
  }
}

seed();
