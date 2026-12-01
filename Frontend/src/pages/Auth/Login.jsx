import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import API from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const Login = () => {
  const navigate = useNavigate();
  const { loginUser } = useContext(AuthContext);
  const { isDark, toggleTheme } = useTheme();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.post('/auth/login', formData);
      loginUser(res.data);
      toast.success(`Welcome back, ${res.data.user?.fullName || 'Foodie'}!`);

      // Role-based navigation
      const role = res.data.user?.role;
      if (role === 'SUPER_ADMIN') {
        navigate('/admin');
      } else if (role === 'RESTAURANT_OWNER') {
        navigate('/owner');
      } else {
        navigate('/');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCustomer = () => {
    setFormData({ email: 'ritu.customer@gmail.com', password: '123456' });
  };

  return (
    <div className="min-vh-100 auth-page-bg d-flex flex-column justify-content-center py-4 px-3">
      <div className="container" style={{ maxWidth: '1020px' }}>

        {/* Top Utility Bar: Back to Home + Brand + Theme Switcher */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <Link
            to="/"
            className="btn-warm-subtle btn-sm text-decoration-none"
            style={{ padding: '0.45rem 0.95rem', fontSize: '0.84rem' }}
          >
            <i className="bi bi-arrow-left"></i>
            <span className="d-none d-sm-inline">Explore Restaurants</span>
          </Link>

          <Link to="/" className="text-decoration-none d-inline-flex align-items-center gap-2">
            <div
              className="rounded-circle d-flex align-items-center justify-content-center text-white shadow-sm"
              style={{ width: '40px', height: '40px', backgroundColor: 'var(--primary-terracotta)' }}
            >
              <i className="bi bi-shop-window fs-5"></i>
            </div>
            <span className="fw-bold fs-4 font-serif" style={{ color: 'var(--text-heading)' }}>
              Restro<span style={{ color: 'var(--primary-terracotta)' }}>Haven</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            className="theme-toggle-btn"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Theme"
          >
            {isDark ? <i className="bi bi-sun-fill fs-5"></i> : <i className="bi bi-moon-stars-fill fs-6"></i>}
          </button>
        </div>

        {/* Auth Card */}
        <div className="auth-card">
          <div className="row g-0">

            {/* Left Culinary Showcase Banner */}
            <div
              className="col-lg-5 p-4 p-md-5 d-flex flex-column justify-content-between text-white auth-hero-pane"
              style={{
                backgroundImage:
                  'linear-gradient(160deg, rgba(28, 20, 15, 0.72) 0%, rgba(20, 14, 10, 0.93) 100%), url(https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80)',
              }}
            >
              <div>
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                  <span
                    className="culinary-badge"
                    style={{ backgroundColor: 'rgba(217, 83, 40, 0.9)', color: '#FFFFFF' }}
                  >
                    <i className="bi bi-stars"></i> Dine & Delight
                  </span>
                  <span className="badge rounded-pill px-3 py-2" style={{ backgroundColor: 'rgba(255,255,255,0.14)', fontSize: '0.75rem' }}>
                    <i className="bi bi-star-fill text-warning me-1"></i> 4.9 · 15k+ Bookings
                  </span>
                </div>

                <h2 className="fw-bold font-serif text-white mb-2" style={{ lineHeight: '1.22' }}>
                  Your Table is Waiting
                </h2>
                <p className="small text-white-50 mb-4" style={{ lineHeight: '1.65' }}>
                  Sign in to reserve tables at curated restaurants, browse seasonal dishes, and track reservations & orders in real time.
                </p>

                <div className="d-flex flex-column gap-3 small">
                  <div className="d-flex align-items-center gap-3">
                    <span className="auth-perk-icon">
                      <i className="bi bi-calendar2-check"></i>
                    </span>
                    <span className="text-light">Instant table booking with confirmation code</span>
                  </div>
                  <div className="d-flex align-items-center gap-3">
                    <span className="auth-perk-icon">
                      <i className="bi bi-journal-richtext"></i>
                    </span>
                    <span className="text-light">Pre-explore menus, pricing & dietary tags</span>
                  </div>
                  <div className="d-flex align-items-center gap-3">
                    <span className="auth-perk-icon">
                      <i className="bi bi-chat-dots"></i>
                    </span>
                    <span className="text-light">Live booking & kitchen order tracking assistant</span>
                  </div>
                </div>
              </div>

              {/* Partner Portal Switcher */}
              <div className="auth-glass-box p-3 mt-4">
                <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
                  <span className="small fw-bold text-warning">
                    <i className="bi bi-shop me-1"></i> Restaurant Partner?
                  </span>
                  <span className="badge bg-warning text-dark rounded-pill" style={{ fontSize: '10px' }}>Owner Portal</span>
                </div>
                <p className="small text-white-50 mb-2" style={{ fontSize: '12px', lineHeight: '1.45' }}>
                  Manage tables, incoming reservations, menus, and live dining orders.
                </p>
                <Link
                  to="/owner/login"
                  className="btn btn-sm btn-light rounded-pill px-3 py-1 fw-bold text-dark text-decoration-none"
                >
                  Partner Sign In <i className="bi bi-arrow-right-short"></i>
                </Link>
              </div>
            </div>

            {/* Right Customer Sign In Form */}
            <div className="col-lg-7 p-4 p-md-5 d-flex flex-column justify-content-center">
              <div className="mb-3">
                <span className="culinary-badge mb-2">
                  <i className="bi bi-person-check"></i> Customer Sign In
                </span>
                <h2 className="fw-bold font-serif mb-1" style={{ color: 'var(--text-heading)' }}>
                  Welcome Back
                </h2>
                <p className="text-muted small m-0">
                  Enter your credentials to manage your reservations and dining orders.
                </p>
              </div>

              {/* Quick Demo Helper */}
              <div
                className="p-3 rounded-4 mb-4 d-flex align-items-center justify-content-between flex-wrap gap-2"
                style={{ backgroundColor: 'var(--bg-warm-tint)', border: '1px solid var(--border-subtle)' }}
              >
                <div>
                  <small className="fw-bold d-block" style={{ color: 'var(--text-heading)' }}>
                    <i className="bi bi-stars text-warning me-1"></i> Quick Customer Demo
                  </small>
                  <small className="text-muted" style={{ fontSize: '11.5px' }}>
                    ritu.customer@gmail.com / 123456
                  </small>
                </div>
                <button
                  type="button"
                  onClick={fillDemoCustomer}
                  className="btn-warm-subtle btn-sm"
                  style={{ padding: '0.35rem 0.9rem', fontSize: '0.8rem', color: 'var(--primary-terracotta)' }}
                >
                  <i className="bi bi-magic"></i> Autofill
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold small" style={{ color: 'var(--text-heading)' }}>
                    Email Address
                  </label>
                  <div className="auth-input-group">
                    <span className="auth-input-icon">
                      <i className="bi bi-envelope"></i>
                    </span>
                    <input
                      type="email"
                      name="email"
                      className="form-control"
                      placeholder="your.email@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold small" style={{ color: 'var(--text-heading)' }}>
                    Password
                  </label>
                  <div className="auth-input-group">
                    <span className="auth-input-icon">
                      <i className="bi bi-lock"></i>
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      className="form-control"
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                    />
                    <button
                      type="button"
                      className="auth-eye-btn"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      <i className={`bi bi-eye${showPassword ? '-slash' : ''}`}></i>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-terracotta w-100 mb-3"
                  style={{ borderRadius: '14px', padding: '0.78rem 1.5rem' }}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Signing In...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-box-arrow-in-right"></i>
                      <span>Sign In & Explore</span>
                    </>
                  )}
                </button>
              </form>

              <div className="text-center pt-3 border-top mt-2" style={{ borderColor: 'var(--border-subtle)' }}>
                <p className="text-muted small mb-2">
                  Don't have an account yet?{' '}
                  <Link to="/register" className="fw-bold text-decoration-none" style={{ color: 'var(--primary-terracotta)' }}>
                    Create Customer Account <i className="bi bi-arrow-right-short"></i>
                  </Link>
                </p>
                <p className="text-muted small m-0">
                  Want to list your restaurant?{' '}
                  <Link to="/owner/login" className="text-decoration-none fw-semibold" style={{ color: 'var(--text-heading)' }}>
                    Host Your Restaurant
                  </Link>
                </p>
              </div>

            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;
