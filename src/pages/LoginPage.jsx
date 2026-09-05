import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MdEmail, MdLock, MdVisibility, MdVisibilityOff } from 'react-icons/md';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './AuthPages.css';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(form);
      const role = data.data.user.role;
      toast.success(`Welcome back, ${data.data.user.name}! 👋`);
      navigate(role === 'admin' ? '/admin' : role === 'chef' ? '/kitchen' : role === 'waiter' ? '/tables' : '/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      if (err.response?.data?.data?.requiresVerification) {
        toast.error('Please verify your email first');
        navigate(`/verify-email?email=${form.email}`);
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="auth-bg-orb orb1" />
        <div className="auth-bg-orb orb2" />
        <div className="auth-bg-grid" />
      </div>

      <div className="auth-container animate-fadeUp">
        {/* Brand */}
        <div className="auth-brand">
          <div className="auth-logo">🍽️</div>
          <h1 className="auth-brand-name text-gradient">Savoria</h1>
          <p className="auth-brand-tagline">Restaurant Management Suite</p>
        </div>

        <div className="auth-card">
          <div className="auth-card-header">
            <h2>Welcome back</h2>
            <p>Sign in to continue your session</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label className="form-label">Email address</label>
              <div className="input-icon-wrap">
                <MdEmail className="input-icon" />
                <input
                  type="email" name="email" className="form-input"
                  placeholder="your@email.com" value={form.email}
                  onChange={handleChange} required autoFocus
                />
              </div>
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="form-label">Password</label>
                <Link to="/forgot-password" className="auth-link-sm">Forgot password?</Link>
              </div>
              <div className="input-icon-wrap">
                <MdLock className="input-icon" />
                <input
                  type={showPass ? 'text' : 'password'}
                  name="password" className="form-input"
                  placeholder="••••••••" value={form.password}
                  onChange={handleChange} required
                />
                <button type="button" className="input-suffix" onClick={() => setShowPass(p => !p)}>
                  {showPass ? <MdVisibilityOff /> : <MdVisibility />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-full btn-lg" disabled={loading}>
              {loading ? <><span className="spinner" /> Signing in...</> : 'Sign In'}
            </button>
          </form>

          <div className="auth-divider"><span>or</span></div>

          {/* Quick login pills */}
          <div className="auth-quick-login">
            <p className="text-xs text-muted" style={{ marginBottom: 8 }}>Quick demo login:</p>
            <div className="quick-pills">
              {[
                { label: 'Admin', email: 'admin@restaurant.com', pass: 'Admin@123' },
                { label: 'Chef', email: 'chef@restaurant.com', pass: 'Chef@123' },
                { label: 'Waiter', email: 'waiter@restaurant.com', pass: 'Waiter@123' },
                { label: 'Customer', email: 'customer@restaurant.com', pass: 'Customer@123' },
              ].map(q => (
                <button key={q.label} className="quick-pill" onClick={() => setForm({ email: q.email, password: q.pass })}>
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          <p className="auth-footer-text">
            Don't have an account? <Link to="/register" className="auth-link">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
