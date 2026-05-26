const express = require('express');
const ClassSession = require('../models/ClassSession');
const authMiddleware = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { type, from } = req.query;
    const filter = { isActive: true };
    if (type) filter.sessionType = type;
    if (from) filter.date = { $gte: new Date(from) };
    else filter.date = { $gte: new Date() };

    const sessions = await ClassSession.find(filter).sort({ date: 1 });
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const session = await ClassSession.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    res.json(session);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:id/book', async (req, res) => {
  try {
    const { name, email, phone, seats = 1 } = req.body;
    if (!name || !email) return res.status(400).json({ message: 'Name and email are required' });

    const session = await ClassSession.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    if (!session.isActive) return res.status(400).json({ message: 'Session is not available' });

    const alreadyBooked = session.registrations.find(
      (r) => r.email.toLowerCase() === email.toLowerCase() && r.status !== 'cancelled'
    );
    if (alreadyBooked) return res.status(409).json({ message: 'You are already registered for this session' });

    const confirmedSeats = session.registrations
      .filter((r) => r.status === 'confirmed')
      .reduce((sum, r) => sum + r.seats, 0);

    const availableSeats = session.maxSeats - confirmedSeats;
    const status = availableSeats >= seats ? 'confirmed' : 'waitlist';

    const registration = { name, email: email.toLowerCase(), phone, seats, status };

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const jwt = require('jsonwebtoken');
      try {
        const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
        registration.user = decoded.id;
      } catch (_) {}
    }

    session.registrations.push(registration);
    await session.save();

    res.status(201).json({
      message: status === 'confirmed' ? 'Booking confirmed!' : 'Added to waitlist',
      status,
      sessionTitle: session.title,
      date: session.date
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id/book/:email', async (req, res) => {
  try {
    const session = await ClassSession.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    const regIndex = session.registrations.findIndex(
      (r) => r.email.toLowerCase() === req.params.email.toLowerCase() && r.status !== 'cancelled'
    );
    if (regIndex === -1) return res.status(404).json({ message: 'Registration not found' });

    const cancelledReg = session.registrations[regIndex];
    cancelledReg.status = 'cancelled';

    if (cancelledReg.status === 'confirmed') {
      const freedSeats = cancelledReg.seats;
      const waitlistRegs = session.registrations.filter((r) => r.status === 'waitlist');
      let seatsToFill = freedSeats;
      for (const w of waitlistRegs) {
        if (seatsToFill <= 0) break;
        if (w.seats <= seatsToFill) {
          w.status = 'confirmed';
          seatsToFill -= w.seats;
        }
      }
    }

    await session.save();
    res.json({ message: 'Booking cancelled' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', adminAuth, async (req, res) => {
  try {
    const session = await ClassSession.create(req.body);
    res.status(201).json(session);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/:id', adminAuth, async (req, res) => {
  try {
    const session = await ClassSession.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!session) return res.status(404).json({ message: 'Session not found' });
    res.json(session);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/:id', adminAuth, async (req, res) => {
  try {
    await ClassSession.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Session deactivated' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
