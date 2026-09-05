import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MdSearch, MdFilterList, MdStar, MdAdd, MdRemove, MdLocalOffer, MdEdit, MdDelete, MdClose, MdVisibility, MdVisibilityOff } from 'react-icons/md';
import AppLayout from '../components/layout/AppLayout';
import { menuAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './MenuPage.css';

const CATEGORIES = ['all','starter','soup','main_course','bread','dessert','beverage','combo','special'];
const SPICE_MAP = { none:'🌿', mild:'🌶', medium:'🌶🌶', hot:'🌶🌶🌶', extra_hot:'🔥🔥' };

export default function MenuPage() {
  const [searchParams] = useSearchParams();
  const { addItem } = useCart();
  const { user } = useAuth();

  const [items, setItems]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [total, setTotal]       = useState(0);
  const [page, setPage]         = useState(1);
  const [search, setSearch]     = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState('all');
  const [filters, setFilters]   = useState({ isVegetarian: false, isVegan: false, isGlutenFree: false });
  const [sortBy, setSortBy]     = useState('createdAt');
  const [qty, setQty]           = useState({});  // itemId → qty

  const fetchMenu = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12, sortBy, order: 'desc', isAvailable: true };
      if (search)           params.search = search;
      if (category !== 'all') params.category = category;
      if (filters.isVegetarian) params.isVegetarian = true;
      if (filters.isVegan)      params.isVegan = true;
      if (filters.isGlutenFree) params.isGlutenFree = true;
      const { data } = await menuAPI.getAll(params);
      setItems(page === 1 ? data.data.items : prev => [...prev, ...data.data.items]);
      setTotal(data.data.pagination.total);
    } catch { toast.error('Failed to load menu'); }
    finally { setLoading(false); }
  }, [page, search, category, filters, sortBy]);

  useEffect(() => { setPage(1); }, [search, category, filters, sortBy]);
  useEffect(() => { fetchMenu(); }, [fetchMenu]);

  const handleAdd = (item) => {
    addItem(item, qty[item._id] || 1);
    setQty(p => ({ ...p, [item._id]: 1 }));
  };

  const incQty = (id) => setQty(p => ({ ...p, [id]: (p[id] || 1) + 1 }));
  const decQty = (id) => setQty(p => ({ ...p, [id]: Math.max(1, (p[id] || 1) - 1) }));

  const toggleFilter = (key) => setFilters(p => ({ ...p, [key]: !p[key] }));

  // ── Admin CRUD state ──
  const [showEditor, setShowEditor] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  function emptyForm() {
    return { name:'', description:'', category:'main_course', price:'', discountPrice:'', isVegetarian:false, isVegan:false, isGlutenFree:false, spiceLevel:'none', preparationTime:15 };
  }

  const openNewItem = () => { setEditingItem(null); setForm(emptyForm()); setImageFile(null); setShowEditor(true); };
  const openEditItem = (item) => {
    setEditingItem(item);
    setForm({
      name:item.name, description:item.description, category:item.category,
      price:item.price, discountPrice:item.discountPrice||'', isVegetarian:item.isVegetarian,
      isVegan:item.isVegan, isGlutenFree:item.isGlutenFree, spiceLevel:item.spiceLevel, preparationTime:item.preparationTime
    });
    setImageFile(null);
    setShowEditor(true);
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k,v]) => { if (v !== '' && v !== null) fd.append(k, v); });
      if (imageFile) fd.append('image', imageFile);

      if (editingItem) {
        await menuAPI.update(editingItem._id, fd);
        toast.success('Dish updated!');
      } else {
        await menuAPI.create(fd);
        toast.success('Dish added to menu!');
      }
      setShowEditor(false);
      setPage(1);
      fetchMenu();
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleDeleteItem = async (id, name) => {
    if (!window.confirm(`Delete "${name}" from menu?`)) return;
    try {
      await menuAPI.delete(id);
      toast.success('Dish removed');
      fetchMenu();
    } catch { toast.error('Delete failed'); }
  };

  const handleToggleAvail = async (id) => {
    try {
      await menuAPI.toggleAvailability(id);
      fetchMenu();
    } catch { toast.error('Failed to update'); }
  };

  return (
    <AppLayout title="Menu">
      <div className="menu-page">
        {/* Top bar */}
        <div className="menu-topbar">
          <div className="menu-search-wrap">
            <MdSearch className="menu-search-icon" />
            <input
              className="form-input menu-search-input"
              placeholder="Search dishes..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="menu-sort">
            <select className="form-input form-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
              <option value="createdAt">Newest</option>
              <option value="price">Price: Low→High</option>
              <option value="totalOrdered">Most Popular</option>
              <option value="ratings.average">Top Rated</option>
            </select>
          </div>
          {user?.role === 'admin' && (
            <button className="btn btn-primary" onClick={openNewItem}><MdAdd /> Add Dish</button>
          )}
        </div>

        {/* Filter chips */}
        <div className="menu-filters">
          {CATEGORIES.map(cat => (
            <button key={cat} className={`filter-chip${category === cat ? ' active' : ''}`} onClick={() => setCategory(cat)}>
              {cat === 'all' ? 'All' : cat.replace('_', ' ')}
            </button>
          ))}
          <div className="filter-divider-v" />
          {[
            { key: 'isVegetarian', label: '🌿 Veg' },
            { key: 'isVegan',      label: '🌱 Vegan' },
            { key: 'isGlutenFree', label: '🌾 GF' },
          ].map(f => (
            <button key={f.key} className={`filter-chip${filters[f.key] ? ' active' : ''}`} onClick={() => toggleFilter(f.key)}>
              {f.label}
            </button>
          ))}
        </div>

        {/* Results count */}
        <div className="menu-count text-sm text-muted">
          {!loading && `${total} dish${total !== 1 ? 'es' : ''} found`}
        </div>

        {/* Grid */}
        {loading && page === 1 ? (
          <div className="menu-grid">
            {[...Array(8)].map((_,i) => (
              <div key={i} className="menu-card-skeleton">
                <div className="skeleton" style={{ height: 180 }} />
                <div style={{ padding: 'var(--sp-4)', display: 'flex', flexDirection: 'column', gap: 'var(--sp-2)' }}>
                  <div className="skeleton" style={{ height: 20, width: '70%' }} />
                  <div className="skeleton" style={{ height: 14, width: '90%' }} />
                  <div className="skeleton" style={{ height: 14, width: '60%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="menu-empty">
            <div style={{ fontSize: '4rem' }}>🍽️</div>
            <h3>No dishes found</h3>
            <p>Try different filters or search terms</p>
          </div>
        ) : (
          <div className="menu-grid">
            {items.map((item, idx) => (
              <div key={item._id} className="menu-card animate-fade" style={{ animationDelay: `${idx * 0.04}s` }}>
                {/* Image */}
                <div className="menu-card-img">
                  {item.image?.url
                    ? <img src={item.image.url} alt={item.name} loading="lazy" />
                    : <span className="menu-img-ph">🍽️</span>
                  }
                  <div className="menu-card-badges">
                    {item.isVegetarian && <span className="veg-badge">🌿 Veg</span>}
                    {item.discountPrice && <span className="deal-badge"><MdLocalOffer /> Deal</span>}
                    {item.isPopular    && <span className="pop-badge">🔥 Popular</span>}
                  </div>
                  {!item.isAvailable && <div className="unavailable-overlay">Unavailable</div>}
                  {user?.role === 'admin' && (
                    <div className="admin-card-actions">
                      <button className="admin-mini-btn" onClick={() => openEditItem(item)} title="Edit"><MdEdit /></button>
                      <button className="admin-mini-btn" onClick={() => handleToggleAvail(item._id)} title="Toggle availability">
                        {item.isAvailable ? <MdVisibility /> : <MdVisibilityOff />}
                      </button>
                      <button className="admin-mini-btn danger" onClick={() => handleDeleteItem(item._id, item.name)} title="Delete"><MdDelete /></button>
                    </div>
                  )}
                </div>

                {/* Body */}
                <div className="menu-card-body">
                  <div className="menu-card-top">
                    <h4 className="menu-card-name">{item.name}</h4>
                    <span className="menu-cat-tag">{item.category.replace('_',' ')}</span>
                  </div>
                  <p className="menu-card-desc">{item.description}</p>

                  <div className="menu-card-meta">
                    {item.spiceLevel !== 'none' && <span className="spice">{SPICE_MAP[item.spiceLevel]}</span>}
                    {item.ratings.count > 0 && (
                      <span className="menu-rating"><MdStar /> {item.ratings.average.toFixed(1)} ({item.ratings.count})</span>
                    )}
                    <span className="prep-time">⏱ {item.preparationTime}min</span>
                  </div>

                  <div className="menu-card-footer">
                    <div className="menu-price-wrap">
                      {item.discountPrice
                        ? <><span className="menu-price">₹{item.discountPrice}</span><span className="menu-price-og">₹{item.price}</span></>
                        : <span className="menu-price">₹{item.price}</span>
                      }
                    </div>

                    {user?.role === 'customer' && item.isAvailable && (
                      <div className="menu-add-wrap">
                        <div className="qty-ctrl">
                          <button className="qty-btn" onClick={() => decQty(item._id)}><MdRemove /></button>
                          <span className="qty-num">{qty[item._id] || 1}</span>
                          <button className="qty-btn" onClick={() => incQty(item._id)}><MdAdd /></button>
                        </div>
                        <button className="btn btn-primary btn-sm" onClick={() => handleAdd(item)}>
                          <MdAdd /> Add
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Load more */}
        {items.length < total && !loading && (
          <div className="text-center" style={{ marginTop: 'var(--sp-6)' }}>
            <button className="btn btn-secondary btn-lg" onClick={() => setPage(p => p + 1)}>
              Load More ({total - items.length} remaining)
            </button>
          </div>
        )}
        {loading && page > 1 && (
          <div className="text-center"><span className="spinner" style={{ width: 32, height: 32 }} /></div>
        )}
      </div>

      {/* Admin: Add/Edit dish modal */}
      {showEditor && (
        <div className="overlay" onClick={() => setShowEditor(false)}>
          <div className="menu-editor-modal" onClick={e => e.stopPropagation()}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'var(--sp-5)' }}>
              <h3>{editingItem ? 'Edit Dish' : 'Add New Dish'}</h3>
              <button className="btn-icon btn-ghost" onClick={() => setShowEditor(false)}><MdClose /></button>
            </div>
            <form onSubmit={handleSaveItem} className="menu-editor-form">
              <div className="form-group" style={{ gridColumn:'1/-1' }}>
                <label className="form-label">Dish Name</label>
                <input className="form-input" value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} required />
              </div>
              <div className="form-group" style={{ gridColumn:'1/-1' }}>
                <label className="form-label">Description</label>
                <textarea className="form-input" rows={2} value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} required style={{ resize:'vertical' }} />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-input form-select" value={form.category} onChange={e=>setForm(p=>({...p,category:e.target.value}))}>
                  {CATEGORIES.filter(c=>c!=='all').map(c => <option key={c} value={c}>{c.replace('_',' ')}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Spice Level</label>
                <select className="form-input form-select" value={form.spiceLevel} onChange={e=>setForm(p=>({...p,spiceLevel:e.target.value}))}>
                  {Object.keys(SPICE_MAP).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Price (₹)</label>
                <input type="number" className="form-input" value={form.price} onChange={e=>setForm(p=>({...p,price:e.target.value}))} required min={0} />
              </div>
              <div className="form-group">
                <label className="form-label">Discount Price (optional)</label>
                <input type="number" className="form-input" value={form.discountPrice} onChange={e=>setForm(p=>({...p,discountPrice:e.target.value}))} min={0} />
              </div>
              <div className="form-group">
                <label className="form-label">Prep Time (mins)</label>
                <input type="number" className="form-input" value={form.preparationTime} onChange={e=>setForm(p=>({...p,preparationTime:e.target.value}))} min={1} />
              </div>
              <div className="form-group">
                <label className="form-label">Dish Image</label>
                <input type="file" accept="image/*" className="form-input" onChange={e=>setImageFile(e.target.files[0])} />
              </div>
              <div className="form-group" style={{ gridColumn:'1/-1', display:'flex', gap:'var(--sp-5)', flexWrap:'wrap' }}>
                {[
                  { key:'isVegetarian', label:'🌿 Vegetarian' },
                  { key:'isVegan', label:'🌱 Vegan' },
                  { key:'isGlutenFree', label:'🌾 Gluten Free' },
                ].map(f => (
                  <label key={f.key} style={{ display:'flex', alignItems:'center', gap:'var(--sp-2)', cursor:'pointer', fontSize:'.88rem', color:'var(--clr-text2)' }}>
                    <input type="checkbox" checked={form[f.key]} onChange={e=>setForm(p=>({...p,[f.key]:e.target.checked}))} />
                    {f.label}
                  </label>
                ))}
              </div>
              <div style={{ gridColumn:'1/-1', display:'flex', gap:'var(--sp-3)', marginTop:'var(--sp-2)' }}>
                <button type="submit" className="btn btn-primary" style={{ flex:1 }} disabled={saving}>
                  {saving ? <><span className="spinner" /> Saving...</> : editingItem ? 'Update Dish' : 'Add Dish'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowEditor(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
