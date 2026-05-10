import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import API from '../api/axios';
import { FiCalendar, FiMapPin, FiClock, FiCopy, FiShare2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function SharedItineraryPage() {
  const { token } = useParams();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    API.get(`/share/public/${token}`)
      .then(r => setTrip(r.data))
      .catch(err => setError(err.response?.data?.message || 'Trip not found'))
      .finally(() => setLoading(false));
  }, [token]);

  const copyLink = () => { navigator.clipboard.writeText(window.location.href); toast.success('Link copied!'); };

  if (loading) return <div className="loader"><div className="spinner" /></div>;
  if (error) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}><span style={{ fontSize: '4rem' }}>🔗</span><h2>{error}</h2></div>;

  const stops = (trip.stops || []).sort((a, b) => a.order - b.order);
  const totalDays = Math.max(1, Math.ceil((new Date(trip.endDate) - new Date(trip.startDate)) / (1000 * 60 * 60 * 24)));

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '24px 20px' }} className="animate-fadeIn">
      <div style={{ textAlign: 'center', marginBottom: 36 }}>
        <span style={{ fontSize: '2.5rem' }}>✈️</span>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, marginTop: 8, background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-violet))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Shared Itinerary</h1>
        {trip.user && <p style={{ color: 'var(--text-secondary)', marginTop: 4 }}>by {trip.user.name}</p>}
      </div>

      <div className="glass-card" style={{ marginBottom: 28, textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 8 }}>{trip.name}</h2>
        {trip.description && <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>{trip.description}</p>}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 24, flexWrap: 'wrap', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><FiCalendar />{new Date(trip.startDate).toLocaleDateString()} → {new Date(trip.endDate).toLocaleDateString()}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><FiClock />{totalDays} days</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><FiMapPin />{stops.length} stops</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 20 }}>
          <button onClick={copyLink} className="btn btn-primary btn-sm"><FiCopy size={14} /> Copy Link</button>
          <button onClick={() => { if (navigator.share) navigator.share({ title: trip.name, url: window.location.href }); }} className="btn btn-secondary btn-sm"><FiShare2 size={14} /> Share</button>
        </div>
      </div>

      {stops.map((stop, i) => (
        <div key={stop._id} style={{ position: 'relative', paddingLeft: 40, marginBottom: 20 }}>
          <div style={{ position: 'absolute', left: 0, top: 8, width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-violet))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: '0.8rem' }}>{i + 1}</div>
          <div className="glass-card">
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}><FiMapPin style={{ color: 'var(--accent-cyan)' }} />{stop.cityName}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>{new Date(stop.arrivalDate).toLocaleDateString()} → {new Date(stop.departureDate).toLocaleDateString()}</p>
            {stop.activities?.length > 0 && (
              <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {stop.activities.map(act => (
                  <span key={act._id} style={{ background: 'var(--bg-card-hover)', padding: '6px 12px', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}>{act.name} {act.cost > 0 && `• $${act.cost}`}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
