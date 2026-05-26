const express = require('express');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const ClassSession = require('../models/ClassSession');
const Event = require('../models/Event');
const EventRegistration = require('../models/EventRegistration');
const router = express.Router();

router.get('/summary', async (req, res) => {
  try {
    const [
      totalProducts,
      totalUsers,
      totalOrders,
      totalEvents,
      totalSessions
    ] = await Promise.all([
      Product.countDocuments({ isActive: true }),
      User.countDocuments(),
      Order.countDocuments(),
      Event.countDocuments({ isActive: true }),
      ClassSession.countDocuments({ isActive: true })
    ]);

    const revenueAgg = await Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);
    const totalRevenue = revenueAgg[0]?.total || 0;

    const eventRevenueAgg = await EventRegistration.aggregate([
      { $match: { status: 'confirmed' } },
      { $group: { _id: null, total: { $sum: '$totalPaid' } } }
    ]);
    const eventRevenue = eventRevenueAgg[0]?.total || 0;

    const pendingOrders = await Order.countDocuments({ status: 'pending' });
    const confirmedSessions = await ClassSession.aggregate([
      { $unwind: '$registrations' },
      { $match: { 'registrations.status': 'confirmed' } },
      { $count: 'total' }
    ]);

    res.json({
      totalProducts,
      totalUsers,
      totalOrders,
      totalEvents,
      totalSessions,
      totalRevenue: totalRevenue + eventRevenue,
      pendingOrders,
      confirmedSessionBookings: confirmedSessions[0]?.total || 0
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/revenue', async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    const days = period === '7d' ? 7 : period === '90d' ? 90 : 30;
    const since = new Date();
    since.setDate(since.getDate() - days);

    const orderRevenue = await Order.aggregate([
      { $match: { createdAt: { $gte: since }, status: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const eventRevenue = await EventRegistration.aggregate([
      { $match: { createdAt: { $gte: since }, status: 'confirmed' } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$totalPaid' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({ orderRevenue, eventRevenue });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/bookings', async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    const days = period === '7d' ? 7 : period === '90d' ? 90 : 30;
    const since = new Date();
    since.setDate(since.getDate() - days);

    const sessionBookings = await ClassSession.aggregate([
      { $unwind: '$registrations' },
      { $match: { 'registrations.bookedAt': { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$registrations.bookedAt' } },
          confirmed: {
            $sum: { $cond: [{ $eq: ['$registrations.status', 'confirmed'] }, 1, 0] }
          },
          waitlist: {
            $sum: { $cond: [{ $eq: ['$registrations.status', 'waitlist'] }, 1, 0] }
          }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const sessionTypeBreakdown = await ClassSession.aggregate([
      { $unwind: '$registrations' },
      { $match: { 'registrations.status': 'confirmed' } },
      { $group: { _id: '$sessionType', count: { $sum: 1 } } }
    ]);

    const occupancyData = await ClassSession.aggregate([
      { $match: { isActive: true, date: { $gte: since } } },
      {
        $project: {
          title: 1,
          maxSeats: 1,
          confirmedSeats: {
            $sum: {
              $map: {
                input: { $filter: { input: '$registrations', cond: { $eq: ['$$this.status', 'confirmed'] } } },
                in: '$$this.seats'
              }
            }
          }
        }
      }
    ]);

    res.json({ sessionBookings, sessionTypeBreakdown, occupancyData });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/users', async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    const days = period === '7d' ? 7 : period === '90d' ? 90 : 30;
    const since = new Date();
    since.setDate(since.getDate() - days);

    const userGrowth = await User.aggregate([
      { $match: { createdAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          newUsers: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const totalUsers = await User.countDocuments();
    const newUsersInPeriod = await User.countDocuments({ createdAt: { $gte: since } });

    const usersWithOrders = await Order.distinct('user', { user: { $ne: null } });
    const conversionRate = totalUsers > 0 ? ((usersWithOrders.length / totalUsers) * 100).toFixed(1) : 0;

    res.json({ userGrowth, totalUsers, newUsersInPeriod, conversionRate });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/products', async (req, res) => {
  try {
    const topProducts = await Order.aggregate([
      { $unwind: '$items' },
      { $match: { status: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: '$items.product',
          title: { $first: '$items.title' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          unitsSold: { $sum: '$items.quantity' }
        }
      },
      { $sort: { revenue: -1 } },
      { $limit: 10 }
    ]);

    const categoryRevenue = await Order.aggregate([
      { $unwind: '$items' },
      { $match: { status: { $ne: 'cancelled' } } },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'productInfo'
        }
      },
      { $unwind: { path: '$productInfo', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: '$productInfo.category',
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          units: { $sum: '$items.quantity' }
        }
      },
      { $sort: { revenue: -1 } }
    ]);

    const lowStock = await Product.find({ isActive: true, stock: { $lte: 5 } })
      .select('title stock category')
      .sort({ stock: 1 })
      .limit(10);

    res.json({ topProducts, categoryRevenue, lowStock });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/orders', async (req, res) => {
  try {
    const statusBreakdown = await Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const avgOrderValue = await Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, avg: { $avg: '$total' } } }
    ]);

    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('user', 'name email');

    res.json({
      statusBreakdown,
      avgOrderValue: avgOrderValue[0]?.avg?.toFixed(2) || 0,
      recentOrders
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
