import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?query=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="home-container">
      <header className="header">
        <h1 className="logo">🎵 Musicify</h1>
        <div className="nav-buttons">
          <button className="btn-outline" onClick={() => navigate("/login")}>
            Login
          </button>
          <button className="btn-filled" onClick={() => navigate("/signup")}>
            Create Account
          </button>
        </div>
      </header>

      <main className="main">
        <section className="welcome">
          <h2>
            Welcome to <span className="highlight">Musicify</span>
          </h2>
          <p>Stream, upload, and organize your music — all in one beautiful place.</p>
        </section>

        <form className="search-form" onSubmit={handleSearch}>
          <input
            type="search"
            placeholder="Search music by title, artist, or genre"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            required
          />
          <button type="submit" className="btn-filled">Search</button>
        </form>

        <section className="features">
          {[
            {
              title: "Stream Music",
              desc: "Enjoy high-quality audio streaming anytime, anywhere.",
            },
            {
              title: "Upload & Share",
              desc: "Upload your favorite tracks and share them with the world.",
            },
            {
              title: "Create Playlists",
              desc: "Build and manage playlists to suit every mood and occasion.",
            },
          ].map((feature, idx) => (
            <div key={idx} className="feature-card">
              <h4>{feature.title}</h4>
              <p>{feature.desc}</p>
            </div>
          ))}
        </section>

        <section className="popular">
          <h3>Popular Songs</h3>
          <ul>
            {[
              { id: 1, title: "Imagine", artist: "John Lennon" },
              { id: 2, title: "Bohemian Rhapsody", artist: "Queen" },
              { id: 3, title: "Shape of You", artist: "Ed Sheeran" },
            ].map((song) => (
              <li key={song.id}>
                <span>
                  <strong>{song.title}</strong> — {song.artist}
                </span>
                <button
                  className="btn-outline small"
                  onClick={() => navigate(`/song/${song.id}`)}
                >
                  Play
                </button>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="footer">
        <small>© 2025 Musicify. All rights reserved.</small>
      </footer>

      <style>{`
        :root {
          --dark-blue: #1a2a6c;
          --light-blue: #4b6cb7;
          --coral: #ff6f61;
          --coral-light: #ff9a87;
        }

        .home-container {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background: linear-gradient(135deg, var(--dark-blue), var(--light-blue));
          color: white;
          font-family: 'Segoe UI', sans-serif;
        }

        .header {
          padding: 1rem 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: rgba(0,0,0,0.3);
          backdrop-filter: blur(8px);
        }

        .logo {
          font-size: 2rem;
          font-weight: bold;
          background: linear-gradient(90deg, var(--coral-light), var(--coral));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .nav-buttons button {
          margin-left: 1rem;
        }

        .main {
          flex: 1;
          padding: 2rem;
          text-align: center;
        }

        .welcome h2 {
          font-size: 2.5rem;
        }

        .highlight {
          color: var(--coral);
        }

        .welcome p {
          font-size: 1.2rem;
          margin-top: 0.5rem;
        }

        .search-form {
          margin: 2rem auto;
          max-width: 600px;
          display: flex;
          gap: 1rem;
          justify-content: center;
        }

        .search-form input {
          flex: 1;
          padding: 0.75rem 1rem;
          border-radius: 50px;
          border: none;
          outline: none;
          font-size: 1rem;
        }

        .features {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 1.5rem;
          margin-top: 2rem;
        }

        .feature-card {
          background: rgba(255, 255, 255, 0.1);
          padding: 1.5rem;
          border-radius: 12px;
          width: 300px;
          transition: background 0.3s ease;
        }

        .feature-card:hover {
          background: rgba(255, 255, 255, 0.2);
        }

        .feature-card h4 {
          color: var(--coral);
          margin-bottom: 0.5rem;
        }

        .popular {
          max-width: 600px;
          margin: 3rem auto 2rem;
        }

        .popular ul {
          list-style: none;
          padding: 0;
        }

        .popular li {
          background: rgba(255,255,255,0.1);
          margin: 0.5rem 0;
          padding: 0.75rem 1rem;
          border-radius: 8px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .footer {
          padding: 1rem;
          text-align: center;
          background: rgba(0,0,0,0.3);
        }

        .btn-filled {
          background-color: var(--coral);
          color: white;
          padding: 0.5rem 1rem;
          border: none;
          border-radius: 30px;
          font-weight: 600;
          box-shadow: 0 4px 12px rgba(255, 111, 97, 0.5);
        }

        .btn-filled:hover {
          background-color: var(--coral-light);
        }

        .btn-outline {
          background: transparent;
          color: var(--coral);
          border: 2px solid var(--coral);
          padding: 0.5rem 1rem;
          border-radius: 30px;
          font-weight: 600;
        }

        .btn-outline:hover {
          background-color: var(--coral);
          color: white;
        }

        .small {
          font-size: 0.875rem;
          padding: 0.25rem 0.75rem;
        }

        @media (max-width: 768px) {
          .features {
            flex-direction: column;
            align-items: center;
          }

          .search-form {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
};

export default Home;
