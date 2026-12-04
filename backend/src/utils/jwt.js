const jwt = require('jsonwebtoken');

function getUserSecret() {
  return process.env.JWT_SECRET || 'rozanaupdate_dev_user_secret_change_in_prod';
}

function getAdminSecret() {
  return process.env.JWT_ADMIN_SECRET || 'rozanaupdate_dev_admin_secret_change_in_prod';
}

function signUserToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role, type: 'user' },
    getUserSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function verifyUserToken(token) {
  return jwt.verify(token, getUserSecret());
}

function signAdminToken(admin) {
  return jwt.sign(
    { id: admin._id.toString(), role: admin.role, type: 'admin' },
    getAdminSecret(),
    { expiresIn: process.env.JWT_ADMIN_EXPIRES_IN || '1d' }
  );
}

function verifyAdminToken(token) {
  return jwt.verify(token, getAdminSecret());
}

function getCookieOptions(maxAgeMs) {
  const isHttps =
    process.env.COOKIE_SECURE === 'true' ||
    (process.env.SITE_URL || '').startsWith('https://');
  return {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    maxAge: maxAgeMs,
  };
}

module.exports = {
  signUserToken,
  verifyUserToken,
  signAdminToken,
  verifyAdminToken,
  getCookieOptions,
};
