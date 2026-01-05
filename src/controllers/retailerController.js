import Product from '../models/Product.js';
import CustomOrder from '../models/CustomOrder.js';
import { calculateTotalPriceWithRole } from '../utils/price.js';
import PDFDocument from 'pdfkit';

export async function listRetailerProducts(req, res, next) {
  try {
    const products = await Product.find({ enabled: true }).lean();
    // Add displayPrice resolving retailerPrice fallback to price
    const withPrice = products.map(p => ({
      ...p,
      displayPrice: p.retailerPrice != null ? p.retailerPrice : p.price
    }));
    res.json(withPrice);
  } catch (err) { next(err); }
}

export async function createBulkOrders(req, res, next) {
  try {
    const orders = req.body.orders || [];
    const created = [];
    for (const o of orders) {
      if (o.type === 'CUSTOM') {
        const totalPrice = calculateTotalPriceWithRole(o.layers, o.lengthCm, o.widthCm, 'RETAILER');
        const co = await CustomOrder.create({ userId: req.user?.dbId, lengthCm: o.lengthCm, widthCm: o.widthCm, layers: o.layers, totalPrice, status: 'pending' });
        created.push(co);
      } else if (o.type === 'STANDARD') {
        const p = await Product.findById(o.productId);
        if (!p || !p.enabled || p.type !== 'STANDARD') continue;
        const price = p.retailerPrice != null ? p.retailerPrice : (p.price || 0);
        const co = await CustomOrder.create({ userId: req.user?.dbId, productId: p._id, lengthCm: p.size?.lengthCm || 0, widthCm: p.size?.widthCm || 0, layers: [], totalPrice: price * (o.quantity || 1), status: 'pending' });
        created.push(co);
      }
    }
    res.status(201).json({ count: created.length, orders: created });
  } catch (err) { next(err); }
}

export async function downloadInvoice(req, res, next) {
  try {
    const order = await CustomOrder.findById(req.params.id).lean();
    if (!order || String(order.userId) !== String(req.user?.dbId)) return res.status(404).json({ error: 'Order not found' });
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=invoice-${order._id}.pdf`);
    doc.pipe(res);

    doc.fontSize(20).text('Invoice', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Order ID: ${order._id}`);
    doc.text(`Date: ${new Date(order.createdAt).toLocaleString()}`);
    doc.moveDown();
    doc.text('Items:');
    if (order.layers?.length) {
      order.layers.forEach((l, i) => {
        doc.text(`${i+1}. ${l.layerName} - ${l.materialType} | Thickness: ${l.thicknessCm}cm | Rate: ${l.ratePerCubicCm}`);
      });
    } else {
      doc.text('Standard product order');
    }
    doc.moveDown();
    doc.fontSize(14).text(`Total: ₹ ${Number(order.totalPrice).toFixed(2)}`, { align: 'right' });
    doc.end();
  } catch (err) { next(err); }
}
