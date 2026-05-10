import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiArrowLeft, FiSave, FiX } from 'react-icons/fi';

const typeEmoji = { general: '📝', hotel: '🏨', contact: '📞', reminder: '⏰', food: '🍽️', transport: '🚗' };

export default function NotesPage() {
  const { tripId } = useParams();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: '', content: '', type: 'general', day: '' });
  const [filterType, setFilterType] = useState('');

  useEffect(() => {
    const params = filterType ? `?type=${filterType}` : '';
    API.get(`/notes/trip/${tripId}${params}`).then(r => setNotes(r.data)).catch(console.error).finally(() => setLoading(false));
  }, [tripId, filterType]);

  const handleSave = async () => {
    if (!form.content) return toast.error('Note content is required');
    try {
      if (editing) {
        const { data } = await API.put(`/notes/${editing}`, form);
        setNotes(notes.map(n => n._id === editing ? data : n));
        toast.success('Note updated');
      } else {
        const { data } = await API.post(`/notes/trip/${tripId}`, form);
        setNotes([data, ...notes]);
        toast.success('Note added');
      }
      resetForm();
    } catch (err) { toast.error('Failed to save'); }
  };

  const handleDelete = async (id) => {
    try { await API.delete(`/notes/${id}`); setNotes(notes.filter(n => n._id !== id)); toast.success('Note deleted'); } catch { toast.error('Failed'); }
  };

  const startEdit = (note) => { setForm({ title: note.title, content: note.content, type: note.type, day: note.day || '' }); setEditing(note._id); setShowForm(true); };
  const resetForm = () => { setForm({ title: '', content: '', type: 'general', day: '' }); setEditing(null); setShowForm(false); };

  if (loading) return <div className="loader"><div className="spinner" /></div>;

  return (
    <div className="page-container animate-fadeIn">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Link to={`/itinerary/${tripId}`} className="btn btn-secondary btn-sm"><FiArrowLeft /></Link>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-violet))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>📝 Trip Notes</h1>
        </div>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="btn btn-primary"><FiPlus /> New Note</button>
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 24, flexWrap: 'wrap' }}>
        <button onClick={() => setFilterType('')} className={`btn btn-sm ${!filterType ? 'btn-primary' : 'btn-secondary'}`}>All</button>
        {Object.entries(typeEmoji).map(([k, v]) => (
          <button key={k} onClick={() => setFilterType(k)} className={`btn btn-sm ${filterType === k ? 'btn-primary' : 'btn-secondary'}`}>{v} {k}</button>
        ))}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={resetForm}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 550 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3 style={{ fontWeight: 700 }}>{editing ? 'Edit Note' : 'New Note'}</h3>
              <button onClick={resetForm} style={{ background: 'none', color: 'var(--text-muted)' }}><FiX size={20} /></button>
            </div>
            <div className="form-group"><label>Title</label><input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Note title..." /></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group"><label>Type</label>
                <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                  {Object.entries(typeEmoji).map(([k, v]) => <option key={k} value={k}>{v} {k}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Day #</label><input type="number" min="1" value={form.day} onChange={e => setForm({ ...form, day: e.target.value })} placeholder="Optional" /></div>
            </div>
            <div className="form-group"><label>Content *</label><textarea rows={5} value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} placeholder="Write your note..." style={{ resize: 'vertical' }} /></div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={resetForm} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
              <button onClick={handleSave} className="btn btn-primary" style={{ flex: 1 }}><FiSave /> {editing ? 'Update' : 'Save'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Notes Grid */}
      {notes.length === 0 ? (
        <div className="empty-state"><h3>No notes yet</h3><p>Add notes for hotel info, reminders, and more</p></div>
      ) : (
        <div className="grid-2">
          {notes.map(note => (
            <div key={note._id} className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: '1.3rem' }}>{typeEmoji[note.type] || '📝'}</span>
                  <div>
                    <h3 style={{ fontWeight: 700, fontSize: '1.05rem' }}>{note.title || 'Untitled'}</h3>
                    <div style={{ display: 'flex', gap: 8, marginTop: 2 }}>
                      <span className="badge badge-violet">{note.type}</span>
                      {note.day && <span className="badge badge-cyan">Day {note.day}</span>}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => startEdit(note)} style={{ background: 'none', color: 'var(--accent-cyan)', padding: 4 }}><FiEdit2 size={16} /></button>
                  <button onClick={() => handleDelete(note._id)} style={{ background: 'none', color: 'var(--accent-rose)', padding: 4 }}><FiTrash2 size={16} /></button>
                </div>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{note.content}</p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: 12 }}>{new Date(note.createdAt).toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
