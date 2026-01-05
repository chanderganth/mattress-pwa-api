import mongoose from 'mongoose';

const LayerRefSchema = new mongoose.Schema({
  layerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Layer', required: true },
  layerName: { type: String },
  materialType: { type: String },
  density: { type: Number },
  thicknessCm: { type: Number, required: true },
  ratePerCubicCm: { type: Number, required: true },
  orderSequence: { type: Number, required: true },
});

const BulkItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  productName: { type: String },
  quantity: { type: Number, default: 1 },
  unitPrice: { type: Number },
  itemTotal: { type: Number }
});

const CustomOrderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  type: { type: String, enum: ['custom', 'standard', 'bulk'], default: 'custom' },
  lengthCm: { type: Number, default: 0 },
  widthCm: { type: Number, default: 0 },
  layers: [LayerRefSchema],
  bulkItems: [BulkItemSchema],
  totalPrice: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'manufacturing', 'packed', 'delivered', 'cancelled'], default: 'pending' },
  customerName: { type: String },
  customerPhone: { type: String },
  customerAddress: { type: String },
  materialUsage: [{
    layerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Layer' },
    materialType: String,
    usedCubicCm: Number
  }],
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('CustomOrder', CustomOrderSchema);
