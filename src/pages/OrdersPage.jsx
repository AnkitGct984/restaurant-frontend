import React, { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { MdArrowBack, MdReceipt, MdCancel, MdRefresh } from 'react-icons/md';
import AppLayout from '../components/layout/AppLayout';
import { orderAPI, paymentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './OrdersPage.css';

const STATUS_COLOR = {
  placed:'info', confirmed:'info', preparing:'warning',
  ready:'gold', served:'success', completed:'success', cancelled:'error'
};
const STATUS_STEPS = ['placed','confirmed','preparing','ready','served','completed'];

/* ── Orders List ─────────────────────────────── */
export function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const load = async () => {
    setLoading(true);
    try {
      const params = { limit: 20 };
      if (filter !== 'all') params.status = filter;
      const { data } = await orderAPI.getAll(params);
      setOrders(data.data.orders);
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [filter]);

  return (
    <AppLayout title="Orders">
      <div className="orders-page">
        <div className="orders-filters">
          {['all','placed','preparing','ready','completed','cancelled'].map(s => (
            <button key={s} className={`filter-chip${filter===s?' active':''}`} onClick={() => setFilter(s)}>
              {s === 'all' ? 'All Orders' : s}
            </button>
          ))}
          <button className="btn btn-ghost btn-sm" style={{ marginLeft: 'auto' }} onClick={load}>
            <MdRefresh /> Refresh
          </button>
        </div>

        {loading ? (
          <div className="orders-list">
            {[...Array(5)].map((_,i) => <div key={i} className="skeleton" style={{ height: 90, borderRadius: 'var(--r-lg)' }} />)}
          </div>
        ) : orders.length === 0 ? (
          <div className="orders-empty">
            <div style={{ fontSize: '4rem' }}>📦</div>
            <h3>No orders found</h3>
            <Link to="/menu" className="btn btn-primary" style={{ marginTop: 'var(--sp-4)' }}>Browse Menu</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map(order => (
              <Link to={`/orders/${order._id}`} key={order._id} className="order-row card-hover">
                <div className="order-row-left">
                  <span className="order-id font-mono">#{order.orderId}</span>
                  <div className="order-items-preview">
                    {order.items.slice(0,3).map(i=><span key={i._id}>{i.name}</span>).reduce((a,b)=>[a,', ',b])}
                    {order.items.length > 3 && <span> +{order.items.length-3} more</span>}
                  </div>
                  <span className="text-xs text-muted">{new Date(order.createdAt).toLocaleString('en-IN')}</span>
                </div>
                <div className="order-row-right">
                  <span className={`badge badge-${STATUS_COLOR[order.status]||'muted'}`}>{order.status}</span>
                  <span className="order-total">₹{order.grandTotal}</span>
                  <span className={`badge badge-${order.paymentStatus==='paid'?'success':'warning'}`}>{order.paymentStatus}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}

/* ── Order Detail ─────────────────────────────── */
export function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  const load = async () => {
    try {
      const [o, inv] = await Promise.all([orderAPI.getById(id), orderAPI.getInvoice(id)]);
      setOrder(o.data.data.order);
      setInvoice(inv.data.data.invoice);
    } catch { toast.error('Order not found'); navigate('/orders'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Cancel this order?')) return;
    try {
      await orderAPI.cancel(id, { reason: 'Customer request' });
      toast.success('Order cancelled');
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Cannot cancel'); }
  };

  const handleCashPay = async () => {
    if (['admin','waiter'].includes(user?.role)) {
      setPaying(true);
      try {
        await paymentAPI.markCash({ orderId: id });
        toast.success('Cash payment recorded');
        load();
      } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
      finally { setPaying(false); }
    }
  };

  const handleStatusUpdate = async (status) => {
    try {
      await orderAPI.updateStatus(id, { status });
      toast.success(`Status updated to ${status}`);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  if (loading) return <AppLayout title="Order"><div style={{ padding: 'var(--sp-8)' }}><span className="spinner" style={{ width: 40, height: 40 }} /></div></AppLayout>;
  if (!order) return null;

  const stepIdx = STATUS_STEPS.indexOf(order.status);

  return (
    <AppLayout title={`Order #${order.orderId}`}>
      <div className="order-detail">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/orders')} style={{ marginBottom: 'var(--sp-5)' }}>
          <MdArrowBack /> Back to Orders
        </button>

        <div className="order-detail-grid">
          {/* Left: items + timeline */}
          <div className="order-detail-left">
            {/* Status tracker */}
            {order.status !== 'cancelled' && (
              <div className="card" style={{ marginBottom: 'var(--sp-5)' }}>
                <h4 style={{ marginBottom: 'var(--sp-5)' }}>Order Progress</h4>
                <div className="status-track">
                  {STATUS_STEPS.map((s, i) => (
                    <div key={s} className={`track-step${i <= stepIdx ? ' done' : ''}${i === stepIdx ? ' current' : ''}`}>
                      <div className="track-dot" />
                      {i < STATUS_STEPS.length - 1 && <div className="track-line" />}
                      <span className="track-label">{s}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Items */}
            <div className="card">
              <h4 style={{ marginBottom: 'var(--sp-4)' }}>Ordered Items</h4>
              {order.items.map(item => (
                <div key={item._id} className="order-item-row">
                  <div className="oitem-img">
                    {item.menuItem?.image?.url ? <img src={item.menuItem.image.url} alt={item.name} /> : '🍽️'}
                  </div>
                  <div className="oitem-info">
                    <span className="oitem-name">{item.name}</span>
                    {item.customization && <span className="text-xs text-muted">Note: {item.customization}</span>}
                    <span className={`badge badge-${STATUS_COLOR[item.status]||'muted'} oitem-status`}>{item.status}</span>
                  </div>
                  <div className="oitem-right">
                    <span className="text-muted">×{item.quantity}</span>
                    <span className="oitem-price">₹{item.price * item.quantity}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Staff actions */}
            {['admin','waiter','chef'].includes(user?.role) && order.status !== 'completed' && order.status !== 'cancelled' && (
              <div className="card" style={{ marginTop: 'var(--sp-5)' }}>
                <h4 style={{ marginBottom: 'var(--sp-4)' }}>Update Status</h4>
                <div style={{ display: 'flex', gap: 'var(--sp-3)', flexWrap: 'wrap' }}>
                  {['confirmed','preparing','ready','served','completed'].map(s => (
                    <button key={s} className="btn btn-secondary btn-sm" onClick={() => handleStatusUpdate(s)}>{s}</button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: invoice + actions */}
          <div className="order-detail-right">
            <div className="card" style={{ marginBottom: 'var(--sp-4)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--sp-4)' }}>
                <h4>Invoice</h4>
                <MdReceipt style={{ color: 'var(--clr-gold)', fontSize: '1.4rem' }} />
              </div>
              <div className="summary-rows">
                <div className="summary-row"><span>Subtotal</span><span>₹{order.subtotal}</span></div>
                <div className="summary-row"><span>GST (18%)</span><span>₹{order.gst}</span></div>
                <div className="summary-row"><span>Service (5%)</span><span>₹{order.serviceCharge}</span></div>
                {order.discount > 0 && <div className="summary-row" style={{ color: 'var(--clr-success)' }}><span>Discount</span><span>-₹{order.discount}</span></div>}
                <div className="divider" />
                <div className="summary-row summary-total"><span>Total</span><span>₹{order.grandTotal}</span></div>
              </div>

              <div className="divider" />
              <div className="order-meta-rows">
                <div className="meta-row"><span>Order Type</span><span>{order.orderType.replace('_',' ')}</span></div>
                <div className="meta-row"><span>Payment</span>
                  <span className={`badge badge-${order.paymentStatus==='paid'?'success':'warning'}`}>{order.paymentStatus}</span>
                </div>
                {order.table && <div className="meta-row"><span>Table</span><span>#{order.table.tableNumber}</span></div>}
                <div className="meta-row"><span>Placed</span><span>{new Date(order.createdAt).toLocaleString('en-IN')}</span></div>
              </div>
            </div>

            {/* Payment action */}
            {order.paymentStatus === 'pending' && order.status !== 'cancelled' && (
              <div className="card" style={{ marginBottom: 'var(--sp-4)' }}>
                <h4 style={{ marginBottom: 'var(--sp-4)' }}>Payment</h4>
                {user?.role === 'customer' ? (
                  <Link to={`/payment/${order._id}`} className="btn btn-primary w-full">Pay ₹{order.grandTotal} →</Link>
                ) : (
                  <button className="btn btn-primary w-full" onClick={handleCashPay} disabled={paying}>
                    {paying ? <><span className="spinner" /> Processing...</> : '💵 Mark as Cash Paid'}
                  </button>
                )}
              </div>
            )}

            {/* Cancel */}
            {['placed','confirmed'].includes(order.status) && (
              <button className="btn btn-danger w-full" onClick={handleCancel}>
                <MdCancel /> Cancel Order
              </button>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
