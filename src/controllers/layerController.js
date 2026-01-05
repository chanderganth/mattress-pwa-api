import Layer from '../models/Layer.js';

export async function listLayers(req, res, next) {
  try {
    const layers = await Layer.find({ enabled: true }).lean();
    res.json(layers);
  } catch (err) { next(err); }
}

export async function adminListLayers(req, res, next) {
  try {
    const layers = await Layer.find({}).lean();
    res.json(layers);
  } catch (err) { next(err); }
}

export async function createLayer(req, res, next) {
  try {
    const layer = await Layer.create(req.body);
    res.status(201).json(layer);
  } catch (err) { next(err); }
}

export async function updateLayer(req, res, next) {
  try {
    const layer = await Layer.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!layer) return res.status(404).json({ error: 'Layer not found' });
    res.json(layer);
  } catch (err) { next(err); }
}

export async function deleteLayer(req, res, next) {
  try {
    const layer = await Layer.findByIdAndDelete(req.params.id);
    if (!layer) return res.status(404).json({ error: 'Layer not found' });
    res.json({ success: true });
  } catch (err) { next(err); }
}
