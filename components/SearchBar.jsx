// SearchBar — city input with recent searches dropdown and geolocation button
import React, { useState, useEffect, useRef } from 'react';

const SearchBar = ({ onSearch, onGeolocate, loading }) => {
  const [query, setQuery] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState([]);
  const inputRef = useRef(null);
  const wrapperRef = useRef(null);

  // Load search history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('weatherSearchHistory');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowHistory(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const saveToHistory = (city) => {
    const trimmed = city.trim();
    if (!trimmed) return;
    const updated = [trimmed, ...history.filter((h) => h.toLowerCase() !== trimmed.toLowerCase())].slice(0, 8);
    setHistory(updated);
    localStorage.setItem('weatherSearchHistory', JSON.stringify(updated));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    saveToHistory(query);
    onSearch(query.trim());
    setShowHistory(false);
  };

  const handleHistoryClick = (city) => {
    setQuery(city);
    onSearch(city);
    setShowHistory(false);
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('weatherSearchHistory');
  };

  return (
    <div className="search-wrapper" ref={wrapperRef}>
      <form className="search-form" onSubmit={handleSubmit}>
        <div className="search-input-group">
          <span className="search-icon">🔍</span>
          <input
            ref={inputRef}
            type="text"
            className="search-input"
            placeholder="Search city... e.g. Mumbai, London, Tokyo"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => history.length > 0 && setShowHistory(true)}
            autoComplete="off"
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              onClick={() => { setQuery(''); inputRef.current.focus(); }}
              aria-label="Clear"
            >
              ✕
            </button>
          )}
        </div>

        <button type="submit" className="search-btn" disabled={loading}>
          {loading ? <span className="btn-spinner"></span> : 'Search'}
        </button>

        {/* Geolocation button */}
        <button
          type="button"
          className="geo-btn"
          onClick={onGeolocate}
          title="Use my location"
          disabled={loading}
        >
          📍
        </button>
      </form>

      {/* Recent searches dropdown */}
      {showHistory && history.length > 0 && (
        <div className="search-history">
          <div className="search-history-header">
            <span>Recent searches</span>
            <button onClick={clearHistory} className="clear-history-btn">Clear all</button>
          </div>
          {history.map((city, i) => (
            <button
              key={i}
              className="history-item"
              onClick={() => handleHistoryClick(city)}
            >
              <span className="history-icon">🕐</span>
              {city}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
