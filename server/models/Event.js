const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  date: { type: Date, required: true },
  endDate: Date,
  location: { type: String, required: true },
  price: { type: Number, required: true },
  maxAttendees: { type: Number, default: 50 },
  imageUrl: { type: String, default: '/images/event-default.jpg' },
  category: {
    type: String,
    enum: ['workshop', 'exhibition', 'masterclass', 'networking', 'other'],
    default: 'workshop'
  },
  status: { type: String, enum: ['upcoming', 'ongoing', 'completed', 'cancelled'], default: 'upcoming' },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Event', eventSchema);
