const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: String,
  seats: { type: Number, default: 1 },
  status: { type: String, enum: ['confirmed', 'waitlist', 'cancelled'], default: 'confirmed' },
  bookedAt: { type: Date, default: Date.now }
});

const classSessionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  instructor: { type: String, required: true },
  sessionType: {
    type: String,
    enum: ['decor styling', 'event setup', 'private class', 'workshop'],
    required: true
  },
  date: { type: Date, required: true },
  durationMinutes: { type: Number, default: 90 },
  location: { type: String, required: true },
  price: { type: Number, required: true },
  maxSeats: { type: Number, required: true },
  imageUrl: { type: String, default: '/images/session-default.jpg' },
  registrations: [registrationSchema],
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

classSessionSchema.virtual('confirmedCount').get(function () {
  return this.registrations
    .filter((r) => r.status === 'confirmed')
    .reduce((sum, r) => sum + r.seats, 0);
});

classSessionSchema.virtual('waitlistCount').get(function () {
  return this.registrations.filter((r) => r.status === 'waitlist').length;
});

classSessionSchema.virtual('availableSeats').get(function () {
  return Math.max(0, this.maxSeats - this.confirmedCount);
});

classSessionSchema.set('toJSON', { virtuals: true });
classSessionSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('ClassSession', classSessionSchema);
