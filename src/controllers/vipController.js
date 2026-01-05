import User from '../models/User.js';

export async function getVIPContent(req, res, next) {
  try {
    if (!req.user?.isVIP) return res.status(403).json({ error: 'VIP only' });
    res.json({
      usageGuide: {
        text: 'Rotate your mattress every 3 months. Avoid moisture.',
        videoUrl: 'https://example.com/videos/mattress-care.mp4'
      },
      rotationReminders: [
        { monthsFromPurchase: 3 },
        { monthsFromPurchase: 6 },
        { monthsFromPurchase: 9 }
      ],
      warrantyInfo: {
        years: 5,
        terms: 'Covers manufacturing defects; excludes wear and tear.'
      },
      serviceHistory: []
    });
  } catch (err) { next(err); }
}

export async function listVIPCustomers(req, res, next) {
  try {
    const users = await User.find({ isVIP: true }).lean();
    res.json(users);
  } catch (err) { next(err); }
}

export async function setVIP(req, res, next) {
  try {
    const user = await User.findOneAndUpdate({ uid: req.params.uid }, { isVIP: true, role: 'VIP' }, { new: true });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) { next(err); }
}
