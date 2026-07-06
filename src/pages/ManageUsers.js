import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AdminSidebar from '../components/AdminSidebar';

const API = `${process.env.REACT_APP_API_URL}/admin`;

const ManageUsers = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const token = localStorage.getItem('token');
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const headers = { Authorization: `Bearer ${token}` };

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search) params.search = search;
      if (roleFilter) params.role = roleFilter;
      const res = await axios.get(`${API}/users`, { headers, params });
      setUsers(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line
  }, [search, roleFilter]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(fetchUsers, 300);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  const handleDelete = async (userId, username) => {
    if (!window.confirm(`Delete user "${username}"? This cannot be undone.`)) return;
    setDeletingId(userId);
    try {
      await axios.delete(`${API}/users/${userId}`, { headers });
      setUsers(prev => prev.filter(u => u._id !== userId));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete user');
    } finally {
      setDeletingId(null);
    }
  };

  const handleRoleToggle = async (userId, currentRole, username) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    if (!window.confirm(`Change "${username}" role from ${currentRole} → ${newRole}?`)) return;
    setTogglingId(userId);
    try {
      const res = await axios.patch(`${API}/users/${userId}/role`, {}, { headers });
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, role: res.data.user.role } : u));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update role');
    } finally {
      setTogglingId(null);
    }
  };

  const adminCount = users.filter(u => u.role === 'admin').length;
  const userCount = users.filter(u => u.role === 'user').length;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#121212', color: '#fff' }}>
      <AdminSidebar />

      <div style={styles.main}>
        {/* Header */}
        <div style={styles.topBar}>
          <div>
            <h1 style={styles.heading}>Manage Users</h1>
            <p style={{ color: '#888', marginTop: '0.25rem' }}>
              {users.length} total &nbsp;·&nbsp;
              <span style={{ color: '#b7791f' }}>👑 {adminCount} admin</span>
              &nbsp;·&nbsp;
              <span style={{ color: '#2d6a4f' }}>👤 {userCount} users</span>
            </p>
          </div>
          <button style={styles.backBtn} onClick={() => navigate('/admin/dashboard')}>
            ← Dashboard
          </button>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        {/* Filters */}
        <div style={styles.filterRow}>
          <input
            type="text"
            placeholder="🔍  Search username or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={styles.searchInput}
          />
          <select
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value)}
            style={styles.select}
          >
            <option value="">All Roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
          {(search || roleFilter) && (
            <button style={styles.clearBtn} onClick={() => { setSearch(''); setRoleFilter(''); }}>
              ✕ Clear
            </button>
          )}
        </div>

        {/* Table */}
        {loading ? (
          <div style={styles.loadingMsg}>Loading users...</div>
        ) : users.length === 0 ? (
          <div style={styles.emptyMsg}>No users match your search</div>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>#</th>
                  <th style={styles.th}>Username</th>
                  <th style={styles.th}>Email</th>
                  <th style={styles.th}>Role</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, i) => {
                  const isSelf = user._id === currentUser.id;
                  return (
                    <tr key={user._id} style={{ ...styles.tr, opacity: isSelf ? 0.7 : 1 }}>
                      <td style={{ ...styles.td, color: '#666' }}>{i + 1}</td>
                      <td style={styles.td}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div style={{
                            ...styles.avatar,
                            background: user.role === 'admin' ? '#7c4a00' : '#1a3a2a',
                          }}>
                            {user.username[0].toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 'bold' }}>{user.username}</div>
                            {isSelf && <div style={{ fontSize: '0.72rem', color: '#888' }}>(you)</div>}
                          </div>
                        </div>
                      </td>
                      <td style={styles.td}>{user.email}</td>
                      <td style={styles.td}>
                        <span style={{
                          ...styles.badge,
                          background: user.role === 'admin' ? '#7c4a00' : '#1a3a2a',
                          color: user.role === 'admin' ? '#f6ad55' : '#68d391',
                        }}>
                          {user.role === 'admin' ? '👑 Admin' : '👤 User'}
                        </span>
                      </td>
                      <td style={styles.td}>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          {/* Role toggle — disabled for self */}
                          {!isSelf && (
                            <button
                              style={{
                                ...styles.roleBtn,
                                background: user.role === 'admin' ? '#3a2800' : '#1a2a3a',
                                color: user.role === 'admin' ? '#f6ad55' : '#63b3ed',
                                borderColor: user.role === 'admin' ? '#b7791f' : '#3182ce',
                              }}
                              onClick={() => handleRoleToggle(user._id, user.role, user.username)}
                              disabled={togglingId === user._id}
                              title={user.role === 'admin' ? 'Demote to User' : 'Promote to Admin'}
                            >
                              {togglingId === user._id
                                ? '...'
                                : user.role === 'admin' ? '⬇ Demote' : '⬆ Promote'}
                            </button>
                          )}
                          {/* Delete — disabled for admins and self */}
                          {!isSelf && user.role !== 'admin' && (
                            <button
                              style={styles.deleteBtn}
                              onClick={() => handleDelete(user._id, user.username)}
                              disabled={deletingId === user._id}
                              title="Delete user"
                            >
                              {deletingId === user._id ? '...' : '🗑 Delete'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  main: { flex: 1, padding: '2rem', overflowY: 'auto' },
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' },
  heading: { fontSize: '1.8rem', color: '#fff' },
  backBtn: { background: 'transparent', color: '#888', border: '1px solid #333', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer' },
  error: { background: '#2d1515', border: '1px solid #e53e3e', color: '#fc8181', padding: '0.7rem', borderRadius: '8px', marginBottom: '1rem' },
  filterRow: { display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap', alignItems: 'center' },
  searchInput: { flex: 1, minWidth: '220px', padding: '0.65rem 1rem', borderRadius: '10px', border: '1px solid #333', background: '#1e1e1e', color: '#fff', fontSize: '0.95rem', outline: 'none' },
  select: { padding: '0.65rem 1rem', borderRadius: '10px', border: '1px solid #333', background: '#1e1e1e', color: '#ccc', fontSize: '0.95rem', outline: 'none', cursor: 'pointer' },
  clearBtn: { padding: '0.65rem 1rem', borderRadius: '10px', border: '1px solid #444', background: 'transparent', color: '#aaa', cursor: 'pointer', fontSize: '0.9rem' },
  tableWrapper: { overflowX: 'auto', borderRadius: '12px', border: '1px solid #2a2a2a' },
  table: { width: '100%', borderCollapse: 'collapse', background: '#1e1e1e' },
  th: { padding: '0.85rem 1rem', textAlign: 'left', background: '#252525', color: '#888', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em' },
  tr: { borderBottom: '1px solid #252525', transition: 'background 0.15s' },
  td: { padding: '0.85rem 1rem', color: '#ddd', fontSize: '0.9rem', verticalAlign: 'middle' },
  avatar: { width: '34px', height: '34px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.9rem', flexShrink: 0 },
  badge: { padding: '0.25rem 0.7rem', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 'bold' },
  roleBtn: { border: '1px solid', padding: '0.35rem 0.75rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 'bold' },
  deleteBtn: { background: '#2d1515', color: '#fc8181', border: '1px solid #e53e3e', padding: '0.35rem 0.75rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.82rem' },
  loadingMsg: { textAlign: 'center', color: '#888', padding: '4rem', fontSize: '1rem' },
  emptyMsg: { textAlign: 'center', color: '#555', padding: '4rem', fontSize: '1rem' },
};

export default ManageUsers;
