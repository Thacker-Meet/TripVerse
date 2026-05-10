import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { FiCheckSquare, FiSquare, FiPlus, FiTrash2, FiRefreshCw, FiArrowLeft } from 'react-icons/fi';

const categoryEmoji = { clothes: '👕', toiletries: '🧴', electronics: '📱', documents: '📄', medicine: '💊', other: '📦' };

export default function ChecklistPage() {
  const { tripId } = useParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newItem, setNewItem] = useState('');
  const [newCat, setNewCat] = useState('other');
  const [filterCat, setFilterCat] = useState('all');

  useEffect(() => {
    API.get(`/checklist/trip/${tripId}`).then(r => setItems(r.data)).catch(console.error).finally(() => setLoading(false));
  }, [tripId]);

  const addItem = async () => {
    if (!newItem.trim()) return;
    try {
      const { data } = await API.post(`/checklist/trip/${tripId}`, { name: newItem, category: newCat });
      setItems([...items, data]);
      setNewItem('');
      toast.success('Item added');
    } catch (err) { toast.error('Failed to add'); }
  };

  const toggleItem = async (id) => {
    try {
      const { data } = await API.put(`/checklist/${id}`);
      setItems(items.map(i => i._id === id ? data : i));
    } catch (err) { toast.error('Failed to update'); }
  };

  const deleteItem = async (id) => {
    try {
      await API.delete(`/checklist/${id}`);
      setItems(items.filter(i => i._id !== id));
    } catch (err) { toast.error('Failed to delete'); }
  };

  const resetAll = async () => {
    try {
      const { data } = await API.delete(`/checklist/trip/${tripId}/reset`);
      setItems(data);
      toast.success('Checklist reset');
    } catch (err) { toast.error('Failed to reset'); }
  };

  const packed = items.filter(i => i.packed).length;
  const filtered = filterCat === 'all' ? items : items.filter(i => i.category === filterCat);
  const grouped = filtered.reduce((acc, item) => { (acc[item.category] = acc[item.category] || []).push(item); return acc; }, {});

  if (loading) return <div className="loader"><div className="spinner" /></div>;

  return (
    <div className="page-container animate-fadeIn">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
        <Link to={`/itinerary/${tripId}`} className="btn btn-secondary btn-sm"><FiArrowLeft /></Link>
        <div><h1 style={{ fontSize: '2rem', fontWeight: 800, background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-violet))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>📋 Packing Checklist</h1></div>
      </div>

      {/* Progress */}
      <div className="glass-card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
          <span style={{ fontWeight: 600 }}>{packed}/{items.length} packed</span>
          <span style={{ color: 'var(--text-muted)' }}>{items.length > 0 ? Math.round(packed / items.length * 100) : 0}%</span>
        </div>
        <div style={{ height: 8, background: 'var(--bg-card)', borderRadius: 4, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${items.length > 0 ? (packed / items.length * 100) : 0}%`, background: 'linear-gradient(90deg, var(--accent-cyan), var(--accent-emerald))', borderRadius: 4, transition: 'width 0.5s ease' }} />
        </div>
      </div>

      {/* Add Item */}
      <div className="glass-card" style={{ marginBottom: 24, padding: 20 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input placeholder="Add item..." value={newItem} onChange={e => setNewItem(e.target.value)} onKeyDown={e => e.key === 'Enter' && addItem()} style={{ flex: 2, minWidth: 180 }} />
          <select value={newCat} onChange={e => setNewCat(e.target.value)} style={{ flex: 1, minWidth: 120 }}>
            {Object.entries(categoryEmoji).map(([k, v]) => <option key={k} value={k}>{v} {k.charAt(0).toUpperCase() + k.slice(1)}</option>)}
          </select>
          <button onClick={addItem} className="btn btn-primary"><FiPlus /> Add</button>
        </div>
      </div>

      {/* Filter & Reset */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => setFilterCat('all')} className={`btn btn-sm ${filterCat === 'all' ? 'btn-primary' : 'btn-secondary'}`}>All</button>
          {Object.entries(categoryEmoji).map(([k, v]) => (
            <button key={k} onClick={() => setFilterCat(k)} className={`btn btn-sm ${filterCat === k ? 'btn-primary' : 'btn-secondary'}`}>{v}</button>
          ))}
        </div>
        {items.length > 0 && <button onClick={resetAll} className="btn btn-sm btn-secondary"><FiRefreshCw size={14} /> Reset</button>}
      </div>

      {/* Items by Category */}
      {Object.entries(grouped).map(([cat, catItems]) => (
        <div key={cat} style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 10 }}>{categoryEmoji[cat]} {cat.charAt(0).toUpperCase() + cat.slice(1)}</h3>
          {catItems.map(item => (
            <div key={item._id} className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 18px', marginBottom: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', flex: 1 }} onClick={() => toggleItem(item._id)}>
                {item.packed ? <FiCheckSquare size={20} style={{ color: 'var(--accent-emerald)' }} /> : <FiSquare size={20} style={{ color: 'var(--text-muted)' }} />}
                <span style={{ textDecoration: item.packed ? 'line-through' : 'none', color: item.packed ? 'var(--text-muted)' : 'var(--text-primary)' }}>{item.name}</span>
              </div>
              <button onClick={() => deleteItem(item._id)} style={{ background: 'none', color: 'var(--text-muted)', padding: 4 }}><FiTrash2 size={16} /></button>
            </div>
          ))}
        </div>
      ))}
      {items.length === 0 && <div className="empty-state"><h3>No items yet</h3><p>Add items to your packing list</p></div>}
    </div>
  );
}
