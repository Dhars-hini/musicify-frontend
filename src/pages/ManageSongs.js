import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AdminSidebar from '../components/AdminSidebar';

const API = `${process.env.REACT_APP_API_URL}/admin`;

const formatDuration = (secs) => {
  if (!secs) return '—';
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const formatSize = (bytes) => {
  if (!bytes) return '—';
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${(bytes / 1024).toFixed(0)} KB`;
};

const ManageSongs = () => {
  const navigate = useNavigate();
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [genreFilter, setGenreFilter] = useState('');
  const [genres, setGenres] = useState([]);
  const [previewSong, setPreviewSong] = useState(null);

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  const fetchSongs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search) params.search = search;
      if (genreFilter) params.genre = genreFilter;
      const res = await axios.get(`${API}/songs`, { headers, params });
      setSongs(res.data);
      // Build unique genre list
      const allGenres = [...new Set(res.data.map(s => s.genre).filter(Boolean))].sort();
      setGenres(allGenres);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load songs');
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line
  }, [search, genreFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchSongs, 300);
    return () => clearTimeout(timer);
  }, [fetchSongs]);

  const handleDelete = async (song) => {
    if (!window.confirm(`Delete "${song.title}" by ${song.artist}?\nThis will permanently remove the audio file.`)) return;
    setDeletingId(song._id);
    try {
      await axios.delete(`${API}/songs/${song._id}`, { headers });
      setSongs(prev => prev.filter(s => s._id !== song._id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete song');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#121212', color: '#fff' }}>
      <AdminSidebar />

      <div style={styles.main}>
        {/* Header */}
        <div style={styles.topBar}>
          <div>
            <h1 style={styles.heading}>Manage Songs</h1>
            <p style={{ color: '#888', marginTop: '0.25rem' }}>{songs.length} songs found</p>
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
            placeholder="🔍  Search title or artist..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={styles.searchInput}
          />
          <select
            value={genreFilter}
            onChange={e => setGenreFilter(e.target.value)}
            style={styles.select}
          >
            <option value="">All Genres</option>
            {genres.map(g => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
          {(search || genreFilter) && (
            <button style={styles.clearBtn} onClick={() => { setSearch(''); setGenreFilter(''); }}>
              ✕ Clear
            </button>
          )}
        </div>

        {/* Preview Player */}
        {previewSong && (
          <div style={styles.previewBar}>
            <span style={{ color: '#1db954', fontWeight: 'bold' }}>▶ Preview:</span>
            <span>{previewSong.title} — {previewSong.artist}</span>
            <audio
              src={`${process.env.REACT_APP_API_URL.replace('/api','')}/uploads/${previewSong.filename}`}
              controls
              autoPlay
              style={{ height: '30px', flex: 1 }}
            />
            <button style={styles.closePreview} onClick={() => setPreviewSong(null)}>✕</button>
          </div>
        )}

        {/* Table */}
        {loading ? (
          <div style={styles.loadingMsg}>Loading songs...</div>
        ) : songs.length === 0 ? (
          <div style={styles.emptyMsg}>No songs match your search</div>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>#</th>
                  <th style={styles.th}>Title</th>
                  <th style={styles.th}>Artist</th>
                  <th style={styles.th}>Genre</th>
                  <th style={styles.th}>Duration</th>
                  <th style={styles.th}>Size</th>
                  <th style={styles.th}>Likes</th>
                  <th style={styles.th}>Uploader</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {songs.map((song, i) => (
                  <tr key={song._id} style={{
                    ...styles.tr,
                    background: previewSong?._id === song._id ? '#1a2a1a' : 'transparent',
                  }}>
                    <td style={{ ...styles.td, color: '#888' }}>{i + 1}</td>
                    <td style={styles.td}>
                      <div style={{ fontWeight: 'bold', color: '#fff' }}>{song.title}</div>
                      <div style={{ fontSize: '0.75rem', color: '#666', marginTop: '2px' }}>
                        {new Date(song.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td style={styles.td}>{song.artist}</td>
                    <td style={styles.td}>
                      <span style={styles.genreBadge}>{song.genre || 'Unknown'}</span>
                    </td>
                    <td style={styles.td}>{formatDuration(song.duration)}</td>
                    <td style={styles.td}>{formatSize(song.filesize)}</td>
                    <td style={styles.td}>
                      <span style={{ color: '#e53e3e' }}>♥ {song.likes?.length || 0}</span>
                    </td>
                    <td style={styles.td}>
                      <div style={{ fontWeight: 500 }}>{song.uploader?.username || '—'}</div>
                      <div style={{ fontSize: '0.75rem', color: '#666' }}>{song.uploader?.email || ''}</div>
                    </td>
                    <td style={styles.td}>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          style={styles.previewBtn}
                          onClick={() => setPreviewSong(previewSong?._id === song._id ? null : song)}
                          title="Preview"
                        >
                          {previewSong?._id === song._id ? '⏹' : '▶'}
                        </button>
                        <button
                          style={styles.deleteBtn}
                          onClick={() => handleDelete(song)}
                          disabled={deletingId === song._id}
                          title="Delete song"
                        >
                          {deletingId === song._id ? '...' : '🗑'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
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
  previewBar: { display: 'flex', alignItems: 'center', gap: '1rem', background: '#1a2a1a', border: '1px solid #1db954', borderRadius: '10px', padding: '0.6rem 1rem', marginBottom: '1rem', flexWrap: 'wrap' },
  closePreview: { background: 'transparent', border: 'none', color: '#888', cursor: 'pointer', fontSize: '1.1rem' },
  tableWrapper: { overflowX: 'auto', borderRadius: '12px', border: '1px solid #2a2a2a' },
  table: { width: '100%', borderCollapse: 'collapse', background: '#1e1e1e' },
  th: { padding: '0.85rem 1rem', textAlign: 'left', background: '#252525', color: '#888', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap' },
  tr: { borderBottom: '1px solid #252525', transition: 'background 0.15s' },
  td: { padding: '0.85rem 1rem', color: '#ddd', fontSize: '0.9rem', verticalAlign: 'middle' },
  genreBadge: { background: '#2a3a4a', color: '#7eb8d4', padding: '0.2rem 0.6rem', borderRadius: '10px', fontSize: '0.78rem' },
  previewBtn: { background: '#1a2a1a', color: '#1db954', border: '1px solid #1db954', padding: '0.3rem 0.6rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' },
  deleteBtn: { background: '#2d1515', color: '#fc8181', border: '1px solid #e53e3e', padding: '0.3rem 0.6rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' },
  loadingMsg: { textAlign: 'center', color: '#888', padding: '4rem', fontSize: '1rem' },
  emptyMsg: { textAlign: 'center', color: '#555', padding: '4rem', fontSize: '1rem' },
};

export default ManageSongs;
