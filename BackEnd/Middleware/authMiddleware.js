// File: backend/middlewares/authMiddleware.js

import jwt from 'jsonwebtoken';
import User from '../models/User.Model.js';
/**
 * @desc    Protect routes: Check if user is logged in
 * @access  Private
 */
const protect = async (req, res, next) => {
  let token;

  // 1. Read the token from the cookie
  token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  try {
    // 2. Verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Get user from the token (and attach to req object)
    // Hum password ko chhodkar saari details fetch kar rahe hain
    req.user = await User.findById(decoded.userId).select('-password');

    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized, user not found' });
    }
    //hmne uss user ko hi daal diya hai na ki {id,role ke}
    
    // 4. Move to the next middleware or controller
    next();
  } catch (error) {
    console.error(error);
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

/**
 * @desc    Admin middleware: Check if user is an admin
 * @access  Private (Admin)
 */
const admin = (req, res, next) => {
  // Yeh 'protect' middleware ke baad chalega
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({ message: 'Not authorized as an admin' });
  }
};

export { protect, admin };