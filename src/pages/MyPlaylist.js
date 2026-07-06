import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';

const MyPlaylist = () => {
  const navigate = useNavigate();
  const [playlists, setPlaylists] = useState([]);
  const [allSongs, setAllSongs] = useState([]);
  const [newName, setNewName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const [showAddSong, setShowAddSong] = useState(false);

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    Promise.all([
      axios.get(`${process.env.REACT_APP_API_URL}/music/playlists`, { headers }),
      axios.get(`${process.env.REACT_APP_API_URL}/music/songs`),
    ])
      .then(([playlistRes, songRes]) => {
        setPlaylists(playlistRes.data);
        setAllSongs(songRes.data);
      })
      .catch(() => setError('Failed to load data'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line
  }, []);

  const createPlaylist = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      const res = await axios.post(`${process.env.REACT_APP_API_URL}/music/playlists`, { name: newName }, { headers });
      setPlaylists(prev => [...prev, res.data]);
      setNewName('');
    } catch {
      alert('Failed to create playlist');
    }
  };

  const deletePlaylist = async (id) => {
    if (!window.confirm('Delete this playlist?')) return;
    try {
      await axios.delete(`${process.env.REACT_APP_API_URL}/music/playlists/${id}`, { headers });
      setPlaylists(prev => prev.filter(p => p._id !== id));
      if (selectedPlaylist?._id === id) setSelectedPlaylist(null);
    } catch {
      alert('Failed to delete playlist');
    }
  };

  const addSongToPlaylist = async (songId) => {
    if (!selectedPlaylist) return;
    try {
      const res = await axios.put(
        `${process.env.REACT_APP_API_URL}/music/playlists/${selectedPlaylist._id}/songs`,
        { songId },
        { headers }
      );
      setPlaylists(prev => prev.map(p => p._id === selectedPlaylist._id ? res.data : p));
      setSelectedPlaylist(res.data);
      setShowAddSong(false);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add song');
    }
  };

  const formatDuration = (secs) => {
    if (!secs) return '0:00';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div style={{ minHeight: '100vh', background: '#121212', color: '#fff' }}>
      <Navbar />
      <div style={styles.container}>
        <div style={styles.header}>
          <h2 style={styles.heading}>My Playlists</h2>
          <button style={styles.backBtn} onClick={() => navigate('/user/dashboard')}>
            ← Back to Dashboard
          </button>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        {/* Create Playlist */}
        <form onSubmit={createPlaylist} style={styles.createForm}>
          <input
            type="text"
            placeholder="New playlist name..."
            value={newName}
            onChange={e => setNewName(e.target.value)}
            style={styles.input}
          />
          <button type="submit" style={styles.createBtn}>+ Create</button>
        </form>

        {loading ? (
          <p style={{ color: '#888', textAlign: 'center', marginTop: '2rem' }}>Loading playlists...</p>
        ) : (
          <div style={styles.layout}>
            {/* Playlist List */}
            <div style={styles.sidebar}>
              {playlists.length === 0 ? (
                <p style={{ color: '#666', fontSize: '0.9rem' }}>No playlists yet</p>
              ) : (
                playlists.map(pl => (
                  <div
                    key={pl._id}
                    style={{ ...styles.playlistItem, background: selectedPlaylist?._id === pl._id ? '#2a2a2a' : '#1e1e1e' }}
                    onClick={() => { setSelectedPlaylist(pl); setShowAddSong(false); }}
                  >
                    <div>
                      <div style={{ fontWeight: 'bold' }}>{pl.name}</div>
                      <div style={{ fontSize: '0.8rem', color: '#888' }}>{pl.songs.length} songs</div>
                    </div>
                    <button
                      style={styles.deletePLBtn}
                      onClick={e => { e.stopPropagation(); deletePlaylist(pl._id); }}
                    >
                      ✕
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Playlist Detail */}
            <div style={styles.detail}>
              {selectedPlaylist ? (
                <>
                  <div style={styles.detailHeader}>
                    <h3 style={{ color: '#1db954' }}>{selectedPlaylist.name}</h3>
                    <button style={styles.addSongBtn} onClick={() => setShowAddSong(!showAddSong)}>
                      {showAddSong ? 'Cancel' : '+ Add Song'}
                    </button>
                  </div>

                  {showAddSong && (
                    <div style={styles.songPicker}>
                      <p style={{ color: '#aaa', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                        Select a song to add:
                      </p>
                      {allSongs
                        .filter(s => !selectedPlaylist.songs.find(ps => (ps._id || ps) === s._id))
                        .map(song => (
                          <div key={song._id} style={styles.pickSong} onClick={() => addSongToPlaylist(song._id)}>
                            <span>{song.title}</span>
                            <span style={{ color: '#888', fontSize: '0.8rem' }}>{song.artist}</span>
                          </div>
                        ))}
                    </div>
                  )}

                  {selectedPlaylist.songs.length === 0 ? (
                    <p style={{ color: '#666', marginTop: '1rem' }}>No songs yet. Add some!</p>
                  ) : (
                    <ul style={{ listStyle: 'none', padding: 0, marginTop: '1rem' }}>
                      {selectedPlaylist.songs.map((song, i) => (
                        <li key={song._id || i} style={styles.songRow}>
                          <span style={{ color: '#888', minWidth: '1.5rem' }}>{i + 1}</span>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 'bold' }}>{song.title || 'Unknown'}</div>
                            <div style={{ fontSize: '0.8rem', color: '#888' }}>{song.artist || ''}</div>
                          </div>
                          <span style={{ color: '#888', fontSize: '0.85rem' }}>{formatDuration(song.duration)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              ) : (
                <p style={{ color: '#666', marginTop: '2rem', textAlign: 'center' }}>
                  Select a playlist to view its songs
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: { padding: '2rem', maxWidth: '960px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  heading: { fontSize: '1.8rem' },
  backBtn: { background: 'transparent', color: '#888', border: '1px solid #333', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer' },
  error: { background: '#2d1515', border: '1px solid #e53e3e', color: '#fc8181', padding: '0.7rem', borderRadius: '8px', marginBottom: '1rem' },
  createForm: { display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' },
  input: { flex: 1, padding: '0.7rem 1rem', borderRadius: '10px', border: '1px solid #333', background: '#2a2a2a', color: '#fff', fontSize: '1rem', outline: 'none' },
  createBtn: { padding: '0.7rem 1.5rem', borderRadius: '10px', background: '#1db954', color: '#000', fontWeight: 'bold', border: 'none', cursor: 'pointer' },
  layout: { display: 'flex', gap: '1.5rem', flexWrap: 'wrap' },
  sidebar: { width: '280px', display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  playlistItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.9rem 1rem', borderRadius: '10px', cursor: 'pointer', border: '1px solid #2a2a2a', transition: 'background 0.2s' },
  deletePLBtn: { background: 'transparent', color: '#888', border: 'none', cursor: 'pointer', fontSize: '1rem', padding: '0.2rem 0.4rem' },
  detail: { flex: 1, minWidth: '280px', background: '#1e1e1e', borderRadius: '12px', padding: '1.5rem' },
  detailHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' },
  addSongBtn: { background: '#1db954', color: '#000', border: 'none', padding: '0.4rem 1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  songPicker: { background: '#2a2a2a', borderRadius: '10px', padding: '1rem', marginBottom: '1rem', maxHeight: '200px', overflowY: 'auto' },
  pickSong: { display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0.75rem', borderRadius: '6px', cursor: 'pointer', transition: 'background 0.15s' },
  songRow: { display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.6rem 0', borderBottom: '1px solid #2a2a2a' },
};

export default MyPlaylist;
