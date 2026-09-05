import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdDelete, MdAdd, MdRemove, MdShoppingCart, MdArrowBack } from 'react-icons/md';
import AppLayout from '../components/layout/AppLayout';
import { useCart } from '../context/CartContext';
import { orderAPI } from '../services/api';
import toast from 'react-hot-toast';
import './CartPage.css';

export default function CartPage() {
  const { items, removeItem, updateQty, clearCart, subtotal, gst, service, grandTotal, tableId } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState('');
  const [orderType, setOrderType] = useState('dine_in');

  const handlePlaceOrder = async () => {
    if (items.length === 0) { toast.error('Cart is empty'); return; }
    setLoading(true);
    try {
      const payload = {
        items: items.map(i => ({ menuItemId: i.menuItem._id, quantity: i.quantity, customization: i.customization })),
        orderType,
        specialInstructions: note,
        tableId: tableId || undefined,
      };
      const { data } = await orderAPI.place(payload);
      clearCart();
      toast.success('Order placed successfully! 🎉');
      navigate(`/orders/${data.data.order._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally { setLoading(false); }
  };

  if (items.length === 0) {
    return (
      <AppLayout title="Cart">
        <div className="cart-empty">
          <MdShoppingCart style={{ fontSize: '5rem', color: 'var(--clr-border2)', marginBottom: 'var(--sp-4)' }} />
          <h2>Your cart is empty</h2>
          <p>Add some delicious dishes from our menu!</p>
          <button className="btn btn-primary btn-lg" style={{ marginTop: 'var(--sp-6)' }} onClick={() => navigate('/menu')}>
            <MdArrowBack /> Browse Menu
          </button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Your Cart">
      <div className="cart-page">
        <div className="cart-left">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--sp-5)' }}>
            <h3>{items.length} item{items.length > 1 ? 's' : ''} in cart</h3>
            <button className="btn btn-danger btn-sm" onClick={clearCart}>Clear All</button>
          </div>

          {items.map((item, idx) => (
            <div key={`${item.menuItem._id}-${item.customization}-${idx}`} className="cart-item animate-fade">
              <div className="cart-item-img">
                {item.menuItem.image?.url
                  ? <img src={item.menuItem.image.url} alt={item.menuItem.name} />
                  : <span>🍽️</span>
                }
              </div>
              <div className="cart-item-info">
                <h4>{item.menuItem.name}</h4>
                {item.customization && <p className="text-xs text-muted">Note: {item.customization}</p>}
                <span className="text-sm text-muted" style={{ textTransform: 'capitalize' }}>{item.menuItem.category?.replace('_',' ')}</span>
              </div>
              <div className="cart-item-controls">
                <div className="qty-ctrl">
                  <button className="qty-btn" onClick={() => updateQty(item.menuItem._id, item.customization, -1)}><MdRemove /></button>
                  <span className="qty-num">{item.quantity}</span>
                  <button className="qty-btn" onClick={() => updateQty(item.menuItem._id, item.customization, 1)}><MdAdd /></button>
                </div>
                <span className="cart-item-price">₹{(item.price * item.quantity).toFixed(0)}</span>
                <button className="btn-icon btn-danger" onClick={() => removeItem(item.menuItem._id, item.customization)}>
                  <MdDelete />
                </button>
              </div>
            </div>
          ))}

          {/* Special instructions */}
          <div className="form-group" style={{ marginTop: 'var(--sp-5)' }}>
            <label className="form-label">Special Instructions (optional)</label>
            <textarea className="form-input" rows={3} placeholder="Any dietary requirements or special requests..." value={note} onChange={e => setNote(e.target.value)} style={{ resize: 'vertical' }} />
          </div>
        </div>

        {/* Summary */}
        <div className="cart-summary">
          <div className="card">
            <h3 style={{ marginBottom: 'var(--sp-5)' }}>Order Summary</h3>

            <div className="form-group" style={{ marginBottom: 'var(--sp-5)' }}>
              <label className="form-label">Order Type</label>
              <select className="form-input form-select" value={orderType} onChange={e => setOrderType(e.target.value)}>
                <option value="dine_in">🪑 Dine In</option>
                <option value="takeaway">🥡 Takeaway</option>
                <option value="delivery">🛵 Delivery</option>
              </select>
            </div>

            <div className="summary-rows">
              <div className="summary-row"><span>Subtotal</span><span>₹{subtotal.toFixed(0)}</span></div>
              <div className="summary-row"><span>GST (18%)</span><span>₹{gst.toFixed(0)}</span></div>
              <div className="summary-row"><span>Service Charge (5%)</span><span>₹{service.toFixed(0)}</span></div>
              <div className="divider" />
              <div className="summary-row summary-total"><span>Grand Total</span><span>₹{grandTotal.toFixed(0)}</span></div>
            </div>

            <button className="btn btn-primary w-full btn-lg" style={{ marginTop: 'var(--sp-6)' }} onClick={handlePlaceOrder} disabled={loading}>
              {loading ? <><span className="spinner" /> Placing Order...</> : `Place Order · ₹${grandTotal.toFixed(0)}`}
            </button>
            <button className="btn btn-ghost w-full" style={{ marginTop: 'var(--sp-3)' }} onClick={() => navigate('/menu')}>
              <MdArrowBack /> Add More Items
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
