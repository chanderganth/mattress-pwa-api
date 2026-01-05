import mongoose from 'mongoose';

const LayerSchema = new mongoose.Schema({
  name: { type: String, required: true }, // e.g., Memory Foam
  materialType: { type: String, required: true }, // e.g., Foam, Latex
  density: { type: Number, required: true }, // kg/m^3 or similar
  ratePerCubicCm: { type: Number, required: true },
  retailerRatePerCubicCm: { type: Number },
  enabled: { type: Boolean, default: true },
  description: { type: String },
  imageUrl: { type: String },
  orderHint: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Layer', LayerSchema);
