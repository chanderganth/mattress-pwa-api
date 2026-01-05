import User from '../models/User.js';

export async function getMe(req, res, next) {
  try {
    if (!req.user?.uid) return res.status(401).json({ error: 'Unauthorized' });
    const user = await User.findOne({ uid: req.user.uid }).lean();
    res.json({ uid: req.user.uid, email: req.user.email, role: user?.role || 'CUSTOMER', isVIP: !!user?.isVIP, dbId: user?._id });
  } catch (err) { next(err); }
}
