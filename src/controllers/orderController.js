import CustomOrder from '../models/CustomOrder.js';
import User from '../models/User.js';
import InventoryItem from '../models/InventoryItem.js';
import { calculateTotalPrice, calculateTotalPriceWithRole } from '../utils/price.js';
import { computeMaterialUsageForOrder, deductMaterial, isLowStock } from '../utils/stock.js';
import { notifyAdminLowStock } from '../utils/notifications.js';
import Product from '../models/Product.js';

export async function createCustomOrder(req, res, next) {
  try {
    const { lengthCm, widthCm, layers, customerName, customerPhone, customerAddress } = req.body;
    const role = req.user?.role || 'CUSTOMER';
    const totalPrice = calculateTotalPriceWithRole(layers, lengthCm, widthCm, role);
    const order = await CustomOrder.create({
      userId: req.user?.dbId || null,
      lengthCm,
      widthCm,
      layers,
      totalPrice,
      status: 'pending',
      customerName: customerName || '',
      customerPhone: customerPhone || '',
      customerAddress: customerAddress || ''
    });

    const usage = computeMaterialUsageForOrder(order);
    order.materialUsage = usage;

    for (const u of usage) {
      const inv = await InventoryItem.findOne({ $or: [ { materialType: u.materialType }, { name: u.materialType } ] });
      if (inv) {
        deductMaterial(inv, u.usedCubicCm);
        await inv.save();
        if (isLowStock(inv)) {
          await notifyAdminLowStock({ itemName: inv.name || inv.materialType, quantity: inv.quantity });
        }
      }
    }

    await order.save();

    if (req.user?.uid) {
      let user = await User.findOne({ uid: req.user.uid });
      if (user && user.role === 'CUSTOMER') {
        user.role = 'VIP';
        user.isVIP = true;
        await user.save();
      }
    }

    res.status(201).json(order);
  } catch (err) { next(err); }
}

export async function createStandardOrder(req, res, next) {
  try {
    const { productId, quantity = 1, customerName, customerPhone, customerAddress } = req.body;
    const product = await Product.findById(productId);
    if (!product || product.type !== 'STANDARD' || !product.enabled) {
      return res.status(400).json({ error: 'Invalid standard product' });
    }
    const role = req.user?.role || 'CUSTOMER';
    const price = role === 'RETAILER' ? (product.retailerPrice || product.price) : product.price;
    const totalPrice = (price || 0) * Number(quantity);
    const order = await CustomOrder.create({
      userId: req.user?.dbId || null,
      productId: product._id,
      lengthCm: product.size?.lengthCm || 0,
      widthCm: product.size?.widthCm || 0,
      layers: [],
      totalPrice,
      status: 'pending',
      customerName: customerName || '',
      customerPhone: customerPhone || '',
      customerAddress: customerAddress || '',
      materialUsage: []
    });
    res.status(201).json(order);
  } catch (err) { next(err); }
}

export async function createBulkOrder(req, res, next) {
  try {
    const { items, customerName, customerPhone, customerAddress } = req.body;
    
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'No items provided for bulk order' });
    }

    const role = req.user?.role || 'CUSTOMER';
    let totalPrice = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product || !product.enabled) {
        return res.status(400).json({ error: 'Invalid product: ' + item.productId });
      }
      const price = role === 'RETAILER' ? (product.retailerPrice || product.price) : product.price;
      const itemTotal = (price || 0) * Number(item.quantity || 1);
      totalPrice += itemTotal;
      orderItems.push({
        productId: product._id,
        productName: product.name,
        quantity: item.quantity || 1,
        unitPrice: price,
        itemTotal
      });
    }

    const order = await CustomOrder.create({
      userId: req.user?.dbId || null,
      type: 'bulk',
      bulkItems: orderItems,
      lengthCm: 0,
      widthCm: 0,
      layers: [],
      totalPrice,
      status: 'pending',
      customerName: customerName || '',
      customerPhone: customerPhone || '',
      customerAddress: customerAddress || '',
      materialUsage: []
    });

    res.status(201).json(order);
  } catch (err) { next(err); }
}

export async function listOrders(req, res, next) {
  try {
    let q = {};
    if (req.user?.role === 'ADMIN') {
      q = {};
    } else if (req.user?.dbId) {
      q = { userId: req.user.dbId };
    } else {
      q = {};
    }
    const orders = await CustomOrder.find(q).sort({ createdAt: -1 }).lean();
    res.json(orders);
  } catch (err) { next(err); }
}

export async function updateOrderStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!['pending', 'manufacturing', 'packed', 'delivered', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const order = await CustomOrder.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) { next(err); }
}
