import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiLock, FiSave, FiTrash2, FiGlobe } from 'react-icons/fi';

export default function ProfilePage() {
  const { user, updateUser, logout } = useAuth();
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '', avatar: user?.avatar || '', language: user?.language || 'en' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [saving, setSaving] = useState(false);

  const saveProfile = async () => {
    setSaving(true);
    try {
      const { data } = await API.put('/users/profile', profile);
      updateUser(data.user);
      toast.success('Profile updated');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const changePassword = async () => {
    if (passwords.newPassword !== passwords.confirm) return toast.error('Passwords do not match');
    if (passwords.newPassword.length < 6) return toast.error('Min 6 characters');
    try {
      await API.put('/users/password', passwords);
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
      toast.success('Password changed');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const deleteAccount = async () => {
    if (!window.confirm('Are you sure? This action cannot be undone.')) return;
    try { await API.delete('/users/account'); logout(); } catch { toast.error('Failed'); }
  };

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header"><h1>👤 Profile & Settings</h1><p>Manage your account</p></div>

      <div style={{ maxWidth: 600, margin: '0 auto' }}>
        {/* Profile Section */}
        <div className="glass-card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 20 }}>Profile Information</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24 }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-violet))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '1.5rem', fontWeight: 800, flexShrink: 0 }}>{user?.name?.charAt(0).toUpperCase()}</div>
            <div><h4 style={{ fontWeight: 700 }}>{user?.name}</h4><p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{user?.email}</p></div>
          </div>
          <div className="form-group"><label><FiUser style={{ marginRight: 6 }} />Name</label><input value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} /></div>
          <div className="form-group"><label><FiMail style={{ marginRight: 6 }} />Email</label><input type="email" value={profile.email} onChange={e => setProfile({ ...profile, email: e.target.value })} /></div>
          <div className="form-group"><label><FiGlobe style={{ marginRight: 6 }} />Language</label>
            <select value={profile.language} onChange={e => setProfile({ ...profile, language: e.target.value })}>
              <option value="en">English</option><option value="es">Spanish</option><option value="fr">French</option><option value="de">German</option><option value="ja">Japanese</option>
            </select>
          </div>
          <button onClick={saveProfile} className="btn btn-primary" disabled={saving} style={{ width: '100%' }}><FiSave /> {saving ? 'Saving...' : 'Save Profile'}</button>
        </div>

        {/* Password */}
        <div className="glass-card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 20 }}><FiLock style={{ marginRight: 6 }} />Change Password</h3>
          <div className="form-group"><label>Current Password</label><input type="password" value={passwords.currentPassword} onChange={e => setPasswords({ ...passwords, currentPassword: e.target.value })} /></div>
          <div className="form-group"><label>New Password</label><input type="password" value={passwords.newPassword} onChange={e => setPasswords({ ...passwords, newPassword: e.target.value })} /></div>
          <div className="form-group"><label>Confirm New Password</label><input type="password" value={passwords.confirm} onChange={e => setPasswords({ ...passwords, confirm: e.target.value })} /></div>
          <button onClick={changePassword} className="btn btn-secondary" style={{ width: '100%' }}><FiLock /> Change Password</button>
        </div>

        {/* Danger Zone */}
        <div className="glass-card" style={{ borderColor: 'rgba(244,63,94,0.3)' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--accent-rose)', marginBottom: 12 }}>⚠️ Danger Zone</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 16 }}>Once deleted, your account and all data will be permanently removed.</p>
          <button onClick={deleteAccount} className="btn btn-danger"><FiTrash2 /> Delete Account</button>
        </div>
      </div>
    </div>
  );
}
