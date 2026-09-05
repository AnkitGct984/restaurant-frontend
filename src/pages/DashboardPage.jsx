import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MdRestaurantMenu, MdEventSeat, MdShoppingCart, MdStar, MdLocalOffer, MdTrendingUp } from 'react-icons/md';
import AppLayout from '../components/layout/AppLayout';
import { useAuth } from '../context/AuthContext';
import { menuAPI, orderAPI, userAPI } from '../services/api';
import './DashboardPage.css';

export default function DashboardPage() {
  const { user } = useAuth();
  const [featured, setFeatured] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loyalty, setLoyalty] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      menuAPI.getAll({ featured: true, limit: 4, isAvailable: true }),
      orderAPI.getAll({ limit: 3 }),
      userAPI.getLoyalty()
    ]).then(([m, o, l]) => {
      setFeatured(m.data.data.items);
      setRecentOrders(o.data.data.orders);
      setLoyalty(l.data.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const timeOfDay = () => {
    const h = new Date().getHours();
    if (h < 12) return { greet: 'Good morning', emoji: '☀️' };
    if (h < 18) return { greet: 'Good afternoon', emoji: '🌤️' };
    return { greet: 'Good evening', emoji: '🌙' };
  };
  const { greet, emoji } = timeOfDay();

  const statusColor = { placed: 'info', confirmed: 'info', preparing: 'warning', ready: 'gold', served: 'success', completed: 'success', cancelled: 'error' };

  return (
    <AppLayout title="Home">
      <div className="dashboard-page">
        {/* Hero greeting */}
        <div className="dash-hero animate-fade">
          <div className="dash-hero-content">
            <span className="eyebrow">{emoji} {greet}</span>
            <h1>Welcome back, <span className="text-gradient">{user?.name?.split(' ')[0]}</span></h1>
            <p>Ready to explore our menu or manage your reservations?</p>
            <div style={{ display: 'flex', gap: 'var(--sp-3)', marginTop: 'var(--sp-5)', flexWrap: 'wrap' }}>
              <Link to="/menu" className="btn btn-primary btn-lg"><MdRestaurantMenu /> Browse Menu</Link>
              <Link to="/reservations" className="btn btn-ghost btn-lg"><MdEventSeat /> Reserve a Table</Link>
            </div>
          </div>
          <div className="dash-hero-art">🍽️</div>
        </div>

        {/* Quick stats */}
        {loyalty && (
          <div className="grid-3 animate-fade" style={{ animationDelay: '.1s' }}>
            <div className="stat-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div className="stat-number">{loyalty.loyaltyPoints}</div>
                  <div className="stat-label">Loyalty Points</div>
                </div>
                <MdStar style={{ fontSize: '2rem', color: 'var(--clr-gold)', opacity: .6 }} />
              </div>
              <div className="stat-change up">🏅 {loyalty.tier} Member</div>
            </div>
            <div className="stat-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div className="stat-number">{loyalty.totalOrders}</div>
                  <div className="stat-label">Total Orders</div>
                </div>
                <MdShoppingCart style={{ fontSize: '2rem', color: 'var(--clr-gold)', opacity: .6 }} />
              </div>
              {loyalty.nextTier && <div className="stat-change up">→ {loyalty.nextTier.pointsNeeded} pts to {loyalty.nextTier.name}</div>}
            </div>
            <div className="stat-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div className="stat-number">₹{loyalty.totalSpent?.toLocaleString('en-IN') || 0}</div>
                  <div className="stat-label">Total Spent</div>
                </div>
                <MdTrendingUp style={{ fontSize: '2rem', color: 'var(--clr-gold)', opacity: .6 }} />
              </div>
            </div>
          </div>
        )}

        {/* Featured dishes */}
        <section className="dash-section animate-fade" style={{ animationDelay: '.2s' }}>
          <div className="dash-section-header">
            <div>
              <span className="eyebrow">Chef's Selection</span>
              <h3>Featured Dishes</h3>
            </div>
            <Link to="/menu" className="btn btn-ghost btn-sm">View all →</Link>
          </div>
          {loading ? (
            <div className="grid-4">
              {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 200 }} />)}
            </div>
          ) : (
            <div className="grid-4">
              {featured.map(item => (
                <Link to={`/menu?item=${item._id}`} key={item._id} className="featured-card card-hover">
                  <div className="featured-img">
                    {item.image?.url
                      ? <img src={item.image.url} alt={item.name} />
                      : <span className="featured-img-placeholder">🍽️</span>
                    }
                    {item.discountPrice && (
                      <span className="featured-discount"><MdLocalOffer /> Deal</span>
                    )}
                    {item.isVegetarian && <span className="veg-dot" />}
                  </div>
                  <div className="featured-body">
                    <h4 className="featured-name">{item.name}</h4>
                    <p className="featured-cat text-xs text-muted">{item.category.replace('_', ' ')}</p>
                    <div className="featured-footer">
                      <div>
                        {item.discountPrice ? (
                          <><span className="featured-price">₹{item.discountPrice}</span> <span className="featured-og">₹{item.price}</span></>
                        ) : (
                          <span className="featured-price">₹{item.price}</span>
                        )}
                      </div>
                      {item.ratings.count > 0 && (
                        <span className="featured-rating"><MdStar /> {item.ratings.average.toFixed(1)}</span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Recent orders */}
        {recentOrders.length > 0 && (
          <section className="dash-section animate-fade" style={{ animationDelay: '.3s' }}>
            <div className="dash-section-header">
              <div>
                <span className="eyebrow">Your Activity</span>
                <h3>Recent Orders</h3>
              </div>
              <Link to="/orders" className="btn btn-ghost btn-sm">View all →</Link>
            </div>
            <div className="recent-orders-list">
              {recentOrders.map(order => (
                <Link to={`/orders/${order._id}`} key={order._id} className="recent-order-row card-hover">
                  <div className="ro-left">
                    <div className="ro-id font-mono">#{order.orderId}</div>
                    <div className="ro-items text-sm text-muted">
                      {order.items.slice(0, 2).map(i => i.name).join(', ')}
                      {order.items.length > 2 && ` +${order.items.length - 2} more`}
                    </div>
                  </div>
                  <div className="ro-right">
                    <span className={`badge badge-${statusColor[order.status] || 'muted'}`}>{order.status}</span>
                    <span className="ro-amount">₹{order.grandTotal}</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Quick actions grid */}
        <section className="dash-section animate-fade" style={{ animationDelay: '.4s' }}>
          <span className="eyebrow">Quick Actions</span>
          <div className="quick-actions">
            {[
              { to: '/menu', icon: '🍽️', label: 'Browse Menu', desc: 'Explore 50+ dishes' },
              { to: '/reservations', icon: '🪑', label: 'Book a Table', desc: 'Reserve your spot' },
              { to: '/orders', icon: '📦', label: 'My Orders', desc: 'Track & history' },
              { to: '/profile', icon: '👤', label: 'My Profile', desc: 'Manage account' },
            ].map(a => (
              <Link to={a.to} key={a.to} className="quick-action-card card-hover">
                <div className="qa-icon">{a.icon}</div>
                <div className="qa-label">{a.label}</div>
                <div className="qa-desc text-xs text-muted">{a.desc}</div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
