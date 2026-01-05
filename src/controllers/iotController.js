// Future-ready Smart Mattress API placeholders (no hardware)
export async function fold(req, res) { res.json({ action: 'fold', status: 'accepted' }); }
export async function unfold(req, res) { res.json({ action: 'unfold', status: 'accepted' }); }
export async function changeSize(req, res) { res.json({ action: 'change-size', status: 'accepted', size: req.body.size }); }
export async function raiseBed(req, res) { res.json({ action: 'raise-bed', status: 'accepted', level: req.body.level }); }
export async function lowerBed(req, res) { res.json({ action: 'lower-bed', status: 'accepted', level: req.body.level }); }
export async function adjustFirmness(req, res) { res.json({ action: 'adjust-firmness', status: 'accepted', firmness: req.body.firmness }); }
