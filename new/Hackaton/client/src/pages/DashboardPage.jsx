import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import { FiPlusCircle, FiMap, FiDollarSign, FiTrendingUp, FiCalendar, FiMapPin } from 'react-icons/fi';

export default function DashboardPage() {
  const { user } = useAuth();
  const [trips, setTrips] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tripsRes, citiesRes] = await Promise.all([
          API.get('/trips'),
          API.get('/cities?limit=6')
        ]);
        setTrips(tripsRes.data);
        setCities(citiesRes.data.slice(0, 6));
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const totalBudget = trips.reduce((sum, t) => sum + (t.totalBudget || 0), 0);
  const activeTrips = trips.filter(t => t.status === 'active').length;

  if (loading) return <div className="loader"><div className="spinner" /></div>;

  return (
    <div className="page-container animate-fadeIn">
      {/* Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(6,182,212,0.2), rgba(139,92,246,0.2))',
        borderRadius: 'var(--radius-lg)', padding: '40px 36px', marginBottom: 32,
        border: '1px solid var(--border-color)', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -50, right: -50, width: 200, height: 200, background: 'radial-gradient(circle, rgba(6,182,212,0.2), transparent)', borderRadius: '50%' }} />
        <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 8 }}>
          Welcome back, <span style={{ background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-violet))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{user?.name || 'Traveler'}</span>! 🌍
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: 24 }}>Ready to plan your next adventure?</p>
        <Link to="/create-trip" className="btn btn-orange" style={{ fontSize: '1rem', padding: '14px 28px' }}>
          <FiPlusCircle size={20} /> Plan New Trip
        </Link>
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: 32 }}>
        {[
          { label: 'Total Trips', value: trips.length, icon: FiMap, color: 'var(--accent-cyan)' },
          { label: 'Active Trips', value: activeTrips, icon: FiCalendar, color: 'var(--accent-violet)' },
          { label: 'Cities Visited', value: trips.reduce((s, t) => s + (t.stops?.length || 0), 0), icon: FiMapPin, color: 'var(--accent-orange)' },
          { label: 'Total Budget', value: `$${totalBudget.toLocaleString()}`, icon: FiDollarSign, color: 'var(--accent-emerald)' },
        ].map((stat, i) => (
          <div key={i} className="glass-card" style={{ textAlign: 'center', padding: '24px 16px' }}>
            <stat.icon size={28} style={{ color: stat.color, marginBottom: 12 }} />
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: stat.color }}>{stat.value}</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: 4 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Recent Trips */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Recent Trips</h2>
          <Link to="/trips" style={{ fontSize: '0.9rem', fontWeight: 600 }}>View All →</Link>
        </div>
        {trips.length === 0 ? (
          <div className="glass-card" style={{ textAlign: 'center', padding: 48 }}>
            <FiMap size={48} style={{ color: 'var(--text-muted)', marginBottom: 16 }} />
            <h3 style={{ color: 'var(--text-secondary)', marginBottom: 8 }}>No trips yet</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>Start planning your first adventure!</p>
            <Link to="/create-trip" className="btn btn-primary">Create Your First Trip</Link>
          </div>
        ) : (
          <div className="grid-3">
            {trips.slice(0, 3).map(trip => (
              <Link key={trip._id} to={`/itinerary/${trip._id}`} className="glass-card" style={{ textDecoration: 'none', color: 'inherit', padding: 0, overflow: 'hidden' }}>
                <div style={{
                  height: 140, background: trip.coverPhoto ? `url(${trip.coverPhoto}) center/cover` : 'linear-gradient(135deg, rgba(6,182,212,0.3), rgba(139,92,246,0.3))',
                  display: 'flex', alignItems: 'flex-end', padding: 16,
                }}>
                  <span className={`badge badge-${trip.status === 'active' ? 'emerald' : trip.status === 'completed' ? 'violet' : 'cyan'}`}>{trip.status}</span>
                </div>
                <div style={{ padding: '16px 20px' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 6 }}>{trip.name}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <FiCalendar size={14} />
                    {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                  </p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 4 }}>
                    {trip.stops?.length || 0} stops • ${trip.totalBudget?.toLocaleString() || 0}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Popular Cities */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Popular Destinations</h2>
          <Link to="/cities" style={{ fontSize: '0.9rem', fontWeight: 600 }}>Explore All →</Link>
        </div>
        <div className="grid-3">
          {cities.map(city => (
            <div key={city._id} className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ height: 120, background: city.image ? `url(${city.image}) center/cover` : 'linear-gradient(135deg, rgba(139,92,246,0.3), rgba(249,115,22,0.3))' }} />
              <div style={{ padding: '14px 18px' }}>
                <h4 style={{ fontWeight: 700 }}>{city.name}</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{city.country}</p>
                <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                  {city.tags?.slice(0, 3).map(tag => (
                    <span key={tag} className="badge badge-cyan">{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
