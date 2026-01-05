import Product from '../models/Product.js';

export async function listProducts(req, res, next) {
  try {
    const products = await Product.find({ enabled: true }).lean();
    res.json(products);
  } catch (err) { next(err); }
}

export async function getProduct(req, res, next) {
  try {
    const p = await Product.findById(req.params.id).lean();
    if (!p) return res.status(404).json({ error: 'Product not found' });
    res.json(p);
  } catch (err) { next(err); }
}

export async function createProduct(req, res, next) {
  try {
    const p = await Product.create(req.body);
    res.status(201).json(p);
  } catch (err) { next(err); }
}

export async function updateProduct(req, res, next) {
  try {
    const p = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!p) return res.status(404).json({ error: 'Product not found' });
    res.json(p);
  } catch (err) { next(err); }
}

export async function deleteProduct(req, res, next) {
  try {
    const p = await Product.findByIdAndDelete(req.params.id);
    if (!p) return res.status(404).json({ error: 'Product not found' });
    res.json({ success: true });
  } catch (err) { next(err); }
}
