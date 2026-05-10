import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiMenu, FiX, FiHome, FiMap, FiPlusCircle, FiSearch, FiDollarSign, FiCheckSquare, FiFileText, FiUser, FiLogOut, FiShare2, FiBarChart2, FiCompass } from 'react-icons/fi';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: FiHome },
  { path: '/trips', label: 'My Trips', icon: FiMap },
  { path: '/create-trip', label: 'New Trip', icon: FiPlusCircle },
  { path: '/cities', label: 'Cities', icon: FiCompass },
  { path: '/activities', label: 'Activities', icon: FiSearch },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  if (!user) return null;

  return (
    <>
      <nav style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'rgba(10,14,26,0.9)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border-color)', padding: '0 24px',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
          <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <span style={{ fontSize: '1.6rem' }}>✈️</span>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-violet))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Traveloop</span>
          </Link>

          <div className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {navItems.map(({ path, label, icon: Icon }) => (
              <Link key={path} to={path} style={{
                display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px',
                borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', fontWeight: 500,
                color: location.pathname === path ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                background: location.pathname === path ? 'rgba(6,182,212,0.1)' : 'transparent',
                textDecoration: 'none', transition: 'var(--transition)',
              }}>
                <Icon size={16} /> {label}
              </Link>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {user.isAdmin && (
              <Link to="/admin" style={{ color: 'var(--accent-orange)', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                <FiBarChart2 size={16} /> Admin
              </Link>
            )}
            <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
              <div style={{
                width: 34, height: 34, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-violet))', color: 'white', fontWeight: 700, fontSize: '0.85rem',
              }}>
                {user.name?.charAt(0).toUpperCase()}
              </div>
            </Link>
            <button onClick={handleLogout} className="btn btn-sm btn-secondary" style={{ padding: '6px 12px' }}>
              <FiLogOut size={14} />
            </button>
            <button className="mobile-menu-btn" onClick={() => setMobileOpen(!mobileOpen)} style={{
              display: 'none', background: 'none', color: 'var(--text-primary)', fontSize: '1.5rem',
            }}>
              {mobileOpen ? <FiX /> : <FiMenu />}
            </button>
          </div>
        </div>
      </nav>

      {mobileOpen && (
        <div style={{
          position: 'fixed', top: 64, left: 0, right: 0, bottom: 0, zIndex: 99,
          background: 'var(--bg-secondary)', padding: 20, display: 'flex', flexDirection: 'column', gap: 8,
        }}>
          {navItems.map(({ path, label, icon: Icon }) => (
            <Link key={path} to={path} onClick={() => setMobileOpen(false)} style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px',
              borderRadius: 'var(--radius-sm)', fontSize: '1rem', fontWeight: 500,
              color: location.pathname === path ? 'var(--accent-cyan)' : 'var(--text-primary)',
              background: location.pathname === path ? 'rgba(6,182,212,0.1)' : 'var(--bg-card)',
              textDecoration: 'none',
            }}>
              <Icon size={20} /> {label}
            </Link>
          ))}
          <Link to="/profile" onClick={() => setMobileOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', background: 'var(--bg-card)', textDecoration: 'none' }}>
            <FiUser size={20} /> Profile
          </Link>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </>
  );
}
