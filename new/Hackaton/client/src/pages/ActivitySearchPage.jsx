import { useState, useEffect } from 'react';
import API from '../api/axios';
import { FiSearch, FiDollarSign, FiClock, FiTag } from 'react-icons/fi';

export default function ActivitySearchPage() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [maxCost, setMaxCost] = useState('');

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (type) params.set('type', type);
    if (maxCost) params.set('maxCost', maxCost);
    API.get(`/activities?${params}`).then(r => setActivities(r.data)).catch(console.error).finally(() => setLoading(false));
  }, [search, type, maxCost]);

  const types = ['sightseeing', 'food', 'adventure', 'culture', 'shopping', 'nightlife', 'nature', 'relaxation'];
  const typeEmoji = { sightseeing: '👁️', food: '🍽️', adventure: '🏔️', culture: '🎭', shopping: '🛍️', nightlife: '🌙', nature: '🌿', relaxation: '🧘' };

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header"><h1>🎯 Discover Activities</h1><p>Find things to do at your destinations</p></div>

      <div className="glass-card" style={{ marginBottom: 28, padding: 20 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 2, minWidth: 200 }}>
            <FiSearch style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input placeholder="Search activities..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 42 }} />
          </div>
          <select value={type} onChange={e => setType(e.target.value)} style={{ flex: 1, minWidth: 140 }}>
            <option value="">All Types</option>
            {types.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
          </select>
          <select value={maxCost} onChange={e => setMaxCost(e.target.value)} style={{ flex: 1, minWidth: 140 }}>
            <option value="">Any Price</option>
            <option value="10">Under $10</option>
            <option value="25">Under $25</option>
            <option value="50">Under $50</option>
            <option value="100">Under $100</option>
          </select>
        </div>
      </div>

      {loading ? <div className="loader"><div className="spinner" /></div> : activities.length === 0 ? (
        <div className="empty-state"><h3>No activities found</h3></div>
      ) : (
        <div className="grid-3">
          {activities.map(act => (
            <div key={act._id} className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <span style={{ fontSize: '2rem' }}>{typeEmoji[act.type] || '✨'}</span>
                <span className="badge badge-orange"><FiDollarSign size={12} />${act.cost}</span>
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 6 }}>{act.name}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 10, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{act.description}</p>
              <div style={{ display: 'flex', gap: 12, color: 'var(--text-muted)', fontSize: '0.8rem', flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><FiClock size={12} />{act.duration}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><FiTag size={12} />{act.type}</span>
                {act.cityName && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>📍{act.cityName}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
