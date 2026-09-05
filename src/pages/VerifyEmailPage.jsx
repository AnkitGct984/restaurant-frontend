import React, { useState, useRef, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './AuthPages.css';

export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const email = params.get('email') || '';
  const navigate = useNavigate();
  const { login } = useAuth();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const refs = useRef([]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleChange = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[i] = val;
    setOtp(next);
    if (val && i < 5) refs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) refs.current[i - 1]?.focus();
  };

  const handlePaste = (e) => {
    const paste = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (paste.length === 6) {
      setOtp(paste.split(''));
      refs.current[5]?.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 6) { toast.error('Enter all 6 digits'); return; }
    setLoading(true);
    try {
      const { data } = await authAPI.verifyEmail({ email, otp: code });
      localStorage.setItem('accessToken', data.data.accessToken);
      localStorage.setItem('refreshToken', data.data.refreshToken);
      toast.success('Email verified! Welcome! 🎉');
      const role = data.data.user.role;
      navigate(role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
      setOtp(['', '', '', '', '', '']);
      refs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await authAPI.resendOtp({ email });
      toast.success('New OTP sent to your email!');
      setCountdown(60);
      setOtp(['', '', '', '', '', '']);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg"><div className="auth-bg-orb orb1" /><div className="auth-bg-orb orb2" /><div className="auth-bg-grid" /></div>
      <div className="auth-container animate-fadeUp">
        <div className="auth-brand">
          <div className="auth-logo">🍽️</div>
          <h1 className="auth-brand-name text-gradient">Savoria</h1>
        </div>
        <div className="auth-card">
          <div className="text-center" style={{ marginBottom: 'var(--sp-6)' }}>
            <div style={{ fontSize: '3rem', marginBottom: 'var(--sp-4)' }}>📧</div>
            <h2>Verify your email</h2>
            <p style={{ marginTop: 'var(--sp-2)', fontSize: '.9rem' }}>
              We sent a 6-digit code to<br />
              <strong style={{ color: 'var(--clr-gold)' }}>{email}</strong>
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="otp-inputs" onPaste={handlePaste}>
              {otp.map((d, i) => (
                <input
                  key={i}
                  ref={el => refs.current[i] = el}
                  type="text" inputMode="numeric"
                  maxLength={1}
                  value={d}
                  onChange={e => handleChange(i, e.target.value)}
                  onKeyDown={e => handleKeyDown(i, e)}
                  className="otp-input"
                  autoFocus={i === 0}
                />
              ))}
            </div>

            <button type="submit" className="btn btn-primary w-full btn-lg" style={{ marginTop: 'var(--sp-6)' }} disabled={loading}>
              {loading ? <><span className="spinner" /> Verifying...</> : 'Verify Email'}
            </button>
          </form>

          <div className="text-center" style={{ marginTop: 'var(--sp-5)' }}>
            {countdown > 0 ? (
              <p className="text-sm text-muted">Resend OTP in <strong style={{ color: 'var(--clr-gold)' }}>{countdown}s</strong></p>
            ) : (
              <button onClick={handleResend} disabled={resending} className="auth-link" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '.9rem', fontWeight: 600 }}>
                {resending ? 'Sending...' : 'Resend OTP'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
