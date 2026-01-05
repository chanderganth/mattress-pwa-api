import mongoose from 'mongoose';

// Color with linked images
const ColorImageSchema = new mongoose.Schema({
  colorName: { type: String, required: true },
  colorCode: { type: String }, // Optional hex color code
  images: [{ type: String }] // Images for this color
}, { _id: true });

// Density variant schema for mattress products
const VariantSchema = new mongoose.Schema({
  density: { type: Number }, // 28, 32, 40, or null for Luxury
  variantName: { type: String, required: true }, // Standard Comfort, Premium Comfort, etc.
  comfortLevel: { type: String }, // Basic, Balanced, Firm, Premium
  materialType: { type: String }, // Foam type description
  price: { type: Number, required: true },
  retailerPrice: { type: Number },
  colorImages: [ColorImageSchema], // Colors with their images for this variant
  colors: [{ type: String }], // Legacy: simple color names
  description: { type: String }
}, { _id: true });

const ProductSchema = new mongoose.Schema({
  type: { type: String, enum: ['STANDARD', 'CUSTOM'], required: true },
  name: { type: String, required: true },
  sku: { type: String, index: true },
  description: { type: String },
  images: [{ type: String }], // Default images (legacy)
  videos: [{ type: String }],
  colorImages: [ColorImageSchema], // Colors with their images
  colors: [{ type: String }], // Legacy: simple color names
  variants: [VariantSchema], // Density variants
  price: { type: Number }, // Default price (legacy support)
  retailerPrice: { type: Number },
  size: {
    lengthCm: Number,
    widthCm: Number,
    thicknessCm: Number
  },
  enabled: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Product', ProductSchema);
