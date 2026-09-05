import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { MdDownload, MdTrendingUp } from 'react-icons/md';
import AppLayout from '../components/layout/AppLayout';
import { adminAPI } from '../services/api';
import toast from 'react-hot-toast';

const COLORS = ['#C9963A','#A8294A','#3498DB','#2ECC71','#F39C12','#9B59B6','#1ABC9C','#E74C3C'];

export default function AdminSalesPage() {
  const [period, setPeriod] = useState('7days');
  const [sales, setSales]   = useState([]);
  const [byType, setByType] = useState([]);
  const [summary, setSummary] = useState(null);
  const [revenue, setRevenue] = useState({ byMethod: [], byCategory: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      adminAPI.getSalesReport({ period }),
      adminAPI.getRevenueBreakdown()
    ]).then(([s, r]) => {
      setSales(s.data.data.salesData);
      setByType(s.data.data.ordersByType);
      setSummary(s.data.data.summary);
      setRevenue(r.data.data);
    }).catch(() => toast.error('Failed to load report'))
    .finally(() => setLoading(false));
  }, [period]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="chart-tooltip">
        <p className="chart-tooltip-label">{label}</p>
        {payload.map((p,i) => <p key={i} style={{ color: p.color || p.fill }}>₹{p.value?.toLocaleString('en-IN')}</p>)}
      </div>
    );
  };

  const exportCSV = () => {
    let csv = 'Date,Revenue,Transactions\n';
    sales.forEach(s => { csv += `${s._id},${s.totalRevenue},${s.totalTransactions}\n`; });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `sales-report-${period}.csv`; a.click();
    toast.success('Report downloaded!');
  };

  return (
    <AppLayout title="Sales Report">
      <div style={{ display:'flex', flexDirection:'column', gap:'var(--sp-6)' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'var(--sp-4)' }}>
          <div style={{ display:'flex', gap:'var(--sp-2)' }}>
            {[{v:'7days',l:'7 Days'},{v:'30days',l:'30 Days'},{v:'90days',l:'90 Days'}].map(p => (
              <button key={p.v} className={`filter-chip${period===p.v?' active':''}`} onClick={() => setPeriod(p.v)}>{p.l}</button>
            ))}
          </div>
          <button className="btn btn-secondary btn-sm" onClick={exportCSV}><MdDownload /> Export CSV</button>
        </div>

        {loading ? <div className="skeleton" style={{ height:400, borderRadius:'var(--r-lg)' }} /> : (
          <>
            {/* Summary cards */}
            {summary && (
              <div className="grid-3">
                <div className="stat-card">
                  <div className="stat-number">₹{summary.totalRevenue.toLocaleString('en-IN')}</div>
                  <div className="stat-label">Total Revenue</div>
                  <div className="stat-change up"><MdTrendingUp /> Over {period.replace('days',' days')}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">{summary.totalTransactions}</div>
                  <div className="stat-label">Total Transactions</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">₹{summary.avgOrderValue}</div>
                  <div className="stat-label">Avg Order Value</div>
                </div>
              </div>
            )}

            {/* Revenue trend */}
            <div className="card">
              <h4 style={{ marginBottom:'var(--sp-5)' }}>Revenue Trend</h4>
              {sales.length === 0 ? <div className="chart-empty">No data for this period</div> : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={sales}>
                    <XAxis dataKey="_id" tick={{ fill:'var(--clr-text3)', fontSize:11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill:'var(--clr-text3)', fontSize:11 }} axisLine={false} tickLine={false} tickFormatter={v=>`₹${(v/1000).toFixed(0)}k`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="totalRevenue" fill="#C9963A" radius={[6,6,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="admin-charts-row" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'var(--sp-6)' }}>
              {/* Orders by type */}
              <div className="card">
                <h4 style={{ marginBottom:'var(--sp-5)' }}>Orders by Type</h4>
                {byType.length === 0 ? <div className="chart-empty">No data</div> : (
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={byType} dataKey="revenue" nameKey="_id" cx="50%" cy="50%" outerRadius={80} paddingAngle={3} label={({_id,percent})=>`${_id.replace('_',' ')} ${(percent*100).toFixed(0)}%`}>
                        {byType.map((_,i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip formatter={v=>`₹${v.toLocaleString('en-IN')}`} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* Revenue by category */}
              <div className="card">
                <h4 style={{ marginBottom:'var(--sp-5)' }}>Revenue by Menu Category</h4>
                {revenue.byCategory.length === 0 ? <div className="chart-empty">No data</div> : (
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={revenue.byCategory} layout="vertical">
                      <XAxis type="number" tick={{ fill:'var(--clr-text3)', fontSize:11 }} axisLine={false} tickLine={false} tickFormatter={v=>`₹${(v/1000).toFixed(0)}k`} />
                      <YAxis type="category" dataKey="_id" tick={{ fill:'var(--clr-text3)', fontSize:11 }} axisLine={false} tickLine={false} width={90} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="revenue" fill="#A8294A" radius={[0,6,6,0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
