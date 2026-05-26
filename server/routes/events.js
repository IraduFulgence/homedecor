const express = require('express');
const Event = require('../models/Event');
const EventRegistration = require('../models/EventRegistration');
const adminAuth = require('../middleware/adminAuth');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { category, status } = req.query;
    const filter = { isActive: true };
    if (category) filter.category = category;
    if (status) filter.status = status;
    else filter.date = { $gte: new Date() };

    const events = await Event.find(filter).sort({ date: 1 });

    const withCounts = await Promise.all(
      events.map(async (ev) => {
        const confirmed = await EventRegistration.aggregate([
          { $match: { event: ev._id, status: 'confirmed' } },
          { $group: { _id: null, total: { $sum: '$seats' } } }
        ]);
        const waitlist = await EventRegistration.countDocuments({ event: ev._id, status: 'waitlist' });
        const seatsUsed = confirmed[0]?.total || 0;
        return { ...ev.toObject(), seatsUsed, seatsAvailable: Math.max(0, ev.maxAttendees - seatsUsed), waitlistCount: waitlist };
      })
    );

    res.json(withCounts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const confirmed = await EventRegistration.aggregate([
      { $match: { event: event._id, status: 'confirmed' } },
      { $group: { _id: null, total: { $sum: '$seats' } } }
    ]);
    const waitlist = await EventRegistration.countDocuments({ event: event._id, status: 'waitlist' });
    const seatsUsed = confirmed[0]?.total || 0;

    res.json({
      ...event.toObject(),
      seatsUsed,
      seatsAvailable: Math.max(0, event.maxAttendees - seatsUsed),
      waitlistCount: waitlist
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:id/register', async (req, res) => {
  try {
    const { name, email, phone, seats = 1 } = req.body;
    if (!name || !email) return res.status(400).json({ message: 'Name and email are required' });

    const event = await Event.findById(req.params.id);
    if (!event || !event.isActive) return res.status(404).json({ message: 'Event not found' });

    const existing = await EventRegistration.findOne({ event: event._id, email: email.toLowerCase(), status: { $ne: 'cancelled' } });
    if (existing) return res.status(409).json({ message: 'You are already registered for this event' });

    const confirmed = await EventRegistration.aggregate([
      { $match: { event: event._id, status: 'confirmed' } },
      { $group: { _id: null, total: { $sum: '$seats' } } }
    ]);
    const seatsUsed = confirmed[0]?.total || 0;
    const available = event.maxAttendees - seatsUsed;
    const status = available >= seats ? 'confirmed' : 'waitlist';

    const regData = { event: event._id, name, email: email.toLowerCase(), phone, seats, status, totalPaid: status === 'confirmed' ? event.price * seats : 0 };

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const jwt = require('jsonwebtoken');
      try {
        const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
        regData.user = decoded.id;
      } catch (_) {}
    }

    const registration = await EventRegistration.create(regData);

    res.status(201).json({
      message: status === 'confirmed' ? 'Registration confirmed!' : 'Added to waitlist',
      status,
      eventName: event.name,
      date: event.date,
      totalPaid: registration.totalPaid
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', adminAuth, async (req, res) => {
  try {
    const event = await Event.create(req.body);
    res.status(201).json(event);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/:id', adminAuth, async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json(event);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/:id', adminAuth, async (req, res) => {
  try {
    await Event.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Event deactivated' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
