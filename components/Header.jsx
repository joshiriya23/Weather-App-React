// Header component — navigation, logo, and search
import React, { useState } from 'react';

const Header = ({ onSearch, darkMode, toggleDarkMode }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [navActive, setNavActive] = useState('Home');

  const navLinks = ['Home', 'Forecast', 'About'];

  const handleNavClick = (link) => {
    setNavActive(link);
    setMenuOpen(false);
  };

  return (
    <header className="header">
      <div className="header-inner">
        {/* Logo */}
        <div className="logo">
          <span className="logo-icon">⛅</span>
          <span className="logo-text">Weather<strong>Forecast</strong></span>
        </div>

        {/* Desktop Nav */}
        <nav className={`nav ${menuOpen ? 'nav--open' : ''}`}>
          {navLinks.map((link) => (
            <a
              key={link}
              href="#"
              className={`nav-link ${navActive === link ? 'nav-link--active' : ''}`}
              onClick={() => handleNavClick(link)}
            >
              {link}
            </a>
          ))}
        </nav>

        {/* Right side controls */}
        <div className="header-controls">
          {/* Dark mode toggle */}
          <button
            className="theme-toggle"
            onClick={toggleDarkMode}
            aria-label="Toggle dark mode"
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? '☀️' : '🌙'}
          </button>

          {/* Mobile hamburger */}
          <button
            className="hamburger"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <span className={`bar ${menuOpen ? 'bar--open' : ''}`}></span>
            <span className={`bar ${menuOpen ? 'bar--open' : ''}`}></span>
            <span className={`bar ${menuOpen ? 'bar--open' : ''}`}></span>
          </button>
        </div>
      </div>

      {/* Mobile nav dropdown */}
      {menuOpen && (
        <nav className="nav-mobile">
          {navLinks.map((link) => (
            <a
              key={link}
              href="#"
              className={`nav-mobile-link ${navActive === link ? 'nav-mobile-link--active' : ''}`}
              onClick={() => handleNavClick(link)}
            >
              {link}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
};

export default Header;
