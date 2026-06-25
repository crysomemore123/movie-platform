import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const MovieContext = createContext();

export function MovieProvider({ children }) {
  const [movies, setMovies] = useState([]);
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('favoriteMovies');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const response = await axios.get(
          'https://raw.githubusercontent.com/lomsadze123/movie-api/refs/heads/main/data.json'
        );
        const data = Array.isArray(response.data) ? response.data : response.data.movies || [];
        setMovies(data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchMovies();
  }, []);

  const toggleFavorite = (movie) => {
    let updatedFavorites;
    const isAlreadyFav = favorites.some((fav) => fav.title === movie.title);

    if (isAlreadyFav) {
      updatedFavorites = favorites.filter((fav) => fav.title !== movie.title);
    } else {
      updatedFavorites = [...favorites, movie];
    }

    setFavorites(updatedFavorites);
    localStorage.setItem('favoriteMovies', JSON.stringify(updatedFavorites));
  };

  return (
    <MovieContext.Provider value={{ movies, favorites, toggleFavorite }}>
      {children}
    </MovieContext.Provider>
  );
}

function Sidebar() {
  return (
    <nav className="sidebar">
      <div className="nav-top">
        <div className="nav-logo">🎬</div>
        <div className="nav-menu">
          <span className="menu-item active">🏠</span>
          <span className="menu-item">🎞️</span>
          <span className="menu-item">📺</span>
          <span className="menu-item">🔖</span>
        </div>
      </div>
      <div className="nav-profile">
        <img src="https://picsum.photos/40" alt="Avatar" />
      </div>
    </nav>
  );
}

function MovieCard({ movie }) {
  const { favorites, toggleFavorite } = useContext(MovieContext);
  const isFav = favorites.some((fav) => fav.title === movie.title);

  const imageUrl = movie.thumbnail?.regular?.large || 
                   movie.thumbnail?.regular?.medium || 
                   movie.thumbnail?.regular?.small;

  return (
    <div className="movie-card">
      <div className="card-media">
        <img src={imageUrl} alt={movie.title} />
        <button 
          className={`bookmark-btn ${isFav ? 'bookmarked' : ''}`} 
          onClick={() => toggleFavorite(movie)}
        >
          {isFav ? '🔖' : '🏳️'}
        </button>
      </div>
      <div className="card-details">
        <div className="meta-info">
          <span>{movie.year}</span>
          <span className="dot">•</span>
          <span>{movie.category === 'Movie' ? '🎬 Movie' : '📺 TV Series'}</span>
          <span className="dot">•</span>
          <span>{movie.rating}</span>
        </div>
        <h3 className="movie-title">{movie.title}</h3>
      </div>
    </div>
  );
}

function AppContent() {
  const { movies } = useContext(MovieContext);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="main-content">
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input type="text" placeholder="Search for movies or TV series" disabled />
        </div>
        <section className="content-section">
          <h2 className="section-title">TV Series</h2>
          <div className="movies-grid">
            {movies.map((movie, index) => (
              <MovieCard key={movie.title || index} movie={movie} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <MovieProvider>
      <AppContent />
    </MovieProvider>
  );
}