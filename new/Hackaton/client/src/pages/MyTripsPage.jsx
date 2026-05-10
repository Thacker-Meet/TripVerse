import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { FiMap, FiCalendar, FiEdit2, FiTrash2, FiEye, FiSearch, FiPlusCircle, FiMapPin } from 'react-icons/fi';

export default function MyTripsPage() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    API.get('/trips').then(res => setTrips(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this trip? This cannot be undone.')) return;
    try {
      await API.delete(`/trips/${id}`);
      setTrips(trips.filter(t => t._id !== id));
      toast.success('Trip deleted');
    } catch (err) { toast.error('Failed to delete'); }
  };

  const filtered = trips.filter(t => {
    const matchSearch = t.name.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || t.status === filter;
    return matchSearch && matchFilter;
  });

  if (loading) return <div className="loader"><div className="spinner" /></div>;

  return (
    <div className="page-container animate-fadeIn">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 28 }}>
        <div><h1 style={{ fontSize: '2rem', fontWeight: 800, background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-violet))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>My Trips</h1><p style={{ color: 'var(--text-secondary)' }}>{trips.length} total trips</p></div>
        <Link to="/create-trip" className="btn btn-primary"><FiPlusCircle /> New Trip</Link>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <FiSearch style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input placeholder="Search trips..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 42 }} />
        </div>
        <select value={filter} onChange={e => setFilter(e.target.value)} style={{ width: 'auto', minWidth: 140 }}>
          <option value="all">All Status</option>
          <option value="draft">Draft</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state"><FiMap size={48} /><h3>No trips found</h3><p>Create your first trip to get started!</p></div>
      ) : (
        <div className="grid-3">
          {filtered.map(trip => (
            <div key={trip._id} className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ height: 150, background: trip.coverPhoto ? `url(${trip.coverPhoto}) center/cover` : 'linear-gradient(135deg, rgba(6,182,212,0.3), rgba(139,92,246,0.3))', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', padding: 14 }}>
                <span className={`badge badge-${trip.status === 'active' ? 'emerald' : trip.status === 'completed' ? 'violet' : 'cyan'}`}>{trip.status}</span>
              </div>
              <div style={{ padding: '16px 20px' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: 8 }}>{trip.name}</h3>
                {trip.description && <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 10, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{trip.description}</p>}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: 14 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><FiCalendar size={13} />{new Date(trip.startDate).toLocaleDateString()}</span>
                  <span>→</span>
                  <span>{new Date(trip.endDate).toLocaleDateString()}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 16 }}>
                  <FiMapPin size={14} /> {trip.stops?.length || 0} stops
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Link to={`/itinerary/${trip._id}`} className="btn btn-primary btn-sm" style={{ flex: 1 }}><FiEye size={14} /> View</Link>
                  <Link to={`/itinerary-builder/${trip._id}`} className="btn btn-secondary btn-sm" style={{ flex: 1 }}><FiEdit2 size={14} /> Edit</Link>
                  <button onClick={() => handleDelete(trip._id)} className="btn btn-danger btn-sm" style={{ padding: '8px 12px' }}><FiTrash2 size={14} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
