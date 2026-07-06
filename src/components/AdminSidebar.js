import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const links = [
  { label: 'Dashboard',    path: '/admin/dashboard',     icon: '📊' },
  { label: 'Manage Users', path: '/admin/manage-users',  icon: '👥' },
  { label: 'Manage Songs', path: '/admin/manage-songs',  icon: '🎵' },
];

const AdminSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div style={styles.sidebar}>
      {/* Brand */}
      <div style={styles.brand}>
        <div style={styles.logo}>🎵 Musicify</div>
        <div style={styles.roleTag}>Admin Panel</div>
      </div>

      {/* User info */}
      <div style={styles.userInfo}>
        <div style={styles.avatar}>{user.username?.[0]?.toUpperCase() || 'A'}</div>
        <div>
          <div style={styles.userName}>{user.username}</div>
          <div style={styles.userEmail}>{user.email}</div>
        </div>
      </div>

      <div style={styles.divider} />

      {/* Nav links */}
      <nav style={styles.nav}>
        {links.map(link => {
          const active = location.pathname === link.path;
          return (
            <button
              key={link.path}
              style={{
                ...styles.navItem,
                background: active ? '#1db95420' : 'transparent',
                color: active ? '#1db954' : '#bbb',
                borderLeft: active ? '3px solid #1db954' : '3px solid transparent',
              }}
              onClick={() => navigate(link.path)}
            >
              <span style={styles.navIcon}>{link.icon}</span>
              {link.label}
            </button>
          );
        })}
      </nav>

      {/* Logout */}
      <button style={styles.logoutBtn} onClick={handleLogout}>
        🚪 &nbsp;Logout
      </button>
    </div>
  );
};

const styles = {
  sidebar: {
    width: '240px',
    minHeight: '100vh',
    background: '#161616',
    display: 'flex',
    flexDirection: 'column',
    padding: '1.5rem 0.75rem',
    borderRight: '1px solid #222',
    flexShrink: 0,
  },
  brand: { paddingLeft: '0.5rem', marginBottom: '1.25rem' },
  logo: { fontSize: '1.3rem', fontWeight: 'bold', color: '#ff6f61' },
  roleTag: { fontSize: '0.7rem', color: '#666', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '2px' },
  userInfo: { display: 'flex', alignItems: 'center', gap: '0.6rem', background: '#1e1e1e', borderRadius: '10px', padding: '0.75rem', marginBottom: '1rem' },
  avatar: { width: '34px', height: '34px', borderRadius: '50%', background: '#7c4a00', color: '#f6ad55', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.9rem', flexShrink: 0 },
  userName: { fontSize: '0.85rem', fontWeight: 'bold', color: '#fff' },
  userEmail: { fontSize: '0.7rem', color: '#666', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '140px' },
  divider: { height: '1px', background: '#222', margin: '0.5rem 0 1rem' },
  nav: { display: 'flex', flexDirection: 'column', gap: '0.2rem', flex: 1 },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '0.7rem 0.75rem',
    borderRadius: '0 10px 10px 0',
    border: 'none',
    cursor: 'pointer',
    fontSize: '0.9rem',
    textAlign: 'left',
    transition: 'all 0.15s',
    width: '100%',
  },
  navIcon: { marginRight: '0.65rem', fontSize: '1rem' },
  logoutBtn: {
    marginTop: '1rem',
    padding: '0.7rem 1rem',
    background: 'transparent',
    color: '#666',
    border: '1px solid #2a2a2a',
    borderRadius: '10px',
    cursor: 'pointer',
    fontSize: '0.88rem',
    textAlign: 'left',
    transition: 'color 0.15s',
  },
};

export default AdminSidebar;
