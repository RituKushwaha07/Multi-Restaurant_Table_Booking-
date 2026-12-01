import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import API from '../../services/api';
import { AuthContext } from '../../context/AuthContext';

const OwnerLogin = () => {
  const navigate = useNavigate();
  const { loginUser } = useContext(AuthContext);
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
      // Calls dedicated owner-login endpoint enforcing RESTAURANT_OWNER role
      const res = await API.post('/auth/owner-login', formData);
      loginUser(res.data);
      toast.success(`Welcome to your Partner Dashboard, ${res.data.user?.fullName || 'Partner'}! 🍽️`);
      navigate('/owner');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid partner credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoOwner = () => {
    setFormData({ email: 'ritu@gmail.com', password: '123456' });
  };

  return (
    <div className="min-vh-100 d-flex flex-column justify-content-center py-5 px-3" style={{ backgroundColor: 'var(--bg-canvas)' }}>
      <div className="container" style={{ maxWidth: '1000px' }}>
        
        {/* Top Brand Link */}
        <div className="text-center mb-4">
          <Link to="/" className="text-decoration-none d-inline-flex align-items-center gap-2">
            <div 
              className="rounded-circle d-flex align-items-center justify-content-center text-white shadow-sm"
              style={{ width: '40px', height: '40px', backgroundColor: 'var(--primary-terracotta)' }}
            >
              <i className="bi bi-shop-window fs-5"></i>
            </div>
            <span className="fw-bold fs-3 font-serif" style={{ color: 'var(--text-heading)' }}>
              Restro<span style={{ color: 'var(--primary-terracotta)' }}>Haven</span>
            </span>
          </Link>
          <div className="d-flex justify-content-center mt-2">
            <span className="culinary-badge" style={{ backgroundColor: 'var(--bg-terracotta-light)', color: 'var(--primary-terracotta)' }}>
              <i className="bi bi-building-check me-1"></i> Restaurant Partner Portal
            </span>
          </div>
        </div>

        {/* Auth Card */}
        <div className="culinary-card overflow-hidden">
          <div className="row g-0">
            
            {/* Left Column: Partner Visual & Highlights */}
            <div 
              className="col-lg-5 p-4 p-md-5 d-flex flex-column justify-content-between position-relative text-white"
              style={{
                backgroundImage: 'linear-gradient(rgba(36, 29, 24, 0.82), rgba(36, 29, 24, 0.92)), url(https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=900&q=80)',
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}
            >
              <div>
                <span className="badge rounded-pill px-3 py-2 fw-semibold mb-3" style={{ backgroundColor: 'var(--accent-amber)', color: '#241D18' }}>
                  For Restaurant Owners & Managers
                </span>
                <h3 className="fw-bold font-serif text-white mb-3">
                  Empower Your Restaurant's Daily Operations
                </h3>
                <p className="small text-light opacity-90 mb-4" style={{ lineHeight: '1.7' }}>
                  Manage live floor layouts, accept table reservations seamlessly, curate your digital menu, and monitor real-time dining orders.
                </p>

                <div className="d-flex flex-column gap-3 small">
                  <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-check-circle-fill text-warning"></i>
                    <span>Real-time table occupancy & guest reservation status</span>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-check-circle-fill text-warning"></i>
                    <span>Dynamic menu editing & category management</span>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-check-circle-fill text-warning"></i>
                    <span>Kitchen order tracking & guest confirmations</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-top border-secondary">
                <p className="small text-light m-0">
                  <i className="bi bi-headset me-2 text-warning"></i>
                  Partner Support: <strong>partner@restrohaven.com</strong>
                </p>
              </div>
            </div>

            {/* Right Column: Sign In Form */}
            <div className="col-lg-7 p-4 p-md-5 d-flex flex-column justify-content-center bg-white">
              <div className="mb-4">
                <h3 className="fw-bold" style={{ color: 'var(--text-heading)' }}>
                  Partner Sign In
                </h3>
                <p className="text-muted small">
                  Enter your registered restaurant owner credentials to access your control dashboard.
                </p>
              </div>

              {/* Demo Fill Helper */}
              <div 
                className="p-3 rounded-4 mb-4 d-flex align-items-center justify-content-between flex-wrap gap-2"
                style={{ backgroundColor: 'var(--bg-warm-tint)', border: '1px solid var(--border-subtle)' }}
              >
                <div>
                  <small className="fw-bold d-block" style={{ color: 'var(--text-heading)' }}>
                    <i className="bi bi-lightbulb-fill text-warning me-1"></i> Quick Demo Access
                  </small>
                  <small className="text-muted" style={{ fontSize: '11px' }}>
                    ritu@gmail.com / 123456
                  </small>
                </div>
                <button
                  type="button"
                  onClick={fillDemoOwner}
                  className="btn btn-sm btn-warm-subtle rounded-pill px-3 py-1 fw-semibold"
                  style={{ border: '1px solid var(--border-strong)', color: 'var(--primary-terracotta)' }}
                >
                  Autofill Credentials
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold small" style={{ color: 'var(--text-heading)' }}>
                    Business Email
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light text-muted border-end-0">
                      <i className="bi bi-envelope"></i>
                    </span>
                    <input
                      type="email"
                      name="email"
                      className="form-control border-start-0 ps-0"
                      placeholder="owner@yourrestaurant.com"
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
                  <div className="input-group">
                    <span className="input-group-text bg-light text-muted border-end-0">
                      <i className="bi bi-lock"></i>
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      className="form-control border-start-0 border-end-0 ps-0"
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                    />
                    <button
                      type="button"
                      className="btn btn-light border border-start-0 text-muted"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      <i className={`bi bi-eye${showPassword ? '-slash' : ''}`}></i>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-terracotta w-100 py-2.5 mb-3 shadow-sm"
                  style={{ borderRadius: '12px' }}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Authenticating Partner...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-box-arrow-in-right me-1"></i>
                      Sign In to Partner Dashboard
                    </>
                  )}
                </button>
              </form>

              <div className="text-center pt-3 border-top mt-2" style={{ borderColor: 'var(--border-subtle)' }}>
                <p className="text-muted small mb-2">
                  New restaurant?{' '}
                  <Link to="/owner/register" className="fw-bold text-decoration-none" style={{ color: 'var(--primary-terracotta)' }}>
                    Register your restaurant today &rarr;
                  </Link>
                </p>
                <p className="text-muted small m-0">
                  Looking to book a table as a customer?{' '}
                  <Link to="/login" className="text-secondary text-decoration-none fw-semibold">
                    Customer Sign In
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

export default OwnerLogin;
