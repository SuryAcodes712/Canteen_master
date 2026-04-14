import { Link, useLocation } from 'react-router-dom';
import { Utensils, Clock, UserCircle, Menu, Search, Moon, Sun, Monitor, ChevronDown } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [theme, setTheme] = useState('system');
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const location = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    const savedTheme = localStorage.getItem('app-theme') || 'system';
    setTheme(savedTheme);
    applyTheme(savedTheme);
  }, []);

  const applyTheme = (newTheme) => {
    if (newTheme === 'system') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', newTheme);
    }
  };

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('app-theme', newTheme);
    applyTheme(newTheme);
    setShowThemeMenu(false);
  };

  const isAdminPage = location.pathname.includes('/admin');

  return (
    <nav className="navbar">
      <div className="navbar-container container">
        {/* Left: Logo */}
        <Link to="/" className="navbar-logo">
          <Utensils className="logo-icon" size={28} />
          <span className="gradient-text font-bold">canteen.</span>
        </Link>
        
        {/* Middle: Search Bar (Zomato Style) completely hidden for Admin via conditionally skipping render */}
        {!isAdminPage && (
          <div className="navbar-search-wrapper">
            <div className="navbar-search">
              <Search size={18} className="search-icon" />
              <input 
                type="text" 
                placeholder="Search for fast food, beverages, or meals..." 
                className="search-input"
              />
            </div>
          </div>
        )}

        {/* Mobile Toggle */}
        <div className="menu-toggle" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          <Menu size={24} />
        </div>

        {/* Right: Nav Links & Tools */}
        <ul className={`nav-links ${isMenuOpen ? 'active' : ''}`}>
          <li>
            <Link to="/menu" onClick={() => setIsMenuOpen(false)}>Order Menu</Link>
          </li>
          <li>
            <Link to="/status" onClick={() => setIsMenuOpen(false)}>
              <div className="nav-item-icon">
                <Clock size={16} />
                <span>My Token</span>
              </div>
            </Link>
          </li>
          <li>
            <Link to="/admin" onClick={() => setIsMenuOpen(false)}>Admin</Link>
          </li>
          
          {/* Theme Switcher Dropdown */}
          <li className="theme-switcher-wrapper">
            <div className="theme-btn" onClick={() => setShowThemeMenu(!showThemeMenu)}>
              {theme === 'system' && <Monitor size={18} />}
              {theme === 'light' && <Sun size={18} />}
              {theme === 'dark' && <Moon size={18} />}
              <span className="theme-text">Theme</span>
              <ChevronDown size={14} className={`chevron ${showThemeMenu ? 'active' : ''}`} />
            </div>
            
            {showThemeMenu && (
              <div className="theme-dropdown glass-panel">
                <button className={`theme-opt ${theme === 'light' ? 'active' : ''}`} onClick={() => handleThemeChange('light')}>
                  <Sun size={16} /> Light
                </button>
                <button className={`theme-opt ${theme === 'dark' ? 'active' : ''}`} onClick={() => handleThemeChange('dark')}>
                  <Moon size={16} /> Dark
                </button>
                <button className={`theme-opt ${theme === 'system' ? 'active' : ''}`} onClick={() => handleThemeChange('system')}>
                  <Monitor size={16} /> System
                </button>
              </div>
            )}
          </li>

          <li>
            {user ? (
              <Link to="/profile" className="btn btn-secondary btn-sm" onClick={() => setIsMenuOpen(false)}>
                <UserCircle size={18} /> {user.email.split('@')[0]}
              </Link>
            ) : (
              <Link to="/login" className="btn btn-primary btn-sm login-btn" onClick={() => setIsMenuOpen(false)}>
                <UserCircle size={18} /> Login
              </Link>
            )}
          </li>
        </ul>
      </div>
    </nav>
  );
}

export default Navbar;
