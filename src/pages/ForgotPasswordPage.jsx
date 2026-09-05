import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MdEmail, MdLock, MdVisibility, MdVisibilityOff } from 'react-icons/md';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import './AuthPages.css';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1=email, 2=otp, 3=newPass
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['','','','','','']);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const refs = useRef([]);

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.forgotPassword({ email });
      toast.success('OTP sent to your email!');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally { setLoading(false); }
  };

  const handleOtpChange = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp]; next[i] = val; setOtp(next);
    if (val && i < 5) refs.current[i+1]?.focus();
  };
  const handleOtpKey = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) refs.current[i-1]?.focus();
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 6) { toast.error('Enter all 6 digits'); return; }
    setLoading(true);
    try {
      const { data } = await authAPI.verifyResetOtp({ email, otp: code });
      setResetToken(data.data.resetToken);
      toast.success('OTP verified!');
      setStep(3);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally { setLoading(false); }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) { toast.error('Min 6 characters'); return; }
    setLoading(true);
    try {
      await authAPI.resetPassword({ resetToken, newPassword });
      toast.success('Password reset! Please login.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    } finally { setLoading(false); }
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
          {/* Step 1 — Email */}
          {step === 1 && (
            <>
              <div className="auth-card-header">
                <h2>Forgot password?</h2>
                <p>Enter your email and we'll send a reset OTP</p>
              </div>
              <form onSubmit={handleEmailSubmit} className="auth-form">
                <div className="form-group">
                  <label className="form-label">Email address</label>
                  <div className="input-icon-wrap">
                    <MdEmail className="input-icon" />
                    <input type="email" className="form-input" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} required autoFocus />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary w-full btn-lg" disabled={loading}>
                  {loading ? <><span className="spinner" /> Sending...</> : 'Send Reset OTP'}
                </button>
              </form>
            </>
          )}

          {/* Step 2 — OTP */}
          {step === 2 && (
            <>
              <div className="text-center" style={{ marginBottom: 'var(--sp-6)' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: 'var(--sp-3)' }}>🔑</div>
                <h2>Enter OTP</h2>
                <p style={{ fontSize: '.9rem', marginTop: 'var(--sp-2)' }}>6-digit code sent to <strong style={{ color: 'var(--clr-gold)' }}>{email}</strong></p>
              </div>
              <form onSubmit={handleOtpSubmit}>
                <div className="otp-inputs">
                  {otp.map((d,i) => (
                    <input key={i} ref={el => refs.current[i]=el} type="text" inputMode="numeric" maxLength={1}
                      value={d} onChange={e => handleOtpChange(i, e.target.value)} onKeyDown={e => handleOtpKey(i,e)}
                      className="otp-input" autoFocus={i===0} />
                  ))}
                </div>
                <button type="submit" className="btn btn-primary w-full btn-lg" style={{ marginTop: 'var(--sp-6)' }} disabled={loading}>
                  {loading ? <><span className="spinner" /> Verifying...</> : 'Verify OTP'}
                </button>
              </form>
            </>
          )}

          {/* Step 3 — New Password */}
          {step === 3 && (
            <>
              <div className="text-center" style={{ marginBottom: 'var(--sp-6)' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: 'var(--sp-3)' }}>🔒</div>
                <h2>Set new password</h2>
                <p style={{ fontSize: '.9rem', marginTop: 'var(--sp-2)' }}>Choose a strong password</p>
              </div>
              <form onSubmit={handleResetSubmit} className="auth-form">
                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <div className="input-icon-wrap">
                    <MdLock className="input-icon" />
                    <input type={showPass ? 'text' : 'password'} className="form-input" placeholder="Min 6 characters" value={newPassword} onChange={e => setNewPassword(e.target.value)} required autoFocus />
                    <button type="button" className="input-suffix" onClick={() => setShowPass(p=>!p)}>
                      {showPass ? <MdVisibilityOff /> : <MdVisibility />}
                    </button>
                  </div>
                </div>
                <button type="submit" className="btn btn-primary w-full btn-lg" disabled={loading}>
                  {loading ? <><span className="spinner" /> Resetting...</> : 'Reset Password'}
                </button>
              </form>
            </>
          )}

          <p className="auth-footer-text">
            Remember it? <Link to="/login" className="auth-link">Back to Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
