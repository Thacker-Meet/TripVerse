import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { FiCalendar, FiMapPin, FiDollarSign, FiClock, FiEdit2, FiShare2 } from 'react-icons/fi';

export default function ItineraryViewPage() {
  const { id } = useParams();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get(`/trips/${id}`).then(r => setTrip(r.data)).catch(() => toast.error('Failed to load')).finally(() => setLoading(false));
  }, [id]);

  const handleShare = async () => {
    try {
      const { data } = await API.post(`/share/trip/${id}`);
      const url = `${window.location.origin}/shared/${data.shareToken}`;
      navigator.clipboard.writeText(url);
      toast.success('Share link copied!');
    } catch (err) { toast.error('Failed to create share link'); }
  };

  if (loading) return <div className="loader"><div className="spinner" /></div>;
  if (!trip) return <div className="empty-state"><h3>Trip not found</h3></div>;

  const stops = (trip.stops || []).sort((a, b) => a.order - b.order);
  const totalDays = Math.max(1, Math.ceil((new Date(trip.endDate) - new Date(trip.startDate)) / (1000 * 60 * 60 * 24)));

  return (
    <div className="page-container animate-fadeIn">
      {/* Header */}
      <div style={{ background: trip.coverPhoto ? `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.8)), url(${trip.coverPhoto}) center/cover` : 'linear-gradient(135deg, rgba(6,182,212,0.2), rgba(139,92,246,0.2))', borderRadius: 'var(--radius-lg)', padding: '40px 36px', marginBottom: 32, border: '1px solid var(--border-color)' }}>
        <span className={`badge badge-${trip.status === 'active' ? 'emerald' : 'cyan'}`} style={{ marginBottom: 12 }}>{trip.status}</span>
        <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: 8 }}>{trip.name}</h1>
        {trip.description && <p style={{ color: 'var(--text-secondary)', marginBottom: 16, maxWidth: 600 }}>{trip.description}</p>}
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><FiCalendar />{new Date(trip.startDate).toLocaleDateString()} → {new Date(trip.endDate).toLocaleDateString()}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><FiClock />{totalDays} days</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><FiMapPin />{stops.length} stops</span>
          {trip.totalBudget > 0 && <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><FiDollarSign />${trip.totalBudget.toLocaleString()}</span>}
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
          <Link to={`/itinerary-builder/${id}`} className="btn btn-primary btn-sm"><FiEdit2 size={14} /> Edit</Link>
          <button onClick={handleShare} className="btn btn-secondary btn-sm"><FiShare2 size={14} /> Share</button>
          <Link to={`/budget/${id}`} className="btn btn-secondary btn-sm">💰 Budget</Link>
          <Link to={`/checklist/${id}`} className="btn btn-secondary btn-sm">📋 Checklist</Link>
          <Link to={`/notes/${id}`} className="btn btn-secondary btn-sm">📝 Notes</Link>
        </div>
      </div>

      {/* Timeline */}
      {stops.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: 48 }}>
          <h3 style={{ color: 'var(--text-secondary)' }}>No stops in this itinerary</h3>
          <Link to={`/itinerary-builder/${id}`} className="btn btn-primary" style={{ marginTop: 16 }}>Add Stops</Link>
        </div>
      ) : (
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: 20 }}>Trip Timeline</h2>
          <div style={{ position: 'relative', paddingLeft: 40 }}>
            <div style={{ position: 'absolute', left: 15, top: 0, bottom: 0, width: 2, background: 'linear-gradient(to bottom, var(--accent-cyan), var(--accent-violet), var(--accent-orange))' }} />
            {stops.map((stop, i) => {
              const days = Math.ceil((new Date(stop.departureDate) - new Date(stop.arrivalDate)) / (1000 * 60 * 60 * 24));
              return (
                <div key={stop._id} style={{ marginBottom: 24, position: 'relative' }}>
                  <div style={{ position: 'absolute', left: -48, top: 8, width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-violet))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: '0.8rem' }}>{i + 1}</div>
                  <div className="glass-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                      <div>
                        <h3 style={{ fontSize: '1.3rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}><FiMapPin style={{ color: 'var(--accent-cyan)' }} />{stop.cityName}</h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>{new Date(stop.arrivalDate).toLocaleDateString()} → {new Date(stop.departureDate).toLocaleDateString()} • {days} days</p>
                      </div>
                    </div>
                    {stop.activities?.length > 0 && (
                      <div style={{ marginTop: 16 }}>
                        <h4 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 10 }}>Activities</h4>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                          {stop.activities.map(act => (
                            <div key={act._id} style={{ background: 'var(--bg-card-hover)', padding: '8px 14px', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                              <span>{act.name}</span>
                              {act.cost > 0 && <span style={{ color: 'var(--accent-emerald)', fontWeight: 600 }}>${act.cost}</span>}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
