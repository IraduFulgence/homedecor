import { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, LineElement, PointElement,
  ArcElement, Tooltip, Legend, Filler
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import AdminLayout from '../../components/AdminLayout';
import { api, authHeaders } from '../../lib/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Tooltip, Legend, Filler);

const PERIOD_OPTIONS = [{ value: '7d', label: '7 days' }, { value: '30d', label: '30 days' }, { value: '90d', label: '90 days' }];

function StatCard({ label, value, sub, color }) {
  return (
    <div className={`stat-card stat-${color}`}>
      <p className="stat-label">{label}</p>
      <p className="stat-value">{value}</p>
      {sub && <p className="stat-sub">{sub}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  const [summary, setSummary] = useState(null);
  const [revenue, setRevenue] = useState(null);
  const [bookings, setBookings] = useState(null);
  const [users, setUsers] = useState(null);
  const [products, setProducts] = useState(null);
  const [orders, setOrders] = useState(null);
  const [period, setPeriod] = useState('30d');
  const [loading, setLoading] = useState(true);

  const getHeaders = () => {
    const token = localStorage.getItem('homedecor_token');
    return authHeaders(token);
  };

  useEffect(() => {
    const token = localStorage.getItem('homedecor_token');
    if (!token) return;
    const h = authHeaders(token);
    Promise.all([
      api.get('/api/analytics/summary', h),
      api.get('/api/analytics/products', h),
      api.get('/api/analytics/orders', h)
    ]).then(([s, p, o]) => {
      setSummary(s.data);
      setProducts(p.data);
      setOrders(o.data);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('homedecor_token');
    if (!token) return;
    const h = authHeaders(token);
    Promise.all([
      api.get(`/api/analytics/revenue?period=${period}`, h),
      api.get(`/api/analytics/bookings?period=${period}`, h),
      api.get(`/api/analytics/users?period=${period}`, h)
    ]).then(([r, b, u]) => {
      setRevenue(r.data);
      setBookings(b.data);
      setUsers(u.data);
    });
  }, [period]);

  const makeRevenueChart = () => {
    if (!revenue) return null;
    const allDates = [...new Set([
      ...revenue.orderRevenue.map((d) => d._id),
      ...revenue.eventRevenue.map((d) => d._id)
    ])].sort();
    const orderMap = Object.fromEntries(revenue.orderRevenue.map((d) => [d._id, d.revenue]));
    const eventMap = Object.fromEntries(revenue.eventRevenue.map((d) => [d._id, d.revenue]));
    return {
      labels: allDates.map((d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
      datasets: [
        { label: 'Shop Revenue', data: allDates.map((d) => orderMap[d] || 0), backgroundColor: 'rgba(79,70,229,0.8)', borderColor: '#4f46e5', borderWidth: 2 },
        { label: 'Event Revenue', data: allDates.map((d) => eventMap[d] || 0), backgroundColor: 'rgba(16,185,129,0.8)', borderColor: '#10b981', borderWidth: 2 }
      ]
    };
  };

  const makeUserGrowthChart = () => {
    if (!users?.userGrowth) return null;
    return {
      labels: users.userGrowth.map((d) => new Date(d._id).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
      datasets: [{
        label: 'New Users',
        data: users.userGrowth.map((d) => d.newUsers),
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139,92,246,0.1)',
        fill: true,
        tension: 0.4
      }]
    };
  };

  const makeBookingsChart = () => {
    if (!bookings?.sessionBookings) return null;
    return {
      labels: bookings.sessionBookings.map((d) => new Date(d._id).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
      datasets: [
        { label: 'Confirmed', data: bookings.sessionBookings.map((d) => d.confirmed), backgroundColor: 'rgba(16,185,129,0.8)' },
        { label: 'Waitlist', data: bookings.sessionBookings.map((d) => d.waitlist), backgroundColor: 'rgba(245,158,11,0.8)' }
      ]
    };
  };

  const makeSessionTypeChart = () => {
    if (!bookings?.sessionTypeBreakdown?.length) return null;
    const colors = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
    return {
      labels: bookings.sessionTypeBreakdown.map((d) => d._id),
      datasets: [{ data: bookings.sessionTypeBreakdown.map((d) => d.count), backgroundColor: colors }]
    };
  };

  const makeOrderStatusChart = () => {
    if (!orders?.statusBreakdown?.length) return null;
    const colors = { pending: '#f59e0b', confirmed: '#3b82f6', processing: '#8b5cf6', shipped: '#14b8a6', delivered: '#10b981', cancelled: '#ef4444' };
    return {
      labels: orders.statusBreakdown.map((d) => d._id),
      datasets: [{ data: orders.statusBreakdown.map((d) => d.count), backgroundColor: orders.statusBreakdown.map((d) => colors[d._id] || '#6b7280') }]
    };
  };

  const makeCategoryChart = () => {
    if (!products?.categoryRevenue?.length) return null;
    return {
      labels: products.categoryRevenue.filter((d) => d._id).map((d) => d._id),
      datasets: [{
        label: 'Revenue by Category',
        data: products.categoryRevenue.filter((d) => d._id).map((d) => d.revenue),
        backgroundColor: ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6']
      }]
    };
  };

  const chartOptions = { responsive: true, plugins: { legend: { position: 'top' } } };
  const lineOptions = { ...chartOptions, scales: { y: { beginAtZero: true } } };

  return (
    <AdminLayout title="Dashboard">
      <div className="period-selector">
        {PERIOD_OPTIONS.map((opt) => (
          <button key={opt.value} onClick={() => setPeriod(opt.value)} className={`period-btn ${period === opt.value ? 'active' : ''}`}>
            {opt.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading-grid">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton-card" />)}</div>
      ) : summary && (
        <>
          <div className="stats-grid">
            <StatCard label="Total Revenue" value={`$${summary.totalRevenue?.toFixed(2) || '0.00'}`} sub="All time" color="indigo" />
            <StatCard label="Total Orders" value={summary.totalOrders} sub={`${summary.pendingOrders} pending`} color="blue" />
            <StatCard label="Customers" value={summary.totalUsers} sub="Registered accounts" color="purple" />
            <StatCard label="Products" value={summary.totalProducts} sub="Active listings" color="green" />
            <StatCard label="Class Sessions" value={summary.totalSessions} sub={`${summary.confirmedSessionBookings} bookings`} color="amber" />
            <StatCard label="Events" value={summary.totalEvents} sub="Upcoming" color="pink" />
          </div>

          <div className="charts-row">
            {makeRevenueChart() && (
              <div className="chart-card wide">
                <h2>Revenue Breakdown</h2>
                <Bar data={makeRevenueChart()} options={chartOptions} />
              </div>
            )}
            {makeUserGrowthChart() && (
              <div className="chart-card">
                <h2>User Growth</h2>
                <Line data={makeUserGrowthChart()} options={lineOptions} />
              </div>
            )}
          </div>

          <div className="charts-row">
            {makeBookingsChart() && (
              <div className="chart-card">
                <h2>Session Bookings</h2>
                <Bar data={makeBookingsChart()} options={chartOptions} />
              </div>
            )}
            {makeSessionTypeChart() && (
              <div className="chart-card">
                <h2>Session Type Breakdown</h2>
                <Doughnut data={makeSessionTypeChart()} options={chartOptions} />
              </div>
            )}
            {makeOrderStatusChart() && (
              <div className="chart-card">
                <h2>Order Status</h2>
                <Doughnut data={makeOrderStatusChart()} options={chartOptions} />
              </div>
            )}
          </div>

          <div className="charts-row">
            {makeCategoryChart() && (
              <div className="chart-card wide">
                <h2>Revenue by Product Category</h2>
                <Bar data={makeCategoryChart()} options={chartOptions} />
              </div>
            )}
            {users && (
              <div className="chart-card">
                <h2>User Metrics</h2>
                <div className="metric-list">
                  <div className="metric-row"><span>Total Users</span><strong>{users.totalUsers}</strong></div>
                  <div className="metric-row"><span>New This Period</span><strong>+{users.newUsersInPeriod}</strong></div>
                  <div className="metric-row"><span>Conversion Rate</span><strong>{users.conversionRate}%</strong></div>
                  <div className="metric-row"><span>Avg Order Value</span><strong>${orders?.avgOrderValue || 0}</strong></div>
                </div>
              </div>
            )}
          </div>

          {products?.topProducts?.length > 0 && (
            <div className="chart-card">
              <h2>Top Selling Products</h2>
              <table className="admin-table">
                <thead><tr><th>Product</th><th>Units Sold</th><th>Revenue</th></tr></thead>
                <tbody>
                  {products.topProducts.map((p) => (
                    <tr key={p._id}>
                      <td>{p.title}</td>
                      <td>{p.unitsSold}</td>
                      <td>${p.revenue?.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {products?.lowStock?.length > 0 && (
            <div className="chart-card">
              <h2>Low Stock Alert</h2>
              <table className="admin-table">
                <thead><tr><th>Product</th><th>Category</th><th>Stock</th></tr></thead>
                <tbody>
                  {products.lowStock.map((p) => (
                    <tr key={p._id} className={p.stock === 0 ? 'row-danger' : 'row-warning'}>
                      <td>{p.title}</td>
                      <td>{p.category}</td>
                      <td>{p.stock === 0 ? 'Out of stock' : p.stock}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {orders?.recentOrders?.length > 0 && (
            <div className="chart-card">
              <h2>Recent Orders</h2>
              <table className="admin-table">
                <thead><tr><th>Order ID</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
                <tbody>
                  {orders.recentOrders.map((o) => (
                    <tr key={o._id}>
                      <td>#{o._id.slice(-8).toUpperCase()}</td>
                      <td>{o.user?.name || o.guestEmail || 'Guest'}</td>
                      <td>${o.total?.toFixed(2)}</td>
                      <td><span className={`status-badge status-${o.status}`}>{o.status}</span></td>
                      <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </AdminLayout>
  );
}
