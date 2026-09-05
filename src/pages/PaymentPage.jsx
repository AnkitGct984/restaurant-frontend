import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MdArrowBack, MdCheckCircle } from 'react-icons/md';
import AppLayout from '../components/layout/AppLayout';
import { orderAPI, paymentAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function PaymentPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [method, setMethod] = useState('razorpay');

  useEffect(() => {
    orderAPI.getById(orderId)
      .then(({ data }) => setOrder(data.data.order))
      .catch(() => { toast.error('Order not found'); navigate('/orders'); })
      .finally(() => setLoading(false));
  }, [orderId]);

  const loadScript = (src) => new Promise((resolve) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve(true);
    const script = document.createElement('script');
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

  const handleRazorpay = async () => {
    setProcessing(true);
    try {
      const scriptLoaded = await loadScript('https://checkout.razorpay.com/v1/checkout.js');
      if (!scriptLoaded) { toast.error('Razorpay SDK failed to load'); setProcessing(false); return; }

      const { data } = await paymentAPI.createRazorpayOrder({ orderId });
      const { rzpOrderId, amount, key } = data.data;

      const options = {
        key,
        amount: Math.round(amount * 100),
        currency: 'INR',
        name: 'Savoria Restaurant',
        description: `Order #${order.orderId}`,
        order_id: rzpOrderId,
        theme: { color: '#C9963A' },
        handler: async (response) => {
          try {
            await paymentAPI.verifyRazorpay({
              orderId,
              rzpOrderId: response.razorpay_order_id,
              rzpPaymentId: response.razorpay_payment_id,
              rzpSignature: response.razorpay_signature
            });
            toast.success('Payment successful! 🎉');
            navigate(`/orders/${orderId}`);
          } catch {
            toast.error('Payment verification failed');
          }
        },
        modal: { ondismiss: () => setProcessing(false) }
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment initiation failed');
      setProcessing(false);
    }
  };

  if (loading) return <AppLayout title="Payment"><div style={{ padding:'var(--sp-8)' }}><span className="spinner" style={{ width:40, height:40 }} /></div></AppLayout>;
  if (!order) return null;

  return (
    <AppLayout title="Checkout">
      <div style={{ maxWidth: 480, margin: '0 auto' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom:'var(--sp-5)' }}>
          <MdArrowBack /> Back
        </button>

        <div className="card" style={{ textAlign:'center', padding:'var(--sp-8)' }}>
          <div style={{ fontSize:'3rem', marginBottom:'var(--sp-4)' }}>💳</div>
          <h2>Complete Payment</h2>
          <p style={{ color:'var(--clr-text3)', marginTop:'var(--sp-2)' }}>Order #{order.orderId}</p>

          <div style={{ fontSize:'2.5rem', fontWeight:700, fontFamily:'var(--font-display)', color:'var(--clr-gold)', margin:'var(--sp-6) 0' }}>
            ₹{order.grandTotal}
          </div>

          <div className="divider" />

          <div style={{ display:'flex', flexDirection:'column', gap:'var(--sp-3)', margin:'var(--sp-5) 0' }}>
            {[
              { id:'razorpay', label:'Razorpay (UPI/Cards/Wallets)', icon:'📱' },
              { id:'card', label:'Credit / Debit Card', icon:'💳' },
            ].map(m => (
              <button key={m.id}
                className={`payment-method-btn${method===m.id?' selected':''}`}
                onClick={() => setMethod(m.id)}>
                <span style={{ fontSize:'1.3rem' }}>{m.icon}</span>
                <span>{m.label}</span>
                {method===m.id && <MdCheckCircle style={{ marginLeft:'auto', color:'var(--clr-gold)' }} />}
              </button>
            ))}
          </div>

          <button className="btn btn-primary btn-lg w-full" onClick={handleRazorpay} disabled={processing}>
            {processing ? <><span className="spinner" /> Processing...</> : `Pay ₹${order.grandTotal} Securely`}
          </button>
          <p className="text-xs text-muted" style={{ marginTop:'var(--sp-4)' }}>🔒 Secured by Razorpay. Your payment information is encrypted.</p>
        </div>
      </div>

      <style>{`
        .payment-method-btn {
          display: flex; align-items: center; gap: var(--sp-3);
          padding: var(--sp-4); border: 2px solid var(--clr-border);
          border-radius: var(--r-md); background: var(--clr-surface2);
          color: var(--clr-text); font-size: .9rem; font-weight: 500;
          cursor: pointer; transition: all var(--t-fast); text-align: left;
        }
        .payment-method-btn:hover    { border-color: var(--clr-gold-dim); }
        .payment-method-btn.selected { border-color: var(--clr-gold); background: var(--clr-gold-dim); }
      `}</style>
    </AppLayout>
  );
}
