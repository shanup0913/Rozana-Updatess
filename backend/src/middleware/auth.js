const User = require('../models/User');
const AdminAccount = require('../models/AdminAccount');
const { verifyUserToken, verifyAdminToken } = require('../utils/jwt');

function extractToken(req, cookieName) {
  if (req.cookies && req.cookies[cookieName]) {
    return req.cookies[cookieName];
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

async function protectUser(req, res, next) {
  try {
    const token = extractToken(req, 'np_user_token');
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    const decoded = verifyUserToken(token);
    if (decoded.type !== 'user') {
      return res.status(401).json({ success: false, message: 'Invalid user session' });
    }
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'User account not active' });
    }
    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired session token' });
  }
}

async function optionalUser(req, _res, next) {
  try {
    const token = extractToken(req, 'np_user_token');
    if (token) {
      const decoded = verifyUserToken(token);
      if (decoded.type === 'user') {
        const user = await User.findById(decoded.id);
        if (user && user.isActive) {
          req.user = user;
        }
      }
    }
  } catch {
    // Ignore invalid optional tokens
  }
  return next();
}

async function protectAdmin(req, res, next) {
  try {
    const token = extractToken(req, 'np_admin_token');
    if (!token) {
      return res.status(401).json({ success: false, message: 'Admin authentication required' });
    }
    const decoded = verifyAdminToken(token);
    if (decoded.type !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin privileges required' });
    }
    const admin = await AdminAccount.findById(decoded.id);
    if (!admin || !admin.isActive) {
      return res.status(401).json({ success: false, message: 'Admin account not active' });
    }
    req.admin = admin;
    return next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired admin token' });
  }
}

function requireAdminRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.admin || !allowedRoles.includes(req.admin.role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action',
      });
    }
    return next();
  };
}

module.exports = {
  protectUser,
  optionalUser,
  protectAdmin,
  requireAdminRole,
};
