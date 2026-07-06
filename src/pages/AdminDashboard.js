import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AdminSidebar from '../components/AdminSidebar';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

const PIE_COLORS = ['#1db954', '#4b6cb7', '#ff6f61', '#f6ad55', '#63b3ed', '#68d391'];

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [summary, setSummary] = useState([]);
  const [genreData, setGenreData] = useState([]);
  const [recentSongs, setRecentSongs] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [error, setError] = useState('');

  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    // Stats
    axios.get(`${process.env.REACT_APP_API_URL}/admin/stats`, { headers })
      .then(res => {
        setSummary(res.data.summary || []);
        setGenreData(res.data.genreBreakdown || []);
      })
      .catch(err => setError(err.response?.data?.message || 'Failed to load stats'));

    // Recent songs (public endpoint)
    axios.get(`${process.env.REACT_APP_API_URL}/music/songs`)
      .then(res => setRecentSongs(res.data.slice(0, 6)))
      .catch(() => {});

    // Recent users
    axios.get(`${process.env.REACT_APP_API_URL}/admin/users`, { headers })
      .then(res => setRecentUsers(res.data.slice(0, 5)))
      .catch(() => {});
  // eslint-disable-next-line
  }, []);

  const quickActions = [
    { label: '👥 Manage Users', path: '/admin/manage-users', color: '#1a2a3a', border: '#3182ce' },
    { label: '🎵 Manage Songs', path: '/admin/manage-songs', color: '#1a2a1a', border: '#1db954' },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#121212', color: '#fff' }}>
      <AdminSidebar />

      <div style={styles.main}>
        {/* Header */}
        <div style={styles.topBar}>
          <div>
            <h1 style={styles.heading}>Dashboard</h1>
            <p style={{ color: '#888', marginTop: '0.3rem' }}>
              Welcome back, <strong style={{ color: '#f6ad55' }}>{user.username}</strong>
            </p>
          </div>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        {/* Stat cards */}
        <div style={styles.statsGrid}>
          {summary.map((stat, i) => (
            <div key={i} style={styles.statCard}>
              <div style={styles.statValue}>{stat.value}</div>
              <div style={styles.statLabel}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Charts row */}
        <div style={styles.chartsRow}>
          {/* Bar chart */}
          {summary.length > 0 && (
            <div style={{ ...styles.chartCard, flex: 1 }}>
              <h3 style={styles.cardTitle}>Overview</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={summary} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid stroke="#2a2a2a" />
                  <XAxis dataKey="label" stroke="#666" tick={{ fontSize: 12 }} />
                  <YAxis stroke="#666" tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: '#1e1e1e', border: '1px solid #333', color: '#fff', borderRadius: '8px' }} />
                  <Bar dataKey="value" fill="#1db954" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Pie chart */}
          {genreData.length > 0 && (
            <div style={{ ...styles.chartCard, width: '320px', flexShrink: 0 }}>
              <h3 style={styles.cardTitle}>Songs by Genre</h3>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={genreData}
                    dataKey="count"
                    nameKey="genre"
                    cx="50%"
                    cy="50%"
                    outerRadius={75}
                    label={({ genre, percent }) => `${genre} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {genreData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend wrapperStyle={{ color: '#888', fontSize: '0.8rem' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div style={styles.actionsRow}>
          {quickActions.map(a => (
            <button
              key={a.path}
              style={{ ...styles.actionBtn, background: a.color, borderColor: a.border }}
              onClick={() => navigate(a.path)}
            >
              {a.label}
            </button>
          ))}
        </div>

        {/* Bottom row: Recent songs + Recent users */}
        <div style={styles.bottomRow}>
          {/* Recent songs */}
          {recentSongs.length > 0 && (
            <div style={{ ...styles.tableCard, flex: 1 }}>
              <div style={styles.tableCardHeader}>
                <h3 style={styles.cardTitle}>Recent Uploads</h3>
                <button style={styles.viewAllBtn} onClick={() => navigate('/admin/manage-songs')}>
                  View all →
                </button>
              </div>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Title</th>
                    <th style={styles.th}>Artist</th>
                    <th style={styles.th}>Genre</th>
                    <th style={styles.th}>Uploader</th>
                  </tr>
                </thead>
                <tbody>
                  {recentSongs.map(song => (
                    <tr key={song._id} style={styles.tr}>
                      <td style={styles.td}>{song.title}</td>
                      <td style={styles.td}>{song.artist}</td>
                      <td style={styles.td}>
                        <span style={styles.genreBadge}>{song.genre || '—'}</span>
                      </td>
                      <td style={styles.td}>{song.uploader?.username || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Recent users */}
          {recentUsers.length > 0 && (
            <div style={{ ...styles.tableCard, width: '280px', flexShrink: 0 }}>
              <div style={styles.tableCardHeader}>
                <h3 style={styles.cardTitle}>Recent Users</h3>
                <button style={styles.viewAllBtn} onClick={() => navigate('/admin/manage-users')}>
                  View all →
                </button>
              </div>
              {recentUsers.map(u => (
                <div key={u._id} style={styles.userRow}>
                  <div style={{
                    ...styles.userAvatar,
                    background: u.role === 'admin' ? '#7c4a00' : '#1a3a2a',
                    color: u.role === 'admin' ? '#f6ad55' : '#68d391',
                  }}>
                    {u.username[0].toUpperCase()}
                  </div>
                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{u.username}</div>
                    <div style={{ fontSize: '0.75rem', color: '#666', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</div>
                  </div>
                  <span style={{
                    fontSize: '0.72rem',
                    padding: '0.15rem 0.5rem',
                    borderRadius: '10px',
                    background: u.role === 'admin' ? '#7c4a00' : '#1a3a2a',
                    color: u.role === 'admin' ? '#f6ad55' : '#68d391',
                  }}>
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  main: { flex: 1, padding: '2rem', overflowY: 'auto' },
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.75rem' },
  heading: { fontSize: '1.8rem', color: '#fff' },
  error: { background: '#2d1515', border: '1px solid #e53e3e', color: '#fc8181', padding: '0.7rem', borderRadius: '8px', marginBottom: '1rem' },
  statsGrid: { display: 'flex', gap: '1.25rem', flexWrap: 'wrap', marginBottom: '1.75rem' },
  statCard: { background: '#1e1e1e', borderRadius: '14px', padding: '1.5rem 2.5rem', border: '1px solid #2a2a2a', textAlign: 'center', minWidth: '150px' },
  statValue: { fontSize: '2.8rem', fontWeight: 'bold', color: '#1db954', lineHeight: 1 },
  statLabel: { fontSize: '0.85rem', color: '#888', marginTop: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' },
  chartsRow: { display: 'flex', gap: '1.25rem', marginBottom: '1.75rem', flexWrap: 'wrap' },
  chartCard: { background: '#1e1e1e', borderRadius: '14px', padding: '1.25rem 1.5rem', border: '1px solid #2a2a2a' },
  cardTitle: { fontSize: '1rem', color: '#ccc', marginBottom: '1rem', fontWeight: 'bold' },
  actionsRow: { display: 'flex', gap: '1rem', marginBottom: '1.75rem', flexWrap: 'wrap' },
  actionBtn: { padding: '0.75rem 1.5rem', borderRadius: '10px', border: '1px solid', cursor: 'pointer', fontSize: '0.95rem', color: '#fff', fontWeight: 'bold', transition: 'opacity 0.2s' },
  bottomRow: { display: 'flex', gap: '1.25rem', flexWrap: 'wrap' },
  tableCard: { background: '#1e1e1e', borderRadius: '14px', padding: '1.25rem 1.5rem', border: '1px solid #2a2a2a', overflowX: 'auto' },
  tableCardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' },
  viewAllBtn: { background: 'transparent', color: '#1db954', border: 'none', cursor: 'pointer', fontSize: '0.85rem' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '0.6rem 0.75rem', textAlign: 'left', color: '#666', fontSize: '0.75rem', textTransform: 'uppercase', borderBottom: '1px solid #2a2a2a' },
  tr: { borderBottom: '1px solid #1a1a1a' },
  td: { padding: '0.6rem 0.75rem', color: '#ccc', fontSize: '0.88rem' },
  genreBadge: { background: '#2a3a4a', color: '#7eb8d4', padding: '0.15rem 0.5rem', borderRadius: '8px', fontSize: '0.75rem' },
  userRow: { display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.6rem 0', borderBottom: '1px solid #252525' },
  userAvatar: { width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem', flexShrink: 0 },
};

export default AdminDashboard;
