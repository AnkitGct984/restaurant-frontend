import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MdPerson, MdEmail, MdLock, MdPhone, MdVisibility, MdVisibilityOff } from 'react-icons/md';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import './AuthPages.css';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await authAPI.register(form);
      toast.success('Account created! Check your email for OTP.');
      navigate(`/verify-email?email=${encodeURIComponent(form.email)}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg"><div className="auth-bg-orb orb1" /><div className="auth-bg-orb orb2" /><div className="auth-bg-grid" /></div>
      <div className="auth-container animate-fadeUp">
        <div className="auth-brand">
          <div className="auth-logo">🍽️</div>
          <h1 className="auth-brand-name text-gradient">Join Savoria</h1>
          <p className="auth-brand-tagline">Create your account</p>
        </div>
        <div className="auth-card">
          <div className="auth-card-header">
            <h2>Create account</h2>
            <p>Join us and start your culinary journey</p>
          </div>
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div className="input-icon-wrap">
                <MdPerson className="input-icon" />
                <input type="text" name="name" className="form-input" placeholder="John Doe" value={form.name} onChange={handleChange} required autoFocus />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="input-icon-wrap">
                <MdEmail className="input-icon" />
                <input type="email" name="email" className="form-input" placeholder="your@email.com" value={form.email} onChange={handleChange} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Phone (optional)</label>
              <div className="input-icon-wrap">
                <MdPhone className="input-icon" />
                <input type="tel" name="phone" className="form-input" placeholder="10-digit mobile number" value={form.phone} onChange={handleChange} maxLength={10} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-icon-wrap">
                <MdLock className="input-icon" />
                <input type={showPass ? 'text' : 'password'} name="password" className="form-input" placeholder="Min 6 characters" value={form.password} onChange={handleChange} required />
                <button type="button" className="input-suffix" onClick={() => setShowPass(p => !p)}>
                  {showPass ? <MdVisibilityOff /> : <MdVisibility />}
                </button>
              </div>
            </div>
            <button type="submit" className="btn btn-primary w-full btn-lg" disabled={loading}>
              {loading ? <><span className="spinner" /> Creating account...</> : 'Create Account'}
            </button>
          </form>
          <p className="auth-footer-text" style={{ marginTop: 'var(--sp-5)' }}>
            Already have an account? <Link to="/login" className="auth-link">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
