import React, { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, isOwner, isAdmin, logoutUser } = useContext(AuthContext);
  const { isDark, toggleTheme } = useTheme();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar navbar-expand-lg sticky-top navbar-warm py-2.5 shadow-sm">
      <div className="container px-3 px-md-4">
        
        {/* Brand Logo & Name */}
        <Link className="navbar-brand d-flex align-items-center gap-2 text-decoration-none" to="/">
          <div 
            className="rounded-circle d-flex align-items-center justify-content-center shadow-sm"
            style={{ 
              width: '40px', 
              height: '40px', 
              backgroundColor: 'var(--primary-terracotta)', 
              color: '#FFFFFF' 
            }}
          >
            <i className="bi bi-shop-window fs-5"></i>
          </div>
          <div>
            <span className="fw-bold fs-4 d-block lh-1 font-serif" style={{ color: 'var(--text-heading)' }}>
              Restro<span style={{ color: 'var(--primary-terracotta)' }}>Haven</span>
            </span>
            <small className="text-muted d-block" style={{ fontSize: '10px', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600 }}>
              Dine & Reserve
            </small>
          </div>
        </Link>

        {/* Action icons for mobile (Theme Switch + Nav Toggler) */}
        <div className="d-flex align-items-center gap-2 d-lg-none">
          <button
            onClick={toggleTheme}
            className="theme-toggle-btn"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Theme"
          >
            {isDark ? (
              <i className="bi bi-sun-fill fs-5"></i>
            ) : (
              <i className="bi bi-moon-stars-fill fs-6"></i>
            )}
          </button>

          <button
            className="navbar-toggler border-0 shadow-none px-2"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#mainNavbar"
            aria-controls="mainNavbar"
            aria-expanded="false"
            aria-label="Toggle navigation"
            style={{ color: 'var(--text-heading)' }}
          >
            <i className="bi bi-list fs-2"></i>
          </button>
        </div>

        {/* Collapsible Content */}
        <div className="collapse navbar-collapse" id="mainNavbar">
          {/* Main Navigation Links */}
          <ul className="navbar-nav mx-auto align-items-lg-center gap-1 my-3 my-lg-0">
            <li className="nav-item">
              <Link 
                className={`nav-link px-3 py-2 rounded-pill fw-semibold ${isActive('/') ? 'active text-white' : ''}`}
                style={isActive('/') ? { backgroundColor: 'var(--primary-terracotta)' } : { color: 'var(--text-body)' }}
                to="/"
              >
                <i className="bi bi-compass me-1"></i> Explore
              </Link>
            </li>

            <li className="nav-item">
              <Link 
                className={`nav-link px-3 py-2 rounded-pill fw-semibold ${isActive('/menu') ? 'active text-white' : ''}`}
                style={isActive('/menu') ? { backgroundColor: 'var(--primary-terracotta)' } : { color: 'var(--text-body)' }}
                to="/menu"
              >
                <i className="bi bi-egg-fried me-1"></i> Dishes & Menu
              </Link>
            </li>

            <li className="nav-item">
              <Link 
                className={`nav-link px-3 py-2 rounded-pill fw-semibold ${isActive('/book-table') ? 'active text-white' : ''}`}
                style={isActive('/book-table') ? { backgroundColor: 'var(--primary-terracotta)' } : { color: 'var(--text-body)' }}
                to="/book-table"
              >
                <i className="bi bi-calendar-event me-1"></i> Book a Table
              </Link>
            </li>

            {/* Bookings and Orders (accessible to all authenticated diners and partners) */}
            {isAuthenticated && !isAdmin && (
              <>
                <li className="nav-item">
                  <Link 
                    className={`nav-link px-3 py-2 rounded-pill fw-semibold ${isActive('/my-bookings') ? 'active text-white' : ''}`}
                    style={isActive('/my-bookings') ? { backgroundColor: 'var(--primary-terracotta)' } : { color: 'var(--text-body)' }}
                    to="/my-bookings"
                  >
                    <i className="bi bi-bookmark-check me-1"></i> My Bookings
                  </Link>
                </li>
                <li className="nav-item">
                  <Link 
                    className={`nav-link px-3 py-2 rounded-pill fw-semibold ${isActive('/my-orders') ? 'active text-white' : ''}`}
                    style={isActive('/my-orders') ? { backgroundColor: 'var(--primary-terracotta)' } : { color: 'var(--text-body)' }}
                    to="/my-orders"
                  >
                    <i className="bi bi-bag-check me-1"></i> My Orders
                  </Link>
                </li>
              </>
            )}

            {/* Restaurant Owner Quick Link */}
            {isOwner && (
              <li className="nav-item">
                <Link 
                  className={`nav-link px-3 py-2 rounded-pill fw-bold text-white shadow-sm`}
                  style={{ backgroundColor: 'var(--accent-amber)' }}
                  to="/owner"
                >
                  <i className="bi bi-speedometer2 me-1"></i> Owner Dashboard
                </Link>
              </li>
            )}

            {/* Super Admin Console (only visible when authenticated as super admin) */}
            {isAdmin && (
              <li className="nav-item">
                <Link 
                  className="nav-link px-3 py-2 rounded-pill fw-bold text-white shadow-sm bg-dark"
                  to="/admin"
                >
                  <i className="bi bi-shield-lock me-1"></i> Admin Panel
                </Link>
              </li>
            )}
          </ul>

          {/* Right Action Group: Theme Toggle + Partner portal + Customer Auth */}
          <div className="d-flex flex-column flex-lg-row align-items-lg-center gap-2 pt-2 pt-lg-0 border-top border-lg-0 mt-2 mt-lg-0" style={{ borderColor: 'var(--border-subtle)' }}>
            
            {/* Desktop Theme Switcher */}
            <button
              onClick={toggleTheme}
              className="theme-toggle-btn d-none d-lg-inline-flex me-1"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle Theme"
            >
              {isDark ? (
                <i className="bi bi-sun-fill fs-5"></i>
              ) : (
                <i className="bi bi-moon-stars-fill fs-6"></i>
              )}
            </button>

            {/* Host Your Restaurant (Partner Portal) - prominent for unauthenticated or customers */}
            {!isOwner && !isAdmin && (
              <Link 
                to="/owner/login" 
                className="btn btn-warm-subtle btn-sm fw-semibold d-inline-flex align-items-center gap-1.5 px-3 py-2 rounded-pill"
                style={{ color: 'var(--primary-terracotta)', border: '1px solid var(--border-subtle)' }}
              >
                <i className="bi bi-building-add"></i>
                <span>Host Your Restaurant</span>
              </Link>
            )}

            {/* Customer Authentication */}
            {isAuthenticated ? (
              <div className="d-flex align-items-center gap-2">
                <div 
                  className="d-flex align-items-center gap-2 px-3 py-1.5 rounded-pill"
                  style={{ backgroundColor: 'var(--bg-warm-tint)', border: '1px solid var(--border-subtle)' }}
                >
                  <div 
                    className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold shadow-sm"
                    style={{ width: '30px', height: '30px', backgroundColor: 'var(--primary-terracotta)', fontSize: '13px' }}
                  >
                    {user?.fullName?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div className="d-flex flex-column text-start">
                    <span className="fw-bold small lh-1" style={{ color: 'var(--text-heading)' }}>
                      {user?.fullName?.split(' ')[0] || 'User'}
                    </span>
                    <span className="text-muted" style={{ fontSize: '10px' }}>
                      {isAdmin ? 'Administrator' : isOwner ? 'Partner' : 'Customer'}
                    </span>
                  </div>
                </div>

                <button 
                  onClick={handleLogout} 
                  className="btn btn-sm rounded-circle d-flex align-items-center justify-content-center"
                  style={{ 
                    width: '38px', 
                    height: '38px', 
                    backgroundColor: 'var(--bg-warm-tint)', 
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-muted)'
                  }}
                  title="Sign Out"
                >
                  <i className="bi bi-box-arrow-right"></i>
                </button>
              </div>
            ) : (
              <div className="d-flex align-items-center gap-2">
                <Link 
                  to="/login" 
                  className="btn btn-sm fw-semibold px-3.5 py-2 text-decoration-none"
                  style={{ color: 'var(--text-heading)' }}
                >
                  Sign In
                </Link>
                <Link 
                  to="/register" 
                  className="btn btn-terracotta btn-sm py-2 px-4 shadow-sm"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

        </div>

      </div>
    </nav>
  );
};

export default Navbar;
