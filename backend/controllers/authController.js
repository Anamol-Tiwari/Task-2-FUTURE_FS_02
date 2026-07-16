const asyncHandler = require('express-async-handler');
const Admin = require('../models/Admin');
const generateToken = require('../utils/generateToken');

// @desc    Register a new admin
// @route   POST /api/auth/register
// @access  Public
const registerAdmin = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await Admin.findOne({ email });
  if (existing) {
    res.status(400);
    throw new Error('An account with this email already exists');
  }

  const admin = await Admin.create({ name, email, password });

  res.status(201).json({
    success: true,
    data: {
      admin: admin.toSafeObject(),
      token: generateToken(admin._id),
    },
  });
});

// @desc    Log in an admin
// @route   POST /api/auth/login
// @access  Public
const loginAdmin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const admin = await Admin.findOne({ email }).select('+password');
  if (!admin || !(await admin.comparePassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  res.json({
    success: true,
    data: {
      admin: admin.toSafeObject(),
      token: generateToken(admin._id),
    },
  });
});

// @desc    Get the currently logged-in admin (used to restore session on refresh)
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { admin: req.admin.toSafeObject() } });
});

module.exports = { registerAdmin, loginAdmin, getMe };
