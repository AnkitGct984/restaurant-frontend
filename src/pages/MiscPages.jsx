// ── NOTIFICATIONS PAGE ─────────────────────────────────────
import React, { useEffect, useState } from 'react';
import { MdDone, MdDoneAll, MdDelete, MdNotifications } from 'react-icons/md';
import AppLayout from '../components/layout/AppLayout';
import { notificationAPI, inventoryAPI, tableAPI, paymentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export function NotificationsPage() {
  const [notifs, setNotifs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unread, setUnread]   = useState(0);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await notificationAPI.getAll({ limit: 30 });
      setNotifs(data.data.notifications);
      setUnread(data.data.unreadCount);
    } catch {} finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const markRead = async (id) => {
    await notificationAPI.markRead(id);
    setNotifs(p => p.map(n => n._id === id ? { ...n, isRead: true } : n));
    setUnread(p => Math.max(0, p - 1));
  };

  const markAll = async () => {
    await notificationAPI.markAllRead();
    setNotifs(p => p.map(n => ({ ...n, isRead: true })));
    setUnread(0);
    toast.success('All marked as read');
  };

  const del = async (id) => {
    await notificationAPI.delete(id);
    setNotifs(p => p.filter(n => n._id !== id));
  };

  const iconMap = { order_placed:'🛒', order_confirmed:'✅', order_preparing:'👨‍🍳', order_ready:'🍽️', order_completed:'⭐', reservation_confirmed:'🪑', payment_success:'💳', low_inventory:'⚠️', general:'🔔' };

  return (
    <AppLayout title="Notifications">
      <div style={{ maxWidth: 700 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'var(--sp-5)' }}>
          <h3>Notifications {unread > 0 && <span className="badge badge-error" style={{ marginLeft:8 }}>{unread} new</span>}</h3>
          {unread > 0 && <button className="btn btn-ghost btn-sm" onClick={markAll}><MdDoneAll /> Mark all read</button>}
        </div>
        {loading ? (
          <div style={{ display:'flex', flexDirection:'column', gap:'var(--sp-3)' }}>
            {[...Array(5)].map((_,i) => <div key={i} className="skeleton" style={{ height:72, borderRadius:'var(--r-lg)' }} />)}
          </div>
        ) : notifs.length === 0 ? (
          <div style={{ textAlign:'center', padding:'var(--sp-16)' }}>
            <MdNotifications style={{ fontSize:'4rem', color:'var(--clr-border2)' }} />
            <h3 style={{ marginTop:'var(--sp-4)' }}>All caught up!</h3>
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:'var(--sp-2)' }}>
            {notifs.map(n => (
              <div key={n._id} className={`card${n.isRead ? '' : ' notif-unread'}`} style={{ display:'flex', alignItems:'center', gap:'var(--sp-4)', padding:'var(--sp-4)' }}>
                <span style={{ fontSize:'1.6rem', flexShrink:0 }}>{iconMap[n.type] || '🔔'}</span>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight: n.isRead ? 500 : 700, color:'var(--clr-text)', fontSize:'.92rem' }}>{n.title}</div>
                  <div style={{ fontSize:'.83rem', color:'var(--clr-text3)', marginTop:2 }}>{n.message}</div>
                  <div style={{ fontSize:'.75rem', color:'var(--clr-text3)', marginTop:4 }}>{new Date(n.createdAt).toLocaleString('en-IN')}</div>
                </div>
                <div style={{ display:'flex', gap:'var(--sp-2)', flexShrink:0 }}>
                  {!n.isRead && <button className="btn-icon btn-ghost" onClick={() => markRead(n._id)}><MdDone /></button>}
                  <button className="btn-icon btn-danger" onClick={() => del(n._id)}><MdDelete /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}

// ── INVENTORY PAGE ──────────────────────────────────────────
export function InventoryPage() {
  const [items, setItems]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [showRestock, setShowRestock] = useState(null);
  const [restockData, setRestockData] = useState({ quantity:'', pricePerUnit:'', supplier:'' });

  const load = async () => {
    setLoading(true);
    try {
      const params = { limit: 50 };
      if (search) params.search = search;
      if (filter === 'low') params.isLowStock = true;
      const { data } = await inventoryAPI.getAll(params);
      setItems(data.data.items);
    } catch { toast.error('Failed to load inventory'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [search, filter]);

  const handleRestock = async (id) => {
    try {
      await inventoryAPI.restock(id, { quantity: parseFloat(restockData.quantity), pricePerUnit: parseFloat(restockData.pricePerUnit), supplier: restockData.supplier });
      toast.success('Stock updated!');
      setShowRestock(null);
      setRestockData({ quantity:'', pricePerUnit:'', supplier:'' });
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <AppLayout title="Inventory">
      <div style={{ display:'flex', flexDirection:'column', gap:'var(--sp-5)' }}>
        <div style={{ display:'flex', gap:'var(--sp-4)', flexWrap:'wrap', alignItems:'center' }}>
          <input className="form-input" style={{ flex:1, maxWidth:300 }} placeholder="Search ingredients..." value={search} onChange={e => setSearch(e.target.value)} />
          <div style={{ display:'flex', gap:'var(--sp-2)' }}>
            {['all','low'].map(f => <button key={f} className={`filter-chip${filter===f?' active':''}`} onClick={() => setFilter(f)}>{f === 'all' ? 'All Items' : '⚠️ Low Stock'}</button>)}
          </div>
        </div>

        {loading ? <div className="skeleton" style={{ height:400, borderRadius:'var(--r-lg)' }} /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Item</th><th>Category</th><th>Stock</th><th>Min Stock</th><th>Unit Price</th><th>Total Value</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {items.map(item => (
                  <React.Fragment key={item._id}>
                    <tr>
                      <td style={{ fontWeight:600 }}>{item.name}</td>
                      <td style={{ textTransform:'capitalize' }}>{item.category}</td>
                      <td style={{ color: item.isLowStock ? 'var(--clr-error)' : 'var(--clr-success)', fontWeight:700 }}>{item.currentStock} {item.unit}</td>
                      <td>{item.minimumStock} {item.unit}</td>
                      <td>₹{item.unitPrice}</td>
                      <td>₹{item.totalValue?.toFixed(0)}</td>
                      <td><span className={`badge badge-${item.isLowStock ? 'error':'success'}`}>{item.isLowStock ? 'Low Stock':'OK'}</span></td>
                      <td>
                        <button className="btn btn-secondary btn-sm" onClick={() => setShowRestock(showRestock === item._id ? null : item._id)}>
                          Restock
                        </button>
                      </td>
                    </tr>
                    {showRestock === item._id && (
                      <tr>
                        <td colSpan={8} style={{ background:'var(--clr-surface2)', padding:'var(--sp-4)' }}>
                          <div style={{ display:'flex', gap:'var(--sp-3)', alignItems:'flex-end', flexWrap:'wrap' }}>
                            <div className="form-group"><label className="form-label">Quantity ({item.unit})</label><input type="number" className="form-input" style={{ width:120 }} value={restockData.quantity} onChange={e => setRestockData(p=>({...p, quantity:e.target.value}))} placeholder="0" /></div>
                            <div className="form-group"><label className="form-label">Price / {item.unit}</label><input type="number" className="form-input" style={{ width:120 }} value={restockData.pricePerUnit} onChange={e => setRestockData(p=>({...p, pricePerUnit:e.target.value}))} placeholder="₹0" /></div>
                            <div className="form-group"><label className="form-label">Supplier</label><input className="form-input" style={{ width:180 }} value={restockData.supplier} onChange={e => setRestockData(p=>({...p, supplier:e.target.value}))} placeholder="Supplier name" /></div>
                            <button className="btn btn-primary" onClick={() => handleRestock(item._id)}>Confirm Restock</button>
                            <button className="btn btn-ghost" onClick={() => setShowRestock(null)}>Cancel</button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

// ── TABLES PAGE ─────────────────────────────────────────────
export function TablesPage() {
  const { user } = useAuth();
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await tableAPI.getAll();
      setTables(data.data.tables);
    } catch {} finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleStatusChange = async (id, status) => {
    try {
      await tableAPI.updateStatus(id, { status });
      toast.success('Table status updated');
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const statusColor = { available:'success', occupied:'error', reserved:'warning', maintenance:'muted' };
  const locationGroups = ['indoor','outdoor','rooftop','private','bar'];

  return (
    <AppLayout title="Tables">
      <div style={{ display:'flex', flexDirection:'column', gap:'var(--sp-6)' }}>
        <div style={{ display:'flex', gap:'var(--sp-4)', flexWrap:'wrap' }}>
          {Object.entries({ available:0, occupied:0, reserved:0 }).map(([s]) => (
            <div key={s} className="stat-card" style={{ flex:1, minWidth:140 }}>
              <div className="stat-number">{tables.filter(t=>t.status===s).length}</div>
              <div className="stat-label">{s}</div>
            </div>
          ))}
        </div>

        {loading ? <div className="skeleton" style={{ height:400 }} /> : (
          locationGroups.map(loc => {
            const grp = tables.filter(t=>t.location===loc);
            if (!grp.length) return null;
            return (
              <div key={loc}>
                <h4 style={{ textTransform:'capitalize', marginBottom:'var(--sp-4)' }}>📍 {loc}</h4>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(200px,1fr))', gap:'var(--sp-4)' }}>
                  {grp.map(t => (
                    <div key={t._id} className={`card table-card-status-${t.status}`} style={{ borderTop:`3px solid var(--clr-${t.status==='available'?'success':t.status==='occupied'?'error':'warning'})` }}>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                        <div>
                          <div style={{ fontFamily:'var(--font-display)', fontSize:'1.4rem', fontWeight:700 }}>T{t.tableNumber}</div>
                          <div className="text-sm text-muted">👥 {t.capacity} seats</div>
                        </div>
                        <span className={`badge badge-${statusColor[t.status]}`}>{t.status}</span>
                      </div>
                      {['admin','waiter'].includes(user?.role) && (
                        <select className="form-input form-select" style={{ marginTop:'var(--sp-3)', fontSize:'.8rem' }}
                          value={t.status} onChange={e => handleStatusChange(t._id, e.target.value)}>
                          <option value="available">Available</option>
                          <option value="occupied">Occupied</option>
                          <option value="reserved">Reserved</option>
                          <option value="maintenance">Maintenance</option>
                        </select>
                      )}
                      {t.currentOrder && <div className="text-xs text-gold" style={{ marginTop:4 }}>🛒 Active order</div>}
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </AppLayout>
  );
}

// ── PAYMENTS PAGE ───────────────────────────────────────────
export function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState('all');

  const load = async () => {
    setLoading(true);
    try {
      const params = { limit: 30 };
      if (filter !== 'all') params.status = filter;
      const { data } = await paymentAPI.getAll(params);
      setPayments(data.data.payments);
    } catch {} finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [filter]);

  const methodIcon = { cash:'💵', stripe:'💳', razorpay:'📱', upi:'📲', card:'💳' };
  const statusColor = { completed:'success', pending:'warning', failed:'error', refunded:'info' };

  return (
    <AppLayout title="Payments">
      <div style={{ display:'flex', flexDirection:'column', gap:'var(--sp-5)' }}>
        <div style={{ display:'flex', gap:'var(--sp-2)', flexWrap:'wrap' }}>
          {['all','completed','pending','failed','refunded'].map(s => (
            <button key={s} className={`filter-chip${filter===s?' active':''}`} onClick={() => setFilter(s)}>{s}</button>
          ))}
        </div>

        {loading ? <div className="skeleton" style={{ height:400, borderRadius:'var(--r-lg)' }} /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Transaction ID</th><th>Order</th><th>Customer</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {payments.map(p => (
                  <tr key={p._id}>
                    <td className="font-mono text-xs" style={{ color:'var(--clr-gold)' }}>{p.transactionId}</td>
                    <td className="font-mono text-xs">{p.order?.orderId || '—'}</td>
                    <td>{p.customer?.name || '—'}</td>
                    <td style={{ fontWeight:700 }}>₹{p.amount.toLocaleString('en-IN')}</td>
                    <td>{methodIcon[p.method] || '💳'} {p.method}</td>
                    <td><span className={`badge badge-${statusColor[p.status]||'muted'}`}>{p.status}</span></td>
                    <td className="text-xs text-muted">{new Date(p.createdAt).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
