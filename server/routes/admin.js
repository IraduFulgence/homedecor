const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');
const User = require('../models/User');
const adminAuth = require('../middleware/adminAuth');
const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email });
    if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const token = jwt.sign({ id: admin._id, email: admin.email, role: 'admin' }, process.env.JWT_SECRET, {
      expiresIn: '8h'
    });
    res.json({ token, email: admin.email, role: admin.role });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/profile', adminAuth, async (req, res) => {
  try {
    const admin = await Admin.findById(req.userId).select('-passwordHash');
    if (admin) return res.json({ ...admin.toObject(), isAdmin: true });
    const user = await User.findById(req.userId).select('-passwordHash');
    res.json({ ...user.toObject(), isAdmin: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/users', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const filter = {};
    if (search) filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
    const users = await User.find(filter)
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await User.countDocuments(filter);
    res.json({ users, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
