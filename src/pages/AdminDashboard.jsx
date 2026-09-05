import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { MdPeople, MdShoppingCart, MdAttachMoney, MdRestaurantMenu, MdTrendingUp, MdWarning } from 'react-icons/md';
import AppLayout from '../components/layout/AppLayout';
import { adminAPI, inventoryAPI } from '../services/api';
import toast from 'react-hot-toast';
import './AdminDashboard.css';

const COLORS = ['#C9963A','#A8294A','#3498DB','#2ECC71','#F39C12','#9B59B6'];

export default function AdminDashboard() {
  const [stats, setStats]     = useState(null);
  const [sales, setSales]     = useState([]);
  const [popular, setPopular] = useState([]);
  const [revenue, setRevenue] = useState({ byMethod:[], byCategory:[] });
  const [lowStock, setLowStock]= useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      adminAPI.getDashboard(),
      adminAPI.getSalesReport({ period: '7days' }),
      adminAPI.getPopularDishes(),
      adminAPI.getRevenueBreakdown(),
      inventoryAPI.getLowStock()
    ]).then(([d, s, p, r, l]) => {
      setStats(d.data.data);
      setSales(s.data.data.salesData);
      setPopular(p.data.data.dishes);
      setRevenue(r.data.data);
      setLowStock(l.data.data.items);
    }).catch(() => toast.error('Failed to load dashboard'))
    .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <AppLayout title="Admin Dashboard">
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'var(--sp-4)' }}>
        {[...Array(8)].map((_,i) => <div key={i} className="skeleton" style={{ height:120, borderRadius:'var(--r-lg)' }} />)}
      </div>
    </AppLayout>
  );

  const statCards = stats ? [
    { label:'Total Customers', value: stats.users.customers, icon: MdPeople,         color:'#3498DB', change: null },
    { label:'Today\'s Orders', value: stats.orders.today,   icon: MdShoppingCart,    color:'#C9963A', change: null },
    { label:'Today\'s Revenue',value:`₹${stats.revenue.today.toLocaleString('en-IN')}`, icon: MdAttachMoney, color:'#2ECC71', change: stats.revenue.growth },
    { label:'Active Orders',   value: stats.orders.active,  icon: MdRestaurantMenu,  color:'#A8294A', change: null },
    { label:'Pending Orders',  value: stats.orders.pending, icon: MdShoppingCart,    color:'#F39C12', change: null },
    { label:'Menu Items',      value: stats.menu.available, icon: MdRestaurantMenu,  color:'#9B59B6', change: `${stats.menu.total} total` },
    { label:'Today Reservations', value: stats.reservations.todayTotal, icon: MdTrendingUp, color:'#1ABC9C', change: null },
    { label:'Low Stock Alerts',value: stats.inventory.lowStockCount, icon: MdWarning, color: stats.inventory.lowStockCount > 0 ? '#E74C3C':'#2ECC71', change: null },
  ] : [];

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="chart-tooltip">
        <p className="chart-tooltip-label">{label}</p>
        {payload.map((p,i) => <p key={i} style={{ color: p.color }}>₹{p.value?.toLocaleString('en-IN')}</p>)}
      </div>
    );
  };

  return (
    <AppLayout title="Admin Dashboard">
      <div className="admin-dash">
        <div className="admin-greeting">
          <span className="eyebrow">Overview</span>
          <h2>Restaurant Dashboard</h2>
        </div>

        {/* Stats grid */}
        <div className="admin-stats-grid">
          {statCards.map((s,i) => (
            <div key={i} className="stat-card animate-fade" style={{ animationDelay:`${i*0.05}s` }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                <div>
                  <div className="stat-number">{s.value}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
                <s.icon style={{ fontSize:'2rem', color: s.color, opacity:.7 }} />
              </div>
              {s.change && <div className="stat-change up">{s.change}</div>}
            </div>
          ))}
        </div>

        {/* Charts row */}
        <div className="admin-charts-row">
          {/* Revenue line chart */}
          <div className="card admin-chart-card">
            <h4 style={{ marginBottom:'var(--sp-5)' }}>Revenue – Last 7 Days</h4>
            {sales.length === 0 ? (
              <div className="chart-empty">No sales data yet</div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={sales}>
                  <XAxis dataKey="_id" tick={{ fill:'var(--clr-text3)', fontSize:11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill:'var(--clr-text3)', fontSize:11 }} axisLine={false} tickLine={false} tickFormatter={v=>`₹${(v/1000).toFixed(0)}k`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="totalRevenue" stroke="#C9963A" strokeWidth={2.5} dot={{ fill:'#C9963A', r:4 }} activeDot={{ r:6 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Revenue by method */}
          <div className="card admin-chart-card">
            <h4 style={{ marginBottom:'var(--sp-5)' }}>Revenue by Payment Method</h4>
            {revenue.byMethod.length === 0 ? (
              <div className="chart-empty">No payment data yet</div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={revenue.byMethod} dataKey="total" nameKey="_id" cx="50%" cy="50%" outerRadius={80} paddingAngle={3} label={({_id, percent}) => `${_id} ${(percent*100).toFixed(0)}%`}>
                    {revenue.byMethod.map((_,i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={v=>`₹${v.toLocaleString('en-IN')}`} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Popular dishes + Low stock */}
        <div className="admin-bottom-row">
          {/* Popular dishes */}
          <div className="card">
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'var(--sp-5)' }}>
              <h4>🔥 Popular Dishes</h4>
              <Link to="/menu" className="btn btn-ghost btn-sm">Manage →</Link>
            </div>
            {popular.slice(0,6).map((dish, i) => (
              <div key={dish._id} className="popular-row">
                <span className="popular-rank">#{i+1}</span>
                <div className="popular-info">
                  <span className="popular-name">{dish.name}</span>
                  <span className="text-xs text-muted">{dish.category.replace('_',' ')}</span>
                </div>
                <div className="popular-stats">
                  <span className="text-sm text-gold">{dish.totalOrdered} orders</span>
                  <span className="text-sm">₹{dish.price}</span>
                  <span className={`badge badge-${dish.isAvailable?'success':'error'}`}>{dish.isAvailable?'Available':'Unavail.'}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Low stock alerts */}
          <div className="card">
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'var(--sp-5)' }}>
              <h4><MdWarning style={{ color:'var(--clr-warning)' }} /> Low Stock Alerts</h4>
              <Link to="/inventory" className="btn btn-ghost btn-sm">Inventory →</Link>
            </div>
            {lowStock.length === 0 ? (
              <div className="text-center" style={{ padding:'var(--sp-8)', color:'var(--clr-success)' }}>
                ✅ All items well-stocked
              </div>
            ) : lowStock.slice(0,6).map(item => (
              <div key={item._id} className="low-stock-row">
                <div className="low-stock-info">
                  <span className="low-stock-name">{item.name}</span>
                  <span className="text-xs text-muted">{item.category}</span>
                </div>
                <div className="low-stock-right">
                  <span className="low-stock-qty" style={{ color: item.currentStock === 0 ? 'var(--clr-error)' : 'var(--clr-warning)' }}>
                    {item.currentStock} {item.unit}
                  </span>
                  <span className="text-xs text-muted">Min: {item.minimumStock}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick links */}
        <div className="admin-quick-links">
          {[
            { to:'/admin/users', label:'Manage Staff', icon:'👥' },
            { to:'/orders', label:'View Orders', icon:'📦' },
            { to:'/inventory', label:'Inventory', icon:'📦' },
            { to:'/payments', label:'Payments', icon:'💳' },
            { to:'/admin/sales', label:'Sales Report', icon:'📊' },
            { to:'/menu', label:'Menu Manager', icon:'🍽️' },
          ].map(l => (
            <Link key={l.to} to={l.to} className="admin-quick-link card-hover">
              <span style={{ fontSize:'1.6rem' }}>{l.icon}</span>
              <span className="text-sm" style={{ fontWeight:600, color:'var(--clr-text)' }}>{l.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
