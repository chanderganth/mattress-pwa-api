import Product from '../models/Product.js';
import CustomOrder from '../models/CustomOrder.js';
import InventoryItem from '../models/InventoryItem.js';

export async function analytics(req, res, next) {
  try {
    const [productCount, orderCounts, lowInventory] = await Promise.all([
      Product.countDocuments({}),
      CustomOrder.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      InventoryItem.find({ $expr: { $lte: ['$quantity', '$lowThreshold'] } }).lean()
    ]);
    res.json({
      productCount,
      orderCounts,
      lowInventory
    });
  } catch (err) { next(err); }
}
