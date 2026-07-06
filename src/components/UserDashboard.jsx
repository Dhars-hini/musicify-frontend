import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from './Navbar';

const formatTime = (secs) => {
  if (!secs || isNaN(secs)) return '0:00';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const UserDashboard = () => {
  const navigate = useNavigate();
  const [songs, setSongs] = useState([]);
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [error, setError] = useState('');
  const [likedSongs, setLikedSongs] = useState(new Set());

  const audioRef = useRef(null);
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const headers = { Authorization: `Bearer ${token}` };

  // Fetch songs and recently played
  useEffect(() => {
    axios.get(`${process.env.REACT_APP_API_URL}/music/songs`)
      .then(res => setSongs(res.data))
      .catch(() => setError('Failed to load songs'));

    axios.get(`${process.env.REACT_APP_API_URL}/music/recently-played`, { headers })
      .then(res => setRecentlyPlayed(res.data))
      .catch(() => {});
    // eslint-disable-next-line
  }, []);

  // Filtered songs by search
  const filteredSongs = useMemo(() => {
    const q = searchQuery.toLowerCase();
    if (!q) return songs;
    return songs.filter(
      s => s.title.toLowerCase().includes(q) || (s.artist || '').toLowerCase().includes(q)
    );
  }, [songs, searchQuery]);

  // Play a song
  const playSong = useCallback(async (song) => {
    setCurrentSong(song);
    setIsPlaying(true);

    // Record to recently played
    try {
      await axios.post(`${process.env.REACT_APP_API_URL}/music/recently-played`, { songId: song._id }, { headers });
      setRecentlyPlayed(prev => {
        const filtered = prev.filter(r => (r.song?._id || r._id) !== song._id);
        return [{ song, playedAt: new Date() }, ...filtered].slice(0, 10);
      });
    } catch { /* silent */ }
    // eslint-disable-next-line
  }, []);

  // Audio element controls
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong) return;

    const src = `${process.env.REACT_APP_API_URL.replace('/api','')}/uploads/${currentSong.filename}`;
    if (audio.src !== src) {
      audio.src = src;
      audio.load();
    }

    if (isPlaying) {
      audio.play().catch(err => {
        console.error('Playback error:', err);
        setIsPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [currentSong, isPlaying]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const togglePlay = () => {
    if (!currentSong) return;
    setIsPlaying(prev => !prev);
  };

  const nextSong = useCallback(() => {
    if (!songs.length || !currentSong) return;
    if (shuffle) {
      let idx;
      do { idx = Math.floor(Math.random() * songs.length); }
      while (songs[idx]._id === currentSong._id && songs.length > 1);
      playSong(songs[idx]);
      return;
    }
    const idx = songs.findIndex(s => s._id === currentSong._id);
    playSong(songs[(idx + 1) % songs.length]);
  }, [songs, currentSong, shuffle, playSong]);

  const prevSong = useCallback(() => {
    if (!songs.length || !currentSong) return;
    const idx = songs.findIndex(s => s._id === currentSong._id);
    playSong(songs[(idx - 1 + songs.length) % songs.length]);
  }, [songs, currentSong, playSong]);

  const onSongEnd = useCallback(() => {
    if (repeat) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    } else {
      nextSong();
    }
  }, [repeat, nextSong]);

  const handleSeek = (e) => {
    const time = Number(e.target.value);
    audioRef.current.currentTime = time;
    setCurrentTime(time);
  };

  const toggleLike = async (song) => {
    try {
      const res = await axios.put(`${process.env.REACT_APP_API_URL}/music/${song._id}/like`, {}, { headers });
      setLikedSongs(prev => {
        const next = new Set(prev);
        if (res.data.liked) next.add(song._id);
        else next.delete(song._id);
        return next;
      });
      setSongs(prev => prev.map(s => s._id === song._id ? { ...s, likes: Array(res.data.likesCount).fill(null) } : s));
    } catch { /* silent */ }
  };

  const recentSongs = recentlyPlayed
    .map(r => r.song || r)
    .filter(Boolean);

  return (
    <div style={{ minHeight: '100vh', background: '#121212', color: '#fff', paddingBottom: currentSong ? '100px' : '0' }}>
      <Navbar />

      <div style={styles.container}>
        {/* Greeting */}
        <div style={styles.greeting}>
          <h1 style={styles.greetText}>
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 18 ? 'Afternoon' : 'Evening'}, {user.username} 👋
          </h1>
          <div style={styles.greetActions}>
            <button style={styles.actionBtn} onClick={() => navigate('/upload')}>+ Upload Song</button>
            <button style={styles.actionBtnSecondary} onClick={() => navigate('/user/playlists')}>My Playlists</button>
          </div>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        {/* Search */}
        <div style={styles.searchWrapper}>
          <input
            type="text"
            placeholder="🔍  Search by title or artist..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={styles.searchInput}
          />
        </div>

        {/* Recently Played */}
        {recentSongs.length > 0 && (
          <section style={styles.section}>
            <h2 style={styles.sectionTitle}>Recently Played</h2>
            <div style={styles.row}>
              {recentSongs.slice(0, 6).map((song, i) => (
                <SongCard
                  key={song._id || i}
                  song={song}
                  isPlaying={isPlaying && currentSong?._id === song._id}
                  onPlay={() => playSong(song)}
                  onLike={() => toggleLike(song)}
                  liked={likedSongs.has(song._id)}
                  small
                />
              ))}
            </div>
          </section>
        )}

        {/* All Songs */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>
            {searchQuery ? `Results for "${searchQuery}"` : 'All Songs'}
            <span style={{ fontSize: '0.9rem', color: '#888', marginLeft: '0.75rem' }}>
              {filteredSongs.length} songs
            </span>
          </h2>
          {filteredSongs.length === 0 ? (
            <p style={{ color: '#666' }}>No songs found</p>
          ) : (
            <div style={styles.songList}>
              {filteredSongs.map((song, i) => (
                <SongRow
                  key={song._id}
                  index={i + 1}
                  song={song}
                  isPlaying={isPlaying && currentSong?._id === song._id}
                  onPlay={() => playSong(song)}
                  onLike={() => toggleLike(song)}
                  liked={likedSongs.has(song._id)}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Audio element */}
      <audio
        ref={audioRef}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        onEnded={onSongEnd}
      />

      {/* Player Bar */}
      {currentSong && (
        <div style={styles.playerBar}>
          {/* Song info */}
          <div style={styles.playerInfo}>
            <div style={styles.playerTitle}>{currentSong.title}</div>
            <div style={styles.playerArtist}>{currentSong.artist}</div>
          </div>

          {/* Controls */}
          <div style={styles.playerCenter}>
            <div style={styles.controls}>
              <button
                style={{ ...styles.controlBtn, color: shuffle ? '#1db954' : '#aaa' }}
                onClick={() => setShuffle(s => !s)}
                title="Shuffle"
              >⇄</button>
              <button style={styles.controlBtn} onClick={prevSong} title="Previous">⏮</button>
              <button style={styles.playBtn} onClick={togglePlay} title={isPlaying ? 'Pause' : 'Play'}>
                {isPlaying ? '⏸' : '▶'}
              </button>
              <button style={styles.controlBtn} onClick={nextSong} title="Next">⏭</button>
              <button
                style={{ ...styles.controlBtn, color: repeat ? '#1db954' : '#aaa' }}
                onClick={() => setRepeat(r => !r)}
                title="Repeat"
              >↻</button>
            </div>

            {/* Progress bar */}
            <div style={styles.progressRow}>
              <span style={styles.timeLabel}>{formatTime(currentTime)}</span>
              <input
                type="range"
                min="0"
                max={duration || 0}
                value={currentTime}
                onChange={handleSeek}
                style={styles.progressBar}
              />
              <span style={styles.timeLabel}>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Volume */}
          <div style={styles.playerVolume}>
            <span style={{ color: '#888', fontSize: '1rem' }}>🔊</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={e => setVolume(Number(e.target.value))}
              style={{ ...styles.progressBar, width: '90px' }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

// Song card (for recently played row)
const SongCard = ({ song, isPlaying, onPlay, onLike, liked, small }) => (
  <div style={{ ...cardStyles.card, width: small ? 130 : 160 }} onClick={onPlay} role="button" tabIndex={0}
    onKeyDown={e => { if (e.key === 'Enter') onPlay(); }}>
    <div style={{ ...cardStyles.cover, height: small ? 100 : 130, background: '#2a2a2a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem' }}>
      🎵
    </div>
    <div style={cardStyles.title}>{song.title}</div>
    <div style={cardStyles.artist}>{song.artist}</div>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.4rem' }}>
      <button style={{ ...cardStyles.iconBtn, color: isPlaying ? '#1db954' : '#aaa' }} onClick={e => { e.stopPropagation(); onPlay(); }}>
        {isPlaying ? '⏸' : '▶'}
      </button>
      <button style={{ ...cardStyles.iconBtn, color: liked ? '#e53e3e' : '#888' }} onClick={e => { e.stopPropagation(); onLike(); }}>
        ♥ {song.likes?.length || 0}
      </button>
    </div>
  </div>
);

// Song row (for all songs list)
const SongRow = ({ index, song, isPlaying, onPlay, onLike, liked }) => (
  <div style={{ ...rowStyles.row, background: isPlaying ? '#1a2a1a' : 'transparent' }}
    onDoubleClick={onPlay} role="row" tabIndex={0}
    onKeyDown={e => { if (e.key === 'Enter') onPlay(); }}>
    <span style={rowStyles.index}>{isPlaying ? '▶' : index}</span>
    <div style={{ flex: 1 }}>
      <div style={{ fontWeight: isPlaying ? 'bold' : 'normal', color: isPlaying ? '#1db954' : '#fff' }}>{song.title}</div>
      <div style={{ fontSize: '0.8rem', color: '#888' }}>{song.artist}</div>
    </div>
    <span style={{ color: '#888', fontSize: '0.85rem' }}>{song.genre}</span>
    <span style={{ color: '#888', fontSize: '0.85rem', minWidth: '3rem', textAlign: 'right' }}>
      {song.duration ? `${Math.floor(song.duration / 60)}:${(song.duration % 60).toString().padStart(2, '0')}` : '--'}
    </span>
    <button style={{ ...rowStyles.btn, color: liked ? '#e53e3e' : '#888' }} onClick={e => { e.stopPropagation(); onLike(); }}>
      ♥ {song.likes?.length || 0}
    </button>
    <button style={{ ...rowStyles.btn, background: '#1db954', color: '#000' }} onClick={onPlay}>▶</button>
  </div>
);

const styles = {
  container: { padding: '2rem', maxWidth: '1100px', margin: '0 auto' },
  greeting: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' },
  greetText: { fontSize: '1.6rem', fontWeight: 'bold' },
  greetActions: { display: 'flex', gap: '0.75rem' },
  actionBtn: { background: '#1db954', color: '#000', border: 'none', padding: '0.6rem 1.2rem', borderRadius: '20px', fontWeight: 'bold', cursor: 'pointer' },
  actionBtnSecondary: { background: 'transparent', color: '#fff', border: '1px solid #444', padding: '0.6rem 1.2rem', borderRadius: '20px', cursor: 'pointer' },
  error: { background: '#2d1515', border: '1px solid #e53e3e', color: '#fc8181', padding: '0.7rem', borderRadius: '8px', marginBottom: '1rem' },
  searchWrapper: { marginBottom: '2rem' },
  searchInput: { width: '100%', padding: '0.8rem 1.2rem', borderRadius: '30px', border: '1px solid #333', background: '#1e1e1e', color: '#fff', fontSize: '1rem', outline: 'none', boxSizing: 'border-box' },
  section: { marginBottom: '2.5rem' },
  sectionTitle: { fontSize: '1.3rem', fontWeight: 'bold', marginBottom: '1rem' },
  row: { display: 'flex', gap: '1rem', flexWrap: 'wrap' },
  songList: { display: 'flex', flexDirection: 'column' },
  playerBar: { position: 'fixed', bottom: 0, left: 0, right: 0, background: '#181818', borderTop: '1px solid #2a2a2a', padding: '0.75rem 2rem', display: 'flex', alignItems: 'center', gap: '2rem', zIndex: 200 },
  playerInfo: { minWidth: '180px' },
  playerTitle: { fontWeight: 'bold', fontSize: '0.95rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '180px' },
  playerArtist: { fontSize: '0.8rem', color: '#888' },
  playerCenter: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' },
  controls: { display: 'flex', gap: '1rem', alignItems: 'center' },
  controlBtn: { background: 'transparent', border: 'none', color: '#aaa', fontSize: '1.3rem', cursor: 'pointer', padding: '0.2rem' },
  playBtn: { background: '#fff', border: 'none', color: '#000', fontSize: '1.1rem', borderRadius: '50%', width: '38px', height: '38px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  progressRow: { display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%', maxWidth: '500px' },
  progressBar: { flex: 1, accentColor: '#1db954', cursor: 'pointer' },
  timeLabel: { fontSize: '0.75rem', color: '#888', minWidth: '2.5rem', textAlign: 'center' },
  playerVolume: { display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: '130px' },
};

const cardStyles = {
  card: { background: '#1e1e1e', borderRadius: '10px', padding: '0.75rem', cursor: 'pointer', transition: 'background 0.2s', userSelect: 'none' },
  cover: { borderRadius: '6px', marginBottom: '0.6rem', width: '100%' },
  title: { fontWeight: 'bold', fontSize: '0.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  artist: { fontSize: '0.75rem', color: '#888', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  iconBtn: { background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '0.85rem', padding: '0' },
};

const rowStyles = {
  row: { display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.6rem 0.75rem', borderRadius: '8px', cursor: 'pointer', transition: 'background 0.15s', borderBottom: '1px solid #1e1e1e' },
  index: { color: '#888', minWidth: '1.5rem', textAlign: 'center', fontSize: '0.85rem' },
  btn: { background: 'transparent', border: 'none', cursor: 'pointer', padding: '0.3rem 0.6rem', borderRadius: '6px', fontSize: '0.85rem', color: '#888' },
};

export default UserDashboard;
