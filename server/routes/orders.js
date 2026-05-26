const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const authMiddleware = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod, notes, guestEmail } = req.body;
    if (!items || !items.length) return res.status(400).json({ message: 'Order must have at least one item' });

    const resolvedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product || !product.isActive) {
        return res.status(400).json({ message: `Product not found: ${item.productId}` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for: ${product.title}` });
      }
      resolvedItems.push({
        product: product._id,
        title: product.title,
        imageUrl: product.imageUrl,
        price: product.price,
        quantity: item.quantity
      });
      subtotal += product.price * item.quantity;

      await Product.findByIdAndUpdate(product._id, { $inc: { stock: -item.quantity } });
    }

    const orderData = {
      items: resolvedItems,
      subtotal,
      total: subtotal,
      shippingAddress,
      paymentMethod: paymentMethod || 'cash_on_delivery',
      notes
    };

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const jwt = require('jsonwebtoken');
      try {
        const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
        orderData.user = decoded.id;
      } catch (_) {}
    }
    if (!orderData.user) orderData.guestEmail = guestEmail;

    const order = await Order.create(orderData);
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/my', authMiddleware, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.userId }).sort({ createdAt: -1 }).populate('items.product', 'title imageUrl');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.product', 'title imageUrl');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.user && order.user.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/', adminAuth, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = status ? { status } : {};
    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate('user', 'name email');
    const total = await Order.countDocuments(filter);
    res.json({ orders, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id/status', adminAuth, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
