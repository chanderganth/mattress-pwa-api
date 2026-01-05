import mongoose from 'mongoose';

const OrderStatusSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'CustomOrder', required: true },
  status: { type: String, enum: ['pending', 'manufacturing', 'packed', 'delivered'], default: 'pending' },
  updatedAt: { type: Date, default: Date.now },
  notes: { type: String }
});

export default mongoose.model('OrderStatus', OrderStatusSchema);
