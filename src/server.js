import dotenv from 'dotenv';
import http from 'http';
import bcrypt from 'bcryptjs';
import app from './app.js';
import { connectDB } from './config/db.js';
import Layer from './models/Layer.js';
import Product from './models/Product.js';
import CustomOrder from './models/CustomOrder.js';
import InventoryItem from './models/InventoryItem.js';
import User from './models/User.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

async function seedData() {
  // Seed layers
  const existingLayers = await Layer.countDocuments();
  let layers = [];
  if (existingLayers === 0) {
    layers = await Layer.insertMany([
      { name: 'Memory Foam', materialType: 'Foam', density: 60, ratePerCubicCm: 0.03, retailerRatePerCubicCm: 0.025, enabled: true },
      { name: 'Latex', materialType: 'Latex', density: 70, ratePerCubicCm: 0.04, retailerRatePerCubicCm: 0.033, enabled: true },
      { name: 'HR Foam', materialType: 'Foam', density: 45, ratePerCubicCm: 0.02, retailerRatePerCubicCm: 0.017, enabled: true },
      { name: 'Rebonded Foam', materialType: 'Foam', density: 90, ratePerCubicCm: 0.015, retailerRatePerCubicCm: 0.012, enabled: true },
      { name: 'Coir', materialType: 'Natural', density: 80, ratePerCubicCm: 0.025, retailerRatePerCubicCm: 0.02, enabled: true },
    ]);
    console.log('Auto-seeded layers');
  } else {
    layers = await Layer.find();
  }

  // Seed products
  const existingProducts = await Product.countDocuments();
  if (existingProducts === 0) {
    await Product.insertMany([
      { type: 'STANDARD', name: 'CloudSleep Single', description: '75x36 inch single mattress with memory foam.', price: 8000, retailerPrice: 7000, size: { lengthCm: 190, widthCm: 90, thicknessCm: 15 }, images: ['/images/single.jpg'], enabled: true },
      { type: 'STANDARD', name: 'CloudSleep Double', description: '75x48 inch double mattress.', price: 12000, retailerPrice: 10500, size: { lengthCm: 190, widthCm: 120, thicknessCm: 18 }, images: ['/images/double.jpg'], enabled: true },
      { type: 'STANDARD', name: 'CloudSleep Queen', description: '78x60 inch queen size mattress.', price: 18000, retailerPrice: 15500, size: { lengthCm: 200, widthCm: 150, thicknessCm: 20 }, images: ['/images/queen.jpg'], enabled: true },
      { type: 'STANDARD', name: 'CloudSleep King', description: '78x72 inch king size mattress.', price: 25000, retailerPrice: 22000, size: { lengthCm: 200, widthCm: 180, thicknessCm: 25 }, images: ['/images/king.jpg'], enabled: true },
      { type: 'CUSTOM', name: 'Custom Builder Mattress', description: 'Build your own mattress.', enabled: true }
    ]);
    console.log('Auto-seeded products');
  }

  // Create demo users with passwords
  const hashedUserPass = await bcrypt.hash('user123', 12);
  const hashedAdminPass = await bcrypt.hash('VBeverthing@2026', 12);
  const hashedRetailerPass = await bcrypt.hash('retailer123', 12);

  let demoUser = await User.findOne({ email: 'user@demo.com' });
  if (!demoUser) {
    demoUser = await User.create({ uid: 'demo-user-uid', email: 'user@demo.com', displayName: 'Demo User', phone: '9876543210', password: hashedUserPass, role: 'CUSTOMER', isVIP: false });
    console.log('Auto-seeded demo user');
  }

  let adminUser = await User.findOne({ email: 'chanderganth1000@gmail.com' });
  if (!adminUser) {
    await User.create({ uid: 'admin-uid', email: 'chanderganth1000@gmail.com', displayName: 'Chanderganth', password: hashedAdminPass, role: 'ADMIN', isVIP: true });
    console.log('Auto-seeded admin user');
  }

  let retailerUser = await User.findOne({ email: 'retailer@demo.com' });
  if (!retailerUser) {
    await User.create({ uid: 'retailer-uid', email: 'retailer@demo.com', displayName: 'Demo Retailer', phone: '9988776655', password: hashedRetailerPass, role: 'RETAILER', isVIP: false });
    console.log('Auto-seeded retailer user');
  }

  // Seed sample orders
  const existingOrders = await CustomOrder.countDocuments();
  if (existingOrders === 0 && layers.length > 0) {
    await CustomOrder.insertMany([
      { userId: demoUser._id, lengthCm: 200, widthCm: 150, layers: [{ layerId: layers[0]._id, layerName: layers[0].name, materialType: layers[0].materialType, thicknessCm: 5, ratePerCubicCm: layers[0].ratePerCubicCm, orderSequence: 0 }], totalPrice: 12500, status: 'pending', customerName: 'Rahul Sharma', customerPhone: '9876543210', customerAddress: '123 MG Road, Bangalore' },
      { userId: demoUser._id, lengthCm: 180, widthCm: 180, layers: [{ layerId: layers[1]._id, layerName: layers[1].name, materialType: layers[1].materialType, thicknessCm: 8, ratePerCubicCm: layers[1].ratePerCubicCm, orderSequence: 0 }], totalPrice: 18200, status: 'manufacturing', customerName: 'Priya Patel', customerPhone: '9123456789', customerAddress: '456 Anna Nagar, Chennai' },
      { userId: demoUser._id, lengthCm: 190, widthCm: 90, layers: [{ layerId: layers[0]._id, layerName: layers[0].name, materialType: layers[0].materialType, thicknessCm: 4, ratePerCubicCm: layers[0].ratePerCubicCm, orderSequence: 0 }], totalPrice: 8500, status: 'packed', customerName: 'Amit Kumar', customerPhone: '9988776655', customerAddress: '789 Connaught Place, Delhi' }
    ]);
    console.log('Auto-seeded orders');
  }

  // Seed inventory
  const existingInventory = await InventoryItem.countDocuments();
  if (existingInventory === 0) {
    await InventoryItem.insertMany([
      { name: 'Memory Foam Sheet', materialType: 'Foam', quantity: 150, unit: 'sheets', lowStockThreshold: 20 },
      { name: 'Latex Block', materialType: 'Latex', quantity: 80, unit: 'blocks', lowStockThreshold: 15 },
      { name: 'HR Foam Roll', materialType: 'Foam', quantity: 200, unit: 'rolls', lowStockThreshold: 30 }
    ]);
    console.log('Auto-seeded inventory');
  }
}

async function start() {
  try {
    await connectDB();
    if (process.env.MONGO_MEMORY === 'true') {
      await seedData();
    }
    const server = http.createServer(app);
    server.listen(PORT, function() {
      console.log('Server running on port ' + PORT);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
