import React, { useEffect, useState, useCallback } from 'react';
import { MdKitchen, MdDone, MdRefresh } from 'react-icons/md';
import AppLayout from '../components/layout/AppLayout';
import { kitchenAPI } from '../services/api';
import { useSocket } from '../context/SocketContext';
import toast from 'react-hot-toast';
import './KitchenPage.css';

const STATUS_MAP = { placed:'🟡 New', confirmed:'🔵 Confirmed', preparing:'🟠 Cooking' };
const ITEM_STATUS = ['pending','preparing','ready'];

export default function KitchenPage() {
  const [orders, setOrders] = useState([]);
  const [stats, setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const { socket } = useSocket();

  const load = useCallback(async () => {
    try {
      const [o, s] = await Promise.all([kitchenAPI.getOrders(), kitchenAPI.getStats()]);
      setOrders(o.data.data.orders);
      setStats(s.data.data.stats);
    } catch { toast.error('Failed to load kitchen orders'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  // Real-time
  useEffect(() => {
    if (!socket) return;
    const onNew     = () => { load(); toast('🍽️ New order arrived!', { icon: '🆕' }); };
    const onUpdate  = () => load();
    socket.on('order:new', onNew);
    socket.on('order:statusUpdate', onUpdate);
    return () => { socket.off('order:new', onNew); socket.off('order:statusUpdate', onUpdate); };
  }, [socket, load]);

  const handleItemStatus = async (orderId, itemId, status) => {
    try {
      await kitchenAPI.updateItemStatus(orderId, { itemId, status });
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
  };

  const handleMarkReady = async (orderId) => {
    try {
      await kitchenAPI.markReady(orderId);
      toast.success('Order marked as ready! 🍽️');
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const elapsedMin = (created) => Math.floor((Date.now() - new Date(created)) / 60000);

  return (
    <AppLayout title="Kitchen Dashboard">
      <div className="kitchen-page">
        {/* Stats */}
        {stats && (
          <div className="kitchen-stats">
            {[
              { label: 'New Orders',  value: stats.pending,       color: 'var(--clr-warning)' },
              { label: 'Cooking',     value: stats.preparing,     color: 'var(--clr-info)' },
              { label: 'Ready',       value: stats.ready,         color: 'var(--clr-success)' },
              { label: 'Done Today',  value: stats.completedToday,color: 'var(--clr-gold)' },
            ].map(s => (
              <div key={s.label} className="kitchen-stat">
                <div className="kitchen-stat-num" style={{ color: s.color }}>{s.value}</div>
                <div className="kitchen-stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        )}

        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <h3>Live Orders ({orders.length})</h3>
          <button className="btn btn-ghost btn-sm" onClick={load}><MdRefresh /> Refresh</button>
        </div>

        {loading ? (
          <div className="kitchen-grid">
            {[...Array(4)].map((_,i) => <div key={i} className="skeleton" style={{ height:280, borderRadius:'var(--r-lg)' }} />)}
          </div>
        ) : orders.length === 0 ? (
          <div className="kitchen-empty">
            <MdKitchen style={{ fontSize:'5rem', color:'var(--clr-border2)' }} />
            <h3>Kitchen is clear!</h3>
            <p>No active orders right now</p>
          </div>
        ) : (
          <div className="kitchen-grid">
            {orders.map(order => {
              const elapsed = elapsedMin(order.createdAt);
              const urgent  = elapsed > 20;
              return (
                <div key={order._id} className={`kitchen-card${urgent ? ' urgent' : ''}`}>
                  <div className="kcard-header">
                    <div>
                      <div className="kcard-id font-mono">#{order.orderId}</div>
                      {order.table && <div className="text-xs text-muted">Table #{order.table.tableNumber}</div>}
                    </div>
                    <div className="kcard-meta">
                      <span className={`kcard-elapsed${urgent ? ' urgent-text' : ''}`}>⏱ {elapsed}m</span>
                      <span className="badge badge-warning">{STATUS_MAP[order.status] || order.status}</span>
                    </div>
                  </div>

                  <div className="kcard-items">
                    {order.items.map(item => (
                      <div key={item._id} className="kitem">
                        <div className="kitem-info">
                          <span className="kitem-qty">×{item.quantity}</span>
                          <div>
                            <div className="kitem-name">{item.name}</div>
                            {item.customization && <div className="text-xs text-muted">📝 {item.customization}</div>}
                          </div>
                        </div>
                        <div className="kitem-actions">
                          {ITEM_STATUS.map(s => (
                            <button key={s}
                              className={`kstatus-btn${item.status===s?' active':''}`}
                              onClick={() => handleItemStatus(order._id, item._id, s)}>
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  {order.specialInstructions && (
                    <div className="kcard-note">📝 {order.specialInstructions}</div>
                  )}

                  <button className="btn btn-primary w-full" onClick={() => handleMarkReady(order._id)}>
                    <MdDone /> Mark All Ready
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
