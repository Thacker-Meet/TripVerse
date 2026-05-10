import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { FiCalendar, FiFileText, FiImage, FiSave } from 'react-icons/fi';

export default function CreateTripPage() {
  const [form, setForm] = useState({ name: '', description: '', startDate: '', endDate: '', coverPhoto: '', status: 'draft' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.startDate || !form.endDate) return toast.error('Please fill required fields');
    if (new Date(form.endDate) < new Date(form.startDate)) return toast.error('End date must be after start date');
    setLoading(true);
    try {
      const { data } = await API.post('/trips', form);
      toast.success('Trip created!');
      navigate(`/itinerary-builder/${data._id}`);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to create trip'); }
    finally { setLoading(false); }
  };

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header"><h1>Create New Trip</h1><p>Start planning your next adventure</p></div>
      <div className="glass-card" style={{ maxWidth: 650, margin: '0 auto' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label><FiFileText style={{ marginRight: 6 }} />Trip Name *</label>
            <input id="trip-name" name="name" placeholder="e.g. European Summer 2025" value={form.name} onChange={handleChange} required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group">
              <label><FiCalendar style={{ marginRight: 6 }} />Start Date *</label>
              <input id="trip-start" name="startDate" type="date" value={form.startDate} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label><FiCalendar style={{ marginRight: 6 }} />End Date *</label>
              <input id="trip-end" name="endDate" type="date" value={form.endDate} onChange={handleChange} required />
            </div>
          </div>
          <div className="form-group">
            <label><FiFileText style={{ marginRight: 6 }} />Description</label>
            <textarea id="trip-desc" name="description" rows={4} placeholder="Describe your trip..." value={form.description} onChange={handleChange} style={{ resize: 'vertical' }} />
          </div>
          <div className="form-group">
            <label><FiImage style={{ marginRight: 6 }} />Cover Photo URL (optional)</label>
            <input id="trip-cover" name="coverPhoto" placeholder="https://example.com/photo.jpg" value={form.coverPhoto} onChange={handleChange} />
            {form.coverPhoto && <img src={form.coverPhoto} alt="Preview" style={{ marginTop: 12, width: '100%', height: 180, objectFit: 'cover', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }} />}
          </div>
          <div className="form-group">
            <label>Status</label>
            <select name="status" value={form.status} onChange={handleChange}>
              <option value="draft">Draft</option>
              <option value="active">Active</option>
            </select>
          </div>
          <button id="trip-submit" type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', padding: 14, fontSize: '1rem', marginTop: 8 }}>
            <FiSave size={18} /> {loading ? 'Creating...' : 'Create Trip'}
          </button>
        </form>
      </div>
    </div>
  );
}
