import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { FiDollarSign, FiSave, FiArrowLeft } from 'react-icons/fi';

const COLORS = ['#06b6d4', '#8b5cf6', '#f97316', '#10b981', '#f43f5e'];

export default function BudgetPage() {
  const { tripId } = useParams();
  const [budget, setBudget] = useState({ transport: 0, accommodation: 0, food: 0, activities: 0, miscellaneous: 0, totalEstimated: 0, dailyAverage: 0 });
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [bRes, tRes] = await Promise.all([API.get(`/budgets/trip/${tripId}`), API.get(`/trips/${tripId}`)]);
        setBudget(bRes.data);
        setTrip(tRes.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, [tripId]);

  const handleSave = async () => {
    try {
      const { data } = await API.put(`/budgets/trip/${tripId}`, budget);
      setBudget(data);
      toast.success('Budget saved!');
    } catch (err) { toast.error('Failed to save'); }
  };

  const total = budget.transport + budget.accommodation + budget.food + budget.activities + budget.miscellaneous;
  const pieData = [
    { name: 'Transport', value: budget.transport },
    { name: 'Accommodation', value: budget.accommodation },
    { name: 'Food', value: budget.food },
    { name: 'Activities', value: budget.activities },
    { name: 'Miscellaneous', value: budget.miscellaneous },
  ].filter(d => d.value > 0);

  const barData = pieData.map(d => ({ ...d }));

  if (loading) return <div className="loader"><div className="spinner" /></div>;

  return (
    <div className="page-container animate-fadeIn">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
        <Link to={trip ? `/itinerary/${tripId}` : '/trips'} className="btn btn-secondary btn-sm"><FiArrowLeft /></Link>
        <div><h1 style={{ fontSize: '2rem', fontWeight: 800, background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-violet))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Trip Budget</h1>
        {trip && <p style={{ color: 'var(--text-secondary)' }}>{trip.name}</p>}</div>
      </div>

      {/* Summary Cards */}
      <div className="grid-3" style={{ marginBottom: 28 }}>
        <div className="glass-card" style={{ textAlign: 'center' }}>
          <FiDollarSign size={28} style={{ color: 'var(--accent-cyan)', marginBottom: 8 }} />
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>${total.toLocaleString()}</div>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Total Estimated</div>
        </div>
        <div className="glass-card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-violet)' }}>${budget.dailyAverage?.toLocaleString() || 0}</div>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Daily Average</div>
        </div>
        <div className="glass-card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-orange)' }}>5</div>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Categories</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 28, alignItems: 'start' }}>
        {/* Budget Form */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 20 }}>Cost Breakdown</h3>
          {['transport', 'accommodation', 'food', 'activities', 'miscellaneous'].map((field, i) => (
            <div key={field} className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS[i] }} />
                {field.charAt(0).toUpperCase() + field.slice(1)}
              </label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>$</span>
                <input type="number" min="0" value={budget[field]} onChange={e => setBudget({ ...budget, [field]: Number(e.target.value) })} style={{ paddingLeft: 30 }} />
              </div>
            </div>
          ))}
          <button onClick={handleSave} className="btn btn-primary" style={{ width: '100%', marginTop: 8 }}><FiSave /> Save Budget</button>
        </div>

        {/* Charts */}
        <div>
          {pieData.length > 0 && (
            <div className="glass-card" style={{ marginBottom: 20 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16 }}>Distribution</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => `$${v}`} contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
          {barData.length > 0 && (
            <div className="glass-card">
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16 }}>Comparison</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <Tooltip formatter={(v) => `$${v}`} contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {barData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
