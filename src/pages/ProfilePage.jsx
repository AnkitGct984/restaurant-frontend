import React, { useState } from 'react';
import { MdPerson, MdEmail, MdPhone, MdLock, MdEdit, MdSave, MdCamera } from 'react-icons/md';
import AppLayout from '../components/layout/AppLayout';
import { userAPI, authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [editing, setEditing]   = useState(false);
  const [form, setForm]         = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [pwForm, setPwForm]     = useState({ currentPassword:'', newPassword:'' });
  const [loading, setLoading]   = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [showPwSection, setShowPwSection] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      const { data } = await userAPI.updateProfile(form);
      updateUser(data.data.user);
      toast.success('Profile updated!');
      setEditing(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
    finally { setLoading(false); }
  };

  const handleAvatar = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('avatar', file);
    try {
      const { data } = await userAPI.uploadAvatar(fd);
      updateUser({ avatar: data.data.avatar });
      toast.success('Avatar updated!');
    } catch { toast.error('Upload failed'); }
  };

  const handlePwChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword.length < 6) { toast.error('Min 6 characters'); return; }
    setPwLoading(true);
    try {
      await authAPI.changePassword(pwForm);
      toast.success('Password changed!');
      setPwForm({ currentPassword:'', newPassword:'' });
      setShowPwSection(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setPwLoading(false); }
  };

  const tierColors = { Bronze:'#CD7F32', Silver:'#C0C0C0', Gold:'#C9963A', Platinum:'#E5E4E2' };

  return (
    <AppLayout title="Profile">
      <div style={{ maxWidth: 680, display:'flex', flexDirection:'column', gap:'var(--sp-5)' }}>
        {/* Avatar + info */}
        <div className="card">
          <div style={{ display:'flex', alignItems:'center', gap:'var(--sp-6)', flexWrap:'wrap' }}>
            <div style={{ position:'relative' }}>
              <div style={{ width:90, height:90, borderRadius:'50%', background:'linear-gradient(135deg,var(--clr-gold),var(--clr-crimson))', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'2.5rem', fontFamily:'var(--font-display)', fontWeight:700, color:'#fff', overflow:'hidden', border:'3px solid var(--clr-gold)' }}>
                {user?.avatar?.url ? <img src={user.avatar.url} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} /> : user?.name?.[0]?.toUpperCase()}
              </div>
              <label style={{ position:'absolute', bottom:0, right:0, background:'var(--clr-gold)', color:'#0D0A0B', width:28, height:28, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', fontSize:'1rem' }}>
                <MdCamera />
                <input type="file" accept="image/*" style={{ display:'none' }} onChange={handleAvatar} />
              </label>
            </div>
            <div style={{ flex:1 }}>
              <h3>{user?.name}</h3>
              <p style={{ color:'var(--clr-text3)', fontSize:'.9rem' }}>{user?.email}</p>
              <div style={{ display:'flex', gap:'var(--sp-3)', marginTop:'var(--sp-3)', flexWrap:'wrap' }}>
                <span className="badge badge-gold">{user?.role}</span>
                {user?.isEmailVerified && <span className="badge badge-success">✅ Verified</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Edit profile */}
        <div className="card">
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'var(--sp-5)' }}>
            <h4>Personal Information</h4>
            <button className="btn btn-ghost btn-sm" onClick={() => setEditing(p=>!p)}>
              <MdEdit /> {editing ? 'Cancel' : 'Edit'}
            </button>
          </div>

          {editing ? (
            <div style={{ display:'flex', flexDirection:'column', gap:'var(--sp-4)' }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <div className="input-icon-wrap" style={{ position:'relative' }}>
                  <MdPerson style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', color:'var(--clr-text3)', pointerEvents:'none' }} />
                  <input className="form-input" style={{ paddingLeft:42 }} value={form.name} onChange={e => setForm(p=>({...p, name:e.target.value}))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <div style={{ position:'relative' }}>
                  <MdPhone style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', color:'var(--clr-text3)', pointerEvents:'none' }} />
                  <input className="form-input" style={{ paddingLeft:42 }} value={form.phone} onChange={e => setForm(p=>({...p, phone:e.target.value}))} maxLength={10} />
                </div>
              </div>
              <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
                {loading ? <><span className="spinner" /> Saving...</> : <><MdSave /> Save Changes</>}
              </button>
            </div>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:'var(--sp-4)' }}>
              {[
                { icon: MdPerson, label:'Name',  value: user?.name },
                { icon: MdEmail,  label:'Email', value: user?.email },
                { icon: MdPhone,  label:'Phone', value: user?.phone || 'Not set' },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} style={{ display:'flex', alignItems:'center', gap:'var(--sp-4)' }}>
                  <Icon style={{ color:'var(--clr-gold)', fontSize:'1.2rem', flexShrink:0 }} />
                  <div>
                    <div className="text-xs text-muted">{label}</div>
                    <div style={{ fontWeight:500, color:'var(--clr-text)' }}>{value}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Change password */}
        <div className="card">
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <h4>Password & Security</h4>
            <button className="btn btn-ghost btn-sm" onClick={() => setShowPwSection(p=>!p)}>
              <MdLock /> {showPwSection ? 'Cancel' : 'Change Password'}
            </button>
          </div>
          {showPwSection && (
            <form onSubmit={handlePwChange} style={{ marginTop:'var(--sp-5)', display:'flex', flexDirection:'column', gap:'var(--sp-4)' }}>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input type="password" className="form-input" value={pwForm.currentPassword} onChange={e => setPwForm(p=>({...p, currentPassword:e.target.value}))} required />
              </div>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <input type="password" className="form-input" value={pwForm.newPassword} onChange={e => setPwForm(p=>({...p, newPassword:e.target.value}))} placeholder="Min 6 characters" required />
              </div>
              <button type="submit" className="btn btn-primary" disabled={pwLoading}>
                {pwLoading ? <><span className="spinner" /> Changing...</> : 'Change Password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
