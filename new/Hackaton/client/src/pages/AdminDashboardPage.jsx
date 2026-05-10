import { useState, useEffect } from 'react';
import API from '../api/axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { FiUsers, FiMap, FiGlobe, FiTrendingUp, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [trends, setTrends] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    const fetch = async () => {
      try {
        const [sRes, tRes, uRes] = await Promise.all([
          API.get('/admin/stats'), API.get('/admin/trends'), API.get('/admin/users')
        ]);
        setStats(sRes.data); setTrends(tRes.data); setUsers(uRes.data);
      } catch (err) { toast.error('Failed to load admin data'); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try { await API.delete(`/admin/users/${id}`); setUsers(users.filter(u => u._id !== id)); toast.success('User removed'); } catch { toast.error('Failed'); }
  };

  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  if (loading) return <div className="loader"><div className="spinner" /></div>;

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header"><h1>📊 Admin Dashboard</h1><p>Platform analytics and management</p></div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 28 }}>
        {['overview', 'trends', 'users'].map(t => (
          <button key={t} onClick={() => setTab(t)} className={`btn btn-sm ${tab === t ? 'btn-primary' : 'btn-secondary'}`}>{t.charAt(0).toUpperCase() + t.slice(1)}</button>
        ))}
      </div>

      {tab === 'overview' && stats && (
        <>
          <div className="grid-4" style={{ marginBottom: 28 }}>
            {[
              { label: 'Total Users', value: stats.totalUsers, icon: FiUsers, color: 'var(--accent-cyan)' },
              { label: 'Total Trips', value: stats.totalTrips, icon: FiMap, color: 'var(--accent-violet)' },
              { label: 'Active Trips', value: stats.activeTrips, icon: FiTrendingUp, color: 'var(--accent-orange)' },
              { label: 'Cities', value: stats.totalCities, icon: FiGlobe, color: 'var(--accent-emerald)' },
            ].map((s, i) => (
              <div key={i} className="glass-card" style={{ textAlign: 'center' }}>
                <s.icon size={28} style={{ color: s.color, marginBottom: 8 }} />
                <div style={{ fontSize: '2rem', fontWeight: 800, color: s.color }}>{s.value}</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{s.label}</div>
              </div>
            ))}
          </div>

          <div className="grid-2">
            <div className="glass-card">
              <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Recent Users</h3>
              {stats.recentUsers?.map(u => (
                <div key={u._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border-color)' }}>
                  <span style={{ fontWeight: 600 }}>{u.name}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{new Date(u.createdAt).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
            <div className="glass-card">
              <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Recent Trips</h3>
              {stats.recentTrips?.map(t => (
                <div key={t._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border-color)' }}>
                  <span style={{ fontWeight: 600 }}>{t.name}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{t.user?.name}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {tab === 'trends' && trends && (
        <div className="grid-2">
          <div className="glass-card">
            <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Trips by Month</h3>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={trends.tripsByMonth?.map(t => ({ month: months[t._id - 1] || t._id, count: t.count }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                <Line type="monotone" dataKey="count" stroke="#06b6d4" strokeWidth={2} dot={{ fill: '#06b6d4' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="glass-card">
            <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Popular Cities</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={trends.popularCities?.slice(0, 8)}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="_id" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                <Bar dataKey="count" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="glass-card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                {['Name', 'Email', 'Joined', 'Admin', 'Actions'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 16px', color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>{u.name}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-secondary)' }}>{u.email}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td style={{ padding: '12px 16px' }}>{u.isAdmin ? <span className="badge badge-orange">Admin</span> : <span className="badge badge-cyan">User</span>}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <button onClick={() => deleteUser(u._id)} className="btn btn-danger btn-sm" style={{ padding: '4px 10px' }}><FiTrash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
