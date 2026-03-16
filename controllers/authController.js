const bcrypt = require('bcrypt');
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');

const User = require('../models/user');
const RefreshToken = require('../models/refreshToken');
const logger = require('../config/logger');
const { issueAccessToken, issueRefreshToken, verifyToken } = require('../utils/token');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function getRefreshTokenExpiryDate() {
  return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
}

function setRefreshCookie(res, refreshToken) {
  res.cookie(process.env.COOKIE_REFRESH_NAME || 'refreshToken', refreshToken, {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}
async function saveRefreshToken(userId, refreshToken) {
  const tokenHash = hashToken(refreshToken);
  const expiresAt = getRefreshTokenExpiryDate();

  await RefreshToken.create({
    userId: userId,
    tokenHash: tokenHash,
    expiresAt: expiresAt
  });
}
// register a user
async function register(req, res) {
  const name = req.body.name;
  const email = req.body.email;
  const password = req.body.password;
  const exists = await User.findOne({ where: { email: email } });
  if (exists) {
    return res.status(400).json({
      success: false,
      message: 'Email already exists'
    });
  }
  const rounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10);
  const hashed = await bcrypt.hash(password, rounds);
  const user = await User.create({
    name: name,
    email: email,
    password: hashed,
    role: 'user'
  });
  logger.info('User registered: ' + user.email);
  const accessToken = issueAccessToken({
    id: user.id,
    role: user.role
  });

  const refreshToken = issueRefreshToken({
    id: user.id
  });
  await saveRefreshToken(user.id, refreshToken);
  setRefreshCookie(res, refreshToken);
  return res.status(201).json({
    success: true,
    message: 'Registered successfully',
    accessToken: accessToken,
    refreshToken: refreshToken
  });
}

// login
async function login(req, res) {
  const email = req.body.email;
  const password = req.body.password;

  const user = await User.findOne({ where: { email: email } });
  if (!user || !user.password) {
    return res.status(400).json({
      success: false,
      message: 'Invalid credentials'
    });
  }
  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.status(400).json({
      success: false,
      message: 'Invalid credentials'
    });
  }

  logger.info('User login: ' + user.email);
  const accessToken = issueAccessToken({
    id: user.id,
    role: user.role
  });
  const refreshToken = issueRefreshToken({
    id: user.id
  });
  await saveRefreshToken(user.id, refreshToken);
  setRefreshCookie(res, refreshToken);
  return res.json({
    success: true,
    message: 'Login successful',
    accessToken: accessToken,
    refreshToken: refreshToken
  });
}

// google oauth login
async function googleLogin(req, res) {
  const idToken = req.body.idToken;

  const ticket = await googleClient.verifyIdToken({
    idToken: idToken,
    audience: process.env.GOOGLE_CLIENT_ID
  });
  const payload = ticket.getPayload();
  const email = payload.email;
  const name = payload.name || 'Google User';
  const googleId = payload.sub;

  if (!email) {
    return res.status(400).json({
      success: false,
      message: 'Google email not found'
    });
  }

  let user = await User.findOne({ where: { email: email } });
  if (!user) {
    user = await User.create({
      name: name,
      email: email,
      googleId: googleId,
      password: null,
      role: 'user'
    });
    logger.info('Google user created: ' + email);
  } else {
    if (!user.googleId) {
      user.googleId = googleId;
      await user.save();
    }

    logger.info('Google login: ' + email);
  }
  const accessToken = issueAccessToken({
    id: user.id,
    role: user.role
  });

  const refreshToken = issueRefreshToken({
    id: user.id
  });
  await saveRefreshToken(user.id, refreshToken);
  setRefreshCookie(res, refreshToken);
  return res.json({
    success: true,
    message: 'Google login successful',
    accessToken: accessToken,
    refreshToken: refreshToken
  });
}
// refresh access token
async function refresh(req, res) {
  const cookieName = process.env.COOKIE_REFRESH_NAME || 'refreshToken';
  const refreshToken = req.cookies[cookieName];
  if (!refreshToken) {
    return res.status(401).json({
      success: false,
      message: 'Refresh token required'
    });
  }

  let payload;
  try {
    payload = verifyToken(refreshToken);
  } catch (err) {
    return res.status(403).json({
      success: false,
      message: 'Invalid refresh token'
    });
  }
  const tokenHash = hashToken(refreshToken);
  const savedToken = await RefreshToken.findOne({
    where: {
      userId: payload.id,
      tokenHash: tokenHash
    }
  });
  if (!savedToken) {
    return res.status(403).json({
      success: false,
      message: 'Refresh token not found'
    });
  }
  if (savedToken.expiresAt < new Date()) {
    await savedToken.destroy();
    return res.status(403).json({
      success: false,
      message: 'Refresh token expired'
    });
  }
  await savedToken.destroy();
  const user = await User.findByPk(payload.id);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }
  const newAccessToken = issueAccessToken({
    id: user.id,
    role: user.role
  });

  const newRefreshToken = issueRefreshToken({
    id: user.id
  });
  await saveRefreshToken(user.id, newRefreshToken);
  setRefreshCookie(res, newRefreshToken);
  return res.json({
  success: true,
  message: 'Access token refreshed',
  accessToken: newAccessToken,
  refreshToken: newRefreshToken
});
}

// logout
async function logout(req, res) {
  const cookieName = process.env.COOKIE_REFRESH_NAME || 'refreshToken';
  const refreshToken = req.cookies[cookieName];

  const clearOptions = {
    httpOnly: true,
    secure: false,
    sameSite: 'lax'
  };
  if (!refreshToken) {
    res.clearCookie(cookieName, clearOptions);
    return res.json({
      success: true,
      message: 'Logged out successfully'
    });
  }
  const tokenHash = hashToken(refreshToken);

  await RefreshToken.destroy({
    where: {
      userId: req.user.id,
      tokenHash: tokenHash
    }
  });
  res.clearCookie(cookieName, clearOptions);
  return res.json({
    success: true,
    message: 'Logged out successfully'
  });
}

module.exports = {
  register,login,googleLogin,refresh,logout};