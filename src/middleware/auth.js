import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'mattress-pwa-secret-key-2024';

export function requireAuth(requiredRole = null) {
  return async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

      if (!token) {
        return res.status(401).json({ error: 'Missing Authorization token' });
      }

      // Verify JWT token
      const decoded = jwt.verify(token, JWT_SECRET);
      
      // Find user in database
      let dbUser = await User.findById(decoded.id);
      if (!dbUser) {
        return res.status(401).json({ error: 'User not found' });
      }

      req.user = {
        uid: dbUser.uid || dbUser._id.toString(),
        email: dbUser.email,
        role: dbUser.role || 'CUSTOMER',
        isVIP: !!dbUser.isVIP,
        dbId: dbUser._id
      };

      // Check role if required
      if (requiredRole) {
        const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
        if (!roles.includes(req.user.role)) {
          return res.status(403).json({ error: 'Forbidden: insufficient role' });
        }
      }

      next();
    } catch (err) {
      if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
        return res.status(401).json({ error: 'Invalid or expired token' });
      }
      err.status = 401;
      next(err);
    }
  };
}
