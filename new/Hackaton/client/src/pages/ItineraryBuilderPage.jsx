import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { FiPlusCircle, FiTrash2, FiCalendar, FiMapPin, FiArrowUp, FiArrowDown, FiSave, FiEye } from 'react-icons/fi';

export default function ItineraryBuilderPage() {
  const { id } = useParams();
  const [trip, setTrip] = useState(null);
  const [stops, setStops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddStop, setShowAddStop] = useState(false);
  const [newStop, setNewStop] = useState({ cityName: '', arrivalDate: '', departureDate: '' });
  const [cities, setCities] = useState([]);
  const [citySearch, setCitySearch] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await API.get(`/trips/${id}`);
        setTrip(data);
        setStops((data.stops || []).sort((a, b) => a.order - b.order));
      } catch (err) { toast.error('Failed to load trip'); }
      finally { setLoading(false); }
    };
    fetch();
  }, [id]);

  useEffect(() => {
    if (citySearch.length > 1) {
      API.get(`/cities?search=${citySearch}`).then(r => setCities(r.data.slice(0, 5))).catch(() => {});
    } else { setCities([]); }
  }, [citySearch]);

  // Helper to format date as YYYY-MM-DD for input min/max
  const formatDateForInput = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toISOString().split('T')[0];
  };

  const tripStartStr = trip ? formatDateForInput(trip.startDate) : '';
  const tripEndStr = trip ? formatDateForInput(trip.endDate) : '';

  const addStop = async () => {
    if (!newStop.cityName || !newStop.arrivalDate || !newStop.departureDate) return toast.error('Fill all fields');
    // Validate dates are within trip range
    if (trip) {
      const arrival = new Date(newStop.arrivalDate);
      const departure = new Date(newStop.departureDate);
      const tripStart = new Date(trip.startDate);
      const tripEnd = new Date(trip.endDate);
      if (arrival < tripStart || arrival > tripEnd) return toast.error(`Arrival date must be between ${tripStartStr} and ${tripEndStr}`);
      if (departure < tripStart || departure > tripEnd) return toast.error(`Departure date must be between ${tripStartStr} and ${tripEndStr}`);
      if (departure < arrival) return toast.error('Departure date must be on or after arrival date');
    }
    try {
      const { data } = await API.post('/stops', { tripId: id, ...newStop, order: stops.length });
      setStops([...stops, data]);
      setNewStop({ cityName: '', arrivalDate: '', departureDate: '' });
      setShowAddStop(false);
      setCitySearch('');
      toast.success('Stop added!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to add stop'); }
  };

  const removeStop = async (stopId) => {
    try {
      await API.delete(`/stops/${stopId}`);
      setStops(stops.filter(s => s._id !== stopId));
      toast.success('Stop removed');
    } catch (err) { toast.error('Failed to remove stop'); }
  };

  const moveStop = async (index, direction) => {
    const newStops = [...stops];
    const target = index + direction;
    if (target < 0 || target >= newStops.length) return;
    [newStops[index], newStops[target]] = [newStops[target], newStops[index]];
    newStops.forEach((s, i) => s.order = i);
    setStops(newStops);
    try {
      await API.put('/stops/reorder', { stops: newStops.map(s => ({ id: s._id, order: s.order })) });
    } catch (err) { console.error(err); }
  };

  if (loading) return <div className="loader"><div className="spinner" /></div>;
  if (!trip) return <div className="empty-state"><h3>Trip not found</h3></div>;

  return (
    <div className="page-container animate-fadeIn">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16, marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-violet))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Itinerary Builder</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem' }}>{trip.name}</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 4 }}>
            <FiCalendar style={{ marginRight: 4 }} />{new Date(trip.startDate).toLocaleDateString()} → {new Date(trip.endDate).toLocaleDateString()}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to={`/itinerary/${id}`} className="btn btn-secondary"><FiEye size={16} /> View</Link>
          <button onClick={() => setShowAddStop(true)} className="btn btn-primary"><FiPlusCircle size={16} /> Add Stop</button>
        </div>
      </div>

      {/* Add Stop Modal */}
      {showAddStop && (
        <div className="modal-overlay" onClick={() => setShowAddStop(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: 24 }}>Add City Stop</h3>
            <div className="form-group">
              <label>City Name</label>
              <input placeholder="Search for a city..." value={citySearch || newStop.cityName} onChange={e => { setCitySearch(e.target.value); setNewStop({ ...newStop, cityName: e.target.value }); }} />
              {cities.length > 0 && (
                <div style={{ marginTop: 8, background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', maxHeight: 180, overflow: 'auto' }}>
                  {cities.map(c => (
                    <div key={c._id} onClick={() => { setNewStop({ ...newStop, cityName: c.name, city: c._id }); setCitySearch(''); setCities([]); }} style={{ padding: '10px 14px', cursor: 'pointer', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontWeight: 600 }}>{c.name}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{c.country}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group"><label>Arrival Date</label><input type="date" value={newStop.arrivalDate} min={tripStartStr} max={tripEndStr} onChange={e => setNewStop({ ...newStop, arrivalDate: e.target.value })} /></div>
              <div className="form-group"><label>Departure Date</label><input type="date" value={newStop.departureDate} min={newStop.arrivalDate || tripStartStr} max={tripEndStr} onChange={e => setNewStop({ ...newStop, departureDate: e.target.value })} /></div>
            </div>
            {tripStartStr && tripEndStr && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 4 }}>
                📅 Dates must be within your trip: {new Date(trip.startDate).toLocaleDateString()} → {new Date(trip.endDate).toLocaleDateString()}
              </p>
            )}
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button onClick={() => setShowAddStop(false)} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
              <button onClick={addStop} className="btn btn-primary" style={{ flex: 1 }}><FiSave /> Add Stop</button>
            </div>
          </div>
        </div>
      )}

      {/* Stops Timeline */}
      {stops.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: 60 }}>
          <FiMapPin size={48} style={{ color: 'var(--text-muted)', marginBottom: 16 }} />
          <h3 style={{ color: 'var(--text-secondary)', marginBottom: 8 }}>No stops added yet</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>Add city stops to build your itinerary</p>
          <button onClick={() => setShowAddStop(true)} className="btn btn-primary"><FiPlusCircle /> Add First Stop</button>
        </div>
      ) : (
        <div style={{ position: 'relative', paddingLeft: 40 }}>
          <div style={{ position: 'absolute', left: 15, top: 0, bottom: 0, width: 2, background: 'linear-gradient(to bottom, var(--accent-cyan), var(--accent-violet))' }} />
          {stops.map((stop, i) => (
            <div key={stop._id} className="glass-card" style={{ marginBottom: 16, marginLeft: 0, position: 'relative', animation: `slideIn 0.3s ease ${i * 0.1}s forwards`, opacity: 0 }}>
              <div style={{ position: 'absolute', left: -48, top: 24, width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-violet))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: '0.8rem' }}>{i + 1}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <FiMapPin style={{ color: 'var(--accent-cyan)' }} /> {stop.cityName}
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
                    {new Date(stop.arrivalDate).toLocaleDateString()} → {new Date(stop.departureDate).toLocaleDateString()}
                  </p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 2 }}>
                    {Math.ceil((new Date(stop.departureDate) - new Date(stop.arrivalDate)) / (1000 * 60 * 60 * 24))} days
                    {stop.activities?.length > 0 && ` • ${stop.activities.length} activities`}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => moveStop(i, -1)} className="btn btn-secondary btn-sm" style={{ padding: '6px 8px' }} disabled={i === 0}><FiArrowUp size={14} /></button>
                  <button onClick={() => moveStop(i, 1)} className="btn btn-secondary btn-sm" style={{ padding: '6px 8px' }} disabled={i === stops.length - 1}><FiArrowDown size={14} /></button>
                  <button onClick={() => removeStop(stop._id)} className="btn btn-danger btn-sm" style={{ padding: '6px 8px' }}><FiTrash2 size={14} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Links */}
      {stops.length > 0 && (
        <div className="grid-3" style={{ marginTop: 28 }}>
          <Link to={`/budget/${id}`} className="glass-card" style={{ textAlign: 'center', textDecoration: 'none', color: 'inherit', padding: 20 }}>💰 Manage Budget</Link>
          <Link to={`/checklist/${id}`} className="glass-card" style={{ textAlign: 'center', textDecoration: 'none', color: 'inherit', padding: 20 }}>📋 Packing List</Link>
          <Link to={`/notes/${id}`} className="glass-card" style={{ textAlign: 'center', textDecoration: 'none', color: 'inherit', padding: 20 }}>📝 Trip Notes</Link>
        </div>
      )}
    </div>
  );
}
