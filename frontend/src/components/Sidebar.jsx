import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Avatar } from './UI';
import logoPath from '../assets/ethara-logo-new.png';

const NavItem = ({ to, icon, label }) => (
  <NavLink to={to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
    <span className="icon">{icon}</span>
    {label}
  </NavLink>
);

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header" style={{ padding: '16px 20px' }}>
        <NavLink to="/" className="logo">
          <div className="logo-mark" style={{ width: 28, height: 28, background: 'var(--text)', color: 'var(--bg)' }}>⌘</div>
          <span className="logo-text" style={{ fontSize: 15, fontWeight: 700 }}>My Workspace</span>
        </NavLink>
      </div>

      <nav className="sidebar-nav">
        <NavItem to="/dashboard" icon="⊞" label="Dashboard" />
        <NavItem to="/my-tasks" icon="🗒" label="My Tasks" />
        <NavItem to="/projects" icon="⬡" label="Projects" />
      </nav>




      {user && (
        <div className="sidebar-footer" style={{ borderTop: 'none', padding: '12px 16px' }}>
          <div
            className="user-chip profile-trigger"
            onClick={() => setMenuOpen(v => !v)}
            style={{ padding: '6px 8px' }}
          >
            <Avatar name={user.name} color={user.avatar_color} size="sm" />
            <div className="user-info">
              <div className="user-name" style={{ fontSize: 12 }}>{user.name}</div>
              <div className="user-email" style={{ fontSize: 10 }}>{user.email}</div>
            </div>
            <span className={`profile-chevron ${menuOpen ? 'open' : ''}`}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </span>
          </div>

          {menuOpen && (
            <div className="profile-dropdown">
              <button className="profile-dropdown-item danger" onClick={handleLogout} style={{ padding: '8px 12px', fontSize: 12 }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                Sign Out
              </button>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
