import { Link } from 'react-router-dom';

import { useState } from 'react';
function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <a href="#home" className="logo" onClick={closeMenu}>
        Portfolio<span>Hub.</span>
      </a>

      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation"
        aria-expanded={menuOpen}
      >
        {menuOpen ? '✕' : '☰'}
      </button>

      <div className={`nav-links ${menuOpen ? 'active' : ''}`}>
        <a href="#home" onClick={closeMenu}>Home</a>
        <a href="#features" onClick={closeMenu}>Features</a>
        <a href="#how-it-works" onClick={closeMenu}>How It Works</a>
        <a href="#templates" onClick={closeMenu}>Templates</a>
        <a href="#about" onClick={closeMenu}>About</a>
      </div>

      <div className="nav-actions">
        <Link to="/login" className="login-link">
          Log In
        </Link>

        <Link to="/register" className="btn btn-primary">
          Get Started
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;
