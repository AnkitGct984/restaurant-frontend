import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MdEventSeat, MdCalendarToday, MdPeople, MdCancel, MdAdd } from 'react-icons/md';
import AppLayout from '../components/layout/AppLayout';
import { reservationAPI, tableAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './ReservationPage.css';

export default function ReservationPage() {
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [slots, setSlots] = useState([]);
  const [availTables, setAvailTables] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ date: '', timeSlot: '', startTime: '', endTime: '', guests: 2, tableId: '', occasion: 'none', specialRequests: '' });

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await reservationAPI.getAll({ limit: 20 });
      setReservations(data.data.reservations);
    } catch { toast.error('Failed to load reservations'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleDateChange = async (date) => {
    setForm(p => ({ ...p, date, timeSlot: '', startTime: '', endTime: '', tableId: '' }));
    if (!date) return;
    try {
      const { data } = await reservationAPI.getSlots({ date });
      setSlots(data.data.slots);
    } catch {}
  };

  const handleSlotChange = async (slot) => {
    const sel = slots.find(s => s.timeSlot === slot);
    setForm(p => ({ ...p, timeSlot: slot, startTime: sel?.start || '', endTime: sel?.end || '', tableId: '' }));
    if (!slot || !form.date) return;
    try {
      const { data } = await tableAPI.getAvailability({ date: form.date, timeSlot: slot, guests: form.guests });
      setAvailTables(data.data.availableTables);
    } catch {}
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.tableId) { toast.error('Please select a table'); return; }
    setSubmitting(true);
    try {
      await reservationAPI.create(form);
      toast.success('Table reserved! 🎉');
      setShowForm(false);
      setForm({ date: '', timeSlot: '', startTime: '', endTime: '', guests: 2, tableId: '', occasion: 'none', specialRequests: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reservation failed');
    } finally { setSubmitting(false); }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this reservation?')) return;
    try {
      await reservationAPI.cancel(id, { reason: 'Customer request' });
      toast.success('Reservation cancelled');
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Cannot cancel'); }
  };

  const statusColor = { pending:'warning', confirmed:'success', cancelled:'error', completed:'muted', no_show:'error' };

  return (
    <AppLayout title="Reservations">
      <div className="reservation-page">
        <div className="res-header">
          <div>
            <span className="eyebrow">Book Your Spot</span>
            <h2>Table Reservations</h2>
          </div>
          {user?.role === 'customer' && (
            <button className="btn btn-primary" onClick={() => setShowForm(p=>!p)}>
              <MdAdd /> {showForm ? 'Cancel' : 'New Reservation'}
            </button>
          )}
        </div>

        {/* New reservation form */}
        {showForm && (
          <div className="res-form-card card animate-fade">
            <h3 style={{ marginBottom: 'var(--sp-6)' }}>Reserve a Table</h3>
            <form onSubmit={handleSubmit} className="res-form">
              <div className="form-group">
                <label className="form-label"><MdCalendarToday /> Date</label>
                <input type="date" className="form-input" value={form.date}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={e => handleDateChange(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Time Slot</label>
                <select className="form-input form-select" value={form.timeSlot} onChange={e => handleSlotChange(e.target.value)} required disabled={!slots.length}>
                  <option value="">{form.date ? 'Select a slot' : 'Pick a date first'}</option>
                  {slots.map(s => (
                    <option key={s.timeSlot} value={s.timeSlot} disabled={!s.isAvailable}>
                      {s.label} {s.isAvailable ? `(${s.availableTables} tables)` : '(Full)'}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label"><MdPeople /> Guests</label>
                <input type="number" className="form-input" min={1} max={20} value={form.guests}
                  onChange={e => setForm(p => ({ ...p, guests: parseInt(e.target.value), tableId: '' }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Select Table</label>
                <div className="table-picker">
                  {availTables.length === 0 && form.timeSlot && (
                    <p className="text-sm text-muted">No tables available for {form.guests} guests at this slot.</p>
                  )}
                  {availTables.map(t => (
                    <button key={t._id} type="button"
                      className={`table-pick-btn${form.tableId === t._id ? ' selected' : ''}`}
                      onClick={() => setForm(p => ({ ...p, tableId: t._id }))}>
                      <MdEventSeat />
                      <span>Table {t.tableNumber}</span>
                      <span className="text-xs">{t.capacity} seats · {t.location}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Occasion</label>
                <select className="form-input form-select" value={form.occasion} onChange={e => setForm(p => ({ ...p, occasion: e.target.value }))}>
                  {['none','birthday','anniversary','business','romantic','other'].map(o => (
                    <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1' }}>
                <label className="form-label">Special Requests</label>
                <textarea className="form-input" rows={2} value={form.specialRequests}
                  onChange={e => setForm(p => ({ ...p, specialRequests: e.target.value }))}
                  placeholder="Dietary needs, accessibility requirements..." />
              </div>
              <div style={{ gridColumn: '1/-1' }}>
                <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                  {submitting ? <><span className="spinner" /> Reserving...</> : '✅ Confirm Reservation'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* List */}
        {loading ? (
          <div className="res-list">{[...Array(3)].map((_,i)=><div key={i} className="skeleton" style={{ height:100, borderRadius:'var(--r-lg)' }} />)}</div>
        ) : reservations.length === 0 ? (
          <div className="res-empty">
            <div style={{ fontSize:'4rem' }}>🪑</div>
            <h3>No reservations yet</h3>
            <p>Book a table for your next visit!</p>
          </div>
        ) : (
          <div className="res-list">
            {reservations.map(res => (
              <div key={res._id} className="res-card card">
                <div className="res-card-left">
                  <div className="res-icon">🪑</div>
                  <div>
                    <div className="res-booking-id font-mono">#{res.bookingId}</div>
                    <div className="res-details">
                      <span><MdCalendarToday size={14} /> {new Date(res.date).toDateString()}</span>
                      <span>⏰ {res.timeSlot}</span>
                      <span><MdPeople size={14} /> {res.guests} guests</span>
                      {res.table && <span>Table #{res.table.tableNumber} ({res.table.location})</span>}
                    </div>
                    {res.occasion !== 'none' && <span className="badge badge-gold" style={{ marginTop: 4 }}>🎉 {res.occasion}</span>}
                  </div>
                </div>
                <div className="res-card-right">
                  <span className={`badge badge-${statusColor[res.status]||'muted'}`}>{res.status}</span>
                  {['pending','confirmed'].includes(res.status) && user?.role === 'customer' && (
                    <button className="btn btn-danger btn-sm" onClick={() => handleCancel(res._id)}>
                      <MdCancel /> Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
