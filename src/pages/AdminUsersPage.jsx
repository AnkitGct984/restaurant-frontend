import React, { useEffect, useState } from 'react';
import { MdAdd, MdEdit, MdBlock, MdPerson, MdClose } from 'react-icons/md';
import AppLayout from '../components/layout/AppLayout';
import { adminAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name:'', email:'', password:'', phone:'', role:'waiter', employeeId:'', department:'', shift:'morning' });

  const load = async () => {
    setLoading(true);
    try {
      const params = { limit: 50 };
      if (roleFilter !== 'all') params.role = roleFilter;
      if (search) params.search = search;
      const { data } = await adminAPI.getUsers(params);
      setUsers(data.data.users);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [roleFilter, search]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await adminAPI.createStaff(form);
      toast.success(`${form.role} account created!`);
      setShowModal(false);
      setForm({ name:'', email:'', password:'', phone:'', role:'waiter', employeeId:'', department:'', shift:'morning' });
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to create'); }
    finally { setSubmitting(false); }
  };

  const handleDeactivate = async (id, name) => {
    if (!window.confirm(`Deactivate ${name}'s account?`)) return;
    try {
      await adminAPI.deactivateUser(id);
      toast.success('User deactivated');
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const roleColor = { admin:'gold', chef:'warning', waiter:'info', customer:'success' };
  const roleIcon  = { admin:'👑', chef:'👨‍🍳', waiter:'🧑‍💼', customer:'👤' };

  return (
    <AppLayout title="Staff & Users">
      <div style={{ display:'flex', flexDirection:'column', gap:'var(--sp-5)' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'var(--sp-4)' }}>
          <div style={{ display:'flex', gap:'var(--sp-3)', flexWrap:'wrap', flex:1 }}>
            <input className="form-input" style={{ maxWidth:260 }} placeholder="Search name/email..." value={search} onChange={e => setSearch(e.target.value)} />
            <div style={{ display:'flex', gap:'var(--sp-2)' }}>
              {['all','admin','chef','waiter','customer'].map(r => (
                <button key={r} className={`filter-chip${roleFilter===r?' active':''}`} onClick={() => setRoleFilter(r)}>{r}</button>
              ))}
            </div>
          </div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}><MdAdd /> Add Staff</button>
        </div>

        {loading ? <div className="skeleton" style={{ height:400, borderRadius:'var(--r-lg)' }} /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Phone</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id}>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:'var(--sp-3)' }}>
                        <div style={{ width:32, height:32, borderRadius:'50%', background:'linear-gradient(135deg,var(--clr-gold),var(--clr-crimson))', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:'.8rem', color:'#fff', overflow:'hidden' }}>
                          {u.avatar?.url ? <img src={u.avatar.url} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} /> : u.name[0].toUpperCase()}
                        </div>
                        <span style={{ fontWeight:600 }}>{u.name}</span>
                      </div>
                    </td>
                    <td className="text-sm">{u.email}</td>
                    <td><span className={`badge badge-${roleColor[u.role]}`}>{roleIcon[u.role]} {u.role}</span></td>
                    <td className="text-sm">{u.phone || '—'}</td>
                    <td><span className={`badge badge-${u.isActive ? 'success':'error'}`}>{u.isActive?'Active':'Inactive'}</span></td>
                    <td className="text-xs text-muted">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                    <td>
                      {u.isActive && u.role !== 'customer' && (
                        <button className="btn-icon btn-danger" onClick={() => handleDeactivate(u._id, u.name)} title="Deactivate">
                          <MdBlock />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create staff modal */}
      {showModal && (
        <div className="overlay" onClick={() => setShowModal(false)}>
          <div className="staff-modal" onClick={e => e.stopPropagation()}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'var(--sp-5)' }}>
              <h3>Add Staff Member</h3>
              <button className="btn-icon btn-ghost" onClick={() => setShowModal(false)}><MdClose /></button>
            </div>
            <form onSubmit={handleCreate} style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'var(--sp-4)' }}>
              <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} required /></div>
              <div className="form-group"><label className="form-label">Email</label><input type="email" className="form-input" value={form.email} onChange={e=>setForm(p=>({...p,email:e.target.value}))} required /></div>
              <div className="form-group"><label className="form-label">Password</label><input type="password" className="form-input" value={form.password} onChange={e=>setForm(p=>({...p,password:e.target.value}))} required minLength={6} /></div>
              <div className="form-group"><label className="form-label">Phone</label><input className="form-input" value={form.phone} onChange={e=>setForm(p=>({...p,phone:e.target.value}))} maxLength={10} /></div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <select className="form-input form-select" value={form.role} onChange={e=>setForm(p=>({...p,role:e.target.value}))}>
                  <option value="waiter">Waiter</option>
                  <option value="chef">Chef</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Shift</label>
                <select className="form-input form-select" value={form.shift} onChange={e=>setForm(p=>({...p,shift:e.target.value}))}>
                  <option value="morning">Morning</option>
                  <option value="afternoon">Afternoon</option>
                  <option value="evening">Evening</option>
                  <option value="night">Night</option>
                </select>
              </div>
              <div className="form-group"><label className="form-label">Employee ID</label><input className="form-input" value={form.employeeId} onChange={e=>setForm(p=>({...p,employeeId:e.target.value}))} placeholder="EMP001" /></div>
              <div className="form-group"><label className="form-label">Department</label><input className="form-input" value={form.department} onChange={e=>setForm(p=>({...p,department:e.target.value}))} placeholder="Kitchen / Floor" /></div>
              <div style={{ gridColumn:'1/-1', display:'flex', gap:'var(--sp-3)', marginTop:'var(--sp-2)' }}>
                <button type="submit" className="btn btn-primary" style={{ flex:1 }} disabled={submitting}>
                  {submitting ? <><span className="spinner" /> Creating...</> : 'Create Account'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .staff-modal {
          position: fixed; top: 50%; left: 50%; transform: translate(-50%,-50%);
          background: var(--clr-surface); border: 1px solid var(--clr-border);
          border-radius: var(--r-xl); padding: var(--sp-8);
          width: 90%; max-width: 560px; z-index: 101;
          box-shadow: var(--shadow-lg);
        }
        @media (max-width: 600px) { .staff-modal form { grid-template-columns: 1fr !important; } }
      `}</style>
    </AppLayout>
  );
}
