import dotenv from 'dotenv';
import { connectDB } from '../src/config/db.js';
import Layer from '../src/models/Layer.js';
import Product from '../src/models/Product.js';

dotenv.config();

async function run() {
  try {
    await connectDB();

    const existingLayers = await Layer.countDocuments();
    if (existingLayers === 0) {
      await Layer.insertMany([
        { name: 'Memory Foam', materialType: 'Foam', density: 60, ratePerCubicCm: 0.03, retailerRatePerCubicCm: 0.025, enabled: true },
        { name: 'Latex', materialType: 'Latex', density: 70, ratePerCubicCm: 0.04, retailerRatePerCubicCm: 0.033, enabled: true },
        { name: 'HR Foam', materialType: 'Foam', density: 45, ratePerCubicCm: 0.02, retailerRatePerCubicCm: 0.017, enabled: true },
      ]);
      console.log('Seeded layers');
    } else {
      console.log('Layers already exist, skipping');
    }

    const existingProducts = await Product.countDocuments();
    if (existingProducts === 0) {
      await Product.insertMany([
        { type: 'STANDARD', name: 'Standard Single Mattress', description: '90x190cm, medium-firm.', price: 8000, retailerPrice: 7000, size: { lengthCm: 190, widthCm: 90, thicknessCm: 12 }, enabled: true },
        { type: 'CUSTOM', name: 'Custom Mattress', description: 'Build your own layer-based mattress.', enabled: true }
      ]);
      console.log('Seeded products');
    } else {
      console.log('Products already exist, skipping');
    }

    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
}

run();
