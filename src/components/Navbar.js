import React from 'react';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

const Navbar = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  let role = null;

  if (token) {
    try {
      role = jwtDecode(token).role;
    } catch {
      role = null;
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav style={styles.nav}>
      <span style={styles.logo} onClick={() => navigate('/')}>🎵 Musicify</span>
      <div style={styles.links}>
        {role === 'admin' && (
          <>
            <button style={styles.link} onClick={() => navigate('/admin/dashboard')}>Dashboard</button>
            <button style={styles.link} onClick={() => navigate('/admin/manage-users')}>Manage Users</button>
          </>
        )}
        {role === 'user' && (
          <>
            <button style={styles.link} onClick={() => navigate('/user/dashboard')}>My Music</button>
            <button style={styles.link} onClick={() => navigate('/user/playlists')}>Playlists</button>
            <button style={styles.link} onClick={() => navigate('/upload')}>Upload</button>
          </>
        )}
        {token ? (
          <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
        ) : (
          <>
            <button style={styles.link} onClick={() => navigate('/login')}>Login</button>
            <button style={styles.link} onClick={() => navigate('/signup')}>Sign Up</button>
          </>
        )}
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.75rem 2rem',
    background: 'linear-gradient(135deg, #1a2a6c, #4b6cb7)',
    color: 'white',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
  },
  logo: {
    fontSize: '1.4rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    color: '#ff6f61',
  },
  links: {
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'center',
  },
  link: {
    background: 'transparent',
    color: 'white',
    border: '1px solid rgba(255,255,255,0.4)',
    padding: '0.4rem 0.9rem',
    borderRadius: '20px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    transition: 'background 0.2s',
  },
  logoutBtn: {
    background: '#ff6f61',
    color: 'white',
    border: 'none',
    padding: '0.4rem 0.9rem',
    borderRadius: '20px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: 'bold',
  },
};

export default Navbar;
