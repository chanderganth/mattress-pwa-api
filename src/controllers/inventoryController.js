import InventoryItem from '../models/InventoryItem.js';

export async function listInventory(req, res, next) {
  try {
    const items = await InventoryItem.find({}).lean();
    res.json(items);
  } catch (err) { next(err); }
}

export async function createInventoryItem(req, res, next) {
  try {
    const item = await InventoryItem.create(req.body);
    res.status(201).json(item);
  } catch (err) { next(err); }
}

export async function updateInventoryItem(req, res, next) {
  try {
    const item = await InventoryItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return res.status(404).json({ error: 'Item not found' });
    res.json(item);
  } catch (err) { next(err); }
}

export async function deleteInventoryItem(req, res, next) {
  try {
    const item = await InventoryItem.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });
    res.json({ success: true });
  } catch (err) { next(err); }
}
