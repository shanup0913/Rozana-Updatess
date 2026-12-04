const User = require('../models/User');
const AdminAccount = require('../models/AdminAccount');
const { signUserToken, signAdminToken, getCookieOptions } = require('../utils/jwt');

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    bio: user.bio,
    role: user.role,
    createdAt: user.createdAt,
  };
}

function sanitizeAdmin(admin) {
  return {
    id: admin._id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
    designation: admin.designation,
    avatar: admin.avatar,
    lastLoginAt: admin.lastLoginAt,
  };
}

async function registerUser(req, res, next) {
  try {
    const { name, email, password } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name: String(name || '').trim(),
      email: normalizedEmail,
      password,
      lastLoginAt: new Date(),
    });

    const token = signUserToken(user);
    res.cookie('np_user_token', token, getCookieOptions(7 * 24 * 60 * 60 * 1000));

    return res.status(201).json({
      success: true,
      message: 'Welcome to Rozana Update! Your account has been created.',
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

async function loginUser(req, res, next) {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'This account has been deactivated' });
    }

    user.lastLoginAt = new Date();
    await user.save({ validateBeforeSave: false });

    const token = signUserToken(user);
    res.cookie('np_user_token', token, getCookieOptions(7 * 24 * 60 * 60 * 1000));

    return res.json({
      success: true,
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

function logoutUser(_req, res) {
  res.clearCookie('np_user_token', getCookieOptions(0));
  return res.json({ success: true, message: 'Logged out successfully' });
}

async function getCurrentUser(req, res) {
  return res.json({
    success: true,
    user: sanitizeUser(req.user),
  });
}

async function updateUserProfile(req, res, next) {
  try {
    const { name, bio } = req.body;
    if (name !== undefined) req.user.name = String(name).trim();
    if (bio !== undefined) req.user.bio = String(bio).trim().slice(0, 250);
    await req.user.save();

    return res.json({
      success: true,
      message: 'Profile updated successfully',
      user: sanitizeUser(req.user),
    });
  } catch (error) {
    return next(error);
  }
}

async function loginAdmin(req, res, next) {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();

    const admin = await AdminAccount.findOne({ email: normalizedEmail }).select('+password');
    if (!admin || !(await admin.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
    }

    if (!admin.isActive) {
      return res.status(403).json({ success: false, message: 'Admin account is disabled' });
    }

    admin.lastLoginAt = new Date();
    await admin.save({ validateBeforeSave: false });

    const token = signAdminToken(admin);
    res.cookie('np_admin_token', token, getCookieOptions(24 * 60 * 60 * 1000));

    return res.json({
      success: true,
      token,
      admin: sanitizeAdmin(admin),
    });
  } catch (error) {
    return next(error);
  }
}

function logoutAdmin(_req, res) {
  res.clearCookie('np_admin_token', getCookieOptions(0));
  return res.json({ success: true, message: 'Admin logged out successfully' });
}

async function getCurrentAdmin(req, res) {
  return res.json({
    success: true,
    admin: sanitizeAdmin(req.admin),
  });
}

async function listAdminAccounts(_req, res, next) {
  try {
    const accounts = await AdminAccount.find().sort({ createdAt: -1 }).lean();
    return res.json({ success: true, accounts });
  } catch (error) {
    return next(error);
  }
}

async function createAdminAccount(req, res, next) {
  try {
    const { name, email, password, role, designation } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();

    const existing = await AdminAccount.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Admin account with this email already exists' });
    }

    const admin = await AdminAccount.create({
      name: String(name || '').trim(),
      email: normalizedEmail,
      password,
      role: role === 'admin' ? 'admin' : 'editor',
      designation: designation || 'Senior Editor',
    });

    return res.status(201).json({
      success: true,
      message: 'Editorial account created',
      account: sanitizeAdmin(admin),
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
  updateUserProfile,
  loginAdmin,
  logoutAdmin,
  getCurrentAdmin,
  listAdminAccounts,
  createAdminAccount,
};
