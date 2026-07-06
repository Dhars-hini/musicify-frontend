import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';

const Upload = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    artist: '',
    genre: '',
    duration: '',
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected && !selected.type.startsWith('audio/')) {
      setError('Please select a valid audio file');
      return;
    }
    setFile(selected);
    setError('');

    // Auto-fill duration using HTML5 Audio API
    if (selected) {
      const audio = document.createElement('audio');
      audio.src = URL.createObjectURL(selected);
      audio.onloadedmetadata = () => {
        setFormData(prev => ({ ...prev, duration: Math.round(audio.duration).toString() }));
        URL.revokeObjectURL(audio.src);
      };
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!file) {
      setError('Please select an audio file');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const data = new FormData();
      data.append('file', file);
      data.append('title', formData.title);
      data.append('artist', formData.artist);
      data.append('genre', formData.genre);
      data.append('duration', formData.duration);

      await axios.post(`${process.env.REACT_APP_API_URL}/music/upload`, data, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      });

      setSuccess('Song uploaded successfully!');
      setFormData({ title: '', artist: '', genre: '', duration: '' });
      setFile(null);
      document.getElementById('fileInput').value = '';

      setTimeout(() => navigate('/user/dashboard'), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#121212', color: '#fff' }}>
      <Navbar />
      <div style={styles.container}>
        <div style={styles.card}>
          <h2 style={styles.heading}>Upload a Song</h2>

          {error && <div style={styles.error}>{error}</div>}
          {success && <div style={styles.success}>{success}</div>}

          <form onSubmit={handleSubmit} style={styles.form}>
            <label style={styles.label}>Audio File *</label>
            <input
              id="fileInput"
              type="file"
              accept="audio/*"
              onChange={handleFileChange}
              style={styles.fileInput}
            />
            {file && (
              <p style={{ color: '#1db954', fontSize: '0.85rem', margin: '0.3rem 0 0' }}>
                Selected: {file.name}
              </p>
            )}

            <label style={styles.label}>Title *</label>
            <input
              type="text"
              name="title"
              placeholder="Song title"
              value={formData.title}
              onChange={handleChange}
              required
              style={styles.input}
            />

            <label style={styles.label}>Artist</label>
            <input
              type="text"
              name="artist"
              placeholder="Artist name"
              value={formData.artist}
              onChange={handleChange}
              style={styles.input}
            />

            <label style={styles.label}>Genre</label>
            <input
              type="text"
              name="genre"
              placeholder="e.g. Pop, Rock, Classical"
              value={formData.genre}
              onChange={handleChange}
              style={styles.input}
            />

            <label style={styles.label}>Duration (seconds)</label>
            <input
              type="number"
              name="duration"
              placeholder="Auto-filled when file selected"
              value={formData.duration}
              onChange={handleChange}
              required
              min="1"
              style={styles.input}
            />

            <button type="submit" style={styles.button} disabled={loading}>
              {loading ? 'Uploading...' : 'Upload Song'}
            </button>
          </form>

          <button style={styles.backBtn} onClick={() => navigate('/user/dashboard')}>
            ← Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'flex-start',
    padding: '3rem 1rem',
  },
  card: {
    background: '#1e1e1e',
    borderRadius: '16px',
    padding: '2.5rem',
    width: '100%',
    maxWidth: '480px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
  },
  heading: {
    fontSize: '1.6rem',
    marginBottom: '1.5rem',
    color: '#1db954',
    textAlign: 'center',
  },
  error: {
    background: '#2d1515',
    border: '1px solid #e53e3e',
    color: '#fc8181',
    padding: '0.7rem 1rem',
    borderRadius: '8px',
    marginBottom: '1rem',
    fontSize: '0.9rem',
  },
  success: {
    background: '#1a2e1a',
    border: '1px solid #1db954',
    color: '#1db954',
    padding: '0.7rem 1rem',
    borderRadius: '8px',
    marginBottom: '1rem',
    fontSize: '0.9rem',
    textAlign: 'center',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  label: {
    fontSize: '0.85rem',
    color: '#aaa',
    marginTop: '0.5rem',
  },
  input: {
    padding: '0.75rem 1rem',
    borderRadius: '10px',
    border: '1px solid #333',
    background: '#2a2a2a',
    color: '#fff',
    fontSize: '1rem',
    outline: 'none',
  },
  fileInput: {
    padding: '0.5rem 0',
    color: '#ccc',
    fontSize: '0.9rem',
  },
  button: {
    marginTop: '1rem',
    padding: '0.85rem',
    borderRadius: '10px',
    background: '#1db954',
    color: '#000',
    fontWeight: 'bold',
    fontSize: '1rem',
    border: 'none',
    cursor: 'pointer',
  },
  backBtn: {
    marginTop: '1rem',
    width: '100%',
    padding: '0.6rem',
    borderRadius: '10px',
    background: 'transparent',
    color: '#888',
    fontSize: '0.9rem',
    border: '1px solid #333',
    cursor: 'pointer',
  },
};

export default Upload;
