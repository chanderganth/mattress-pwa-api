import mongoose from 'mongoose';

const InventoryItemSchema = new mongoose.Schema({
  name: { type: String, required: true }, // Foam, Fabric etc.
  materialType: { type: String },
  quantity: { type: Number, required: true, default: 0 }, // in cubic cm or unit
  unit: { type: String, default: 'cubic_cm' },
  lowThreshold: { type: Number, default: 0 },
  notes: { type: String },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('InventoryItem', InventoryItemSchema);
