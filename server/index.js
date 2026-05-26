const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const dns = require('dns');

dns.setServers(['8.8.8.8', '1.1.1.1']);
dotenv.config();
const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true }));

connectDB();

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const bookingRoutes = require('./routes/bookings');
const sessionRoutes = require('./routes/sessions');
const eventRoutes = require('./routes/events');
const adminRoutes = require('./routes/admin');
const analyticsRoutes = require('./routes/analytics');
const adminAuth = require('./middleware/adminAuth');

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/analytics', adminAuth, analyticsRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));

const port = process.env.PORT || 4000;

app.listen(port, async () => {
  console.log(`Server running on http://localhost:${port}`);
  await initializeDefaultAdmin();
});

async function initializeDefaultAdmin() {
  try {
    const Admin = require('./models/Admin');
    const bcrypt = require('bcryptjs');
    const existing = await Admin.findOne({ email: process.env.ADMIN_EMAIL });
    if (!existing) {
      const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
      await Admin.create({ email: process.env.ADMIN_EMAIL, passwordHash, role: 'admin' });
      console.log('Default admin created:', process.env.ADMIN_EMAIL);
    }
  } catch (error) {
    console.error('Admin init error:', error.message);
  }
}
