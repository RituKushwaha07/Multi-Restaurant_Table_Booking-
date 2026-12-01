import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import API from '../../services/api';
import { AuthContext } from '../../context/AuthContext';

const OwnerRegister = () => {
  const navigate = useNavigate();
  const { loginUser } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'RESTAURANT_OWNER'
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.post('/auth/register', {
        ...formData,
        role: 'RESTAURANT_OWNER'
      });
      
      if (res.data?.token && res.data?.user) {
        loginUser(res.data);
        toast.success(`Welcome to RestroHaven Partners, ${res.data.user.fullName}! 🎉`);
        navigate('/owner');
      } else {
        toast.success('Partner registration successful! Please sign in with your credentials.');
        navigate('/owner/login');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Partner registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column justify-content-center py-5 px-3" style={{ backgroundColor: 'var(--bg-canvas)' }}>
      <div className="container" style={{ maxWidth: '1050px' }}>
        
        {/* Brand Header */}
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
              <i className="bi bi-building-add me-1"></i> Restaurant Partner Registration
            </span>
          </div>
        </div>

        {/* Card */}
        <div className="culinary-card overflow-hidden">
          <div className="row g-0">
            
            {/* Left Visual Banner */}
            <div 
              className="col-lg-5 p-4 p-md-5 d-flex flex-column justify-content-between position-relative text-white"
              style={{
                backgroundImage: 'linear-gradient(rgba(36, 29, 24, 0.84), rgba(36, 29, 24, 0.94)), url(https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80)',
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}
            >
              <div>
                <span className="badge rounded-pill px-3 py-2 fw-semibold mb-3" style={{ backgroundColor: 'var(--primary-terracotta)', color: '#FFFFFF' }}>
                  Grow Your Food Business
                </span>
                <h3 className="fw-bold font-serif text-white mb-3">
                  Host Your Restaurant on RestroHaven
                </h3>
                <p className="small text-light opacity-90 mb-4" style={{ lineHeight: '1.7' }}>
                  Connect with thousands of hungry diners every month. Take reservations effortlessly, configure tables across multiple floors, and publish food menus in minutes.
                </p>

                <div className="d-flex flex-column gap-3 small">
                  <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-check2-circle text-warning fs-5"></i>
                    <span><strong>Verified Listing:</strong> Gain trust with an official culinary page</span>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-check2-circle text-warning fs-5"></i>
                    <span><strong>Floor & Table Layout:</strong> Real-time booking management</span>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-check2-circle text-warning fs-5"></i>
                    <span><strong>Digital Ordering:</strong> Seamless menu & kitchen synchronization</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-top border-secondary small text-light">
                <i className="bi bi-shield-check text-warning me-1"></i> Zero upfront setup fee &bull; Instant onboarding
              </div>
            </div>

            {/* Right Registration Form */}
            <div className="col-lg-7 p-4 p-md-5 d-flex flex-column justify-content-center bg-white">
              <div className="mb-4">
                <h3 className="fw-bold" style={{ color: 'var(--text-heading)' }}>
                  Create Partner Account
                </h3>
                <p className="text-muted small">
                  Register as a restaurant owner or managing partner to showcase your dining establishment.
                </p>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold small" style={{ color: 'var(--text-heading)' }}>
                    Owner / Manager Full Name
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light text-muted border-end-0">
                      <i className="bi bi-person"></i>
                    </span>
                    <input
                      type="text"
                      name="name"
                      className="form-control border-start-0 ps-0"
                      placeholder="e.g. Vikram Sharma"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold small" style={{ color: 'var(--text-heading)' }}>
                    Business Email Address
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light text-muted border-end-0">
                      <i className="bi bi-envelope"></i>
                    </span>
                    <input
                      type="email"
                      name="email"
                      className="form-control border-start-0 ps-0"
                      placeholder="contact@yourrestaurant.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold small" style={{ color: 'var(--text-heading)' }}>
                    Contact Phone Number
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light text-muted border-end-0">
                      <i className="bi bi-telephone"></i>
                    </span>
                    <input
                      type="tel"
                      name="phone"
                      className="form-control border-start-0 ps-0"
                      placeholder="9876543210"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold small" style={{ color: 'var(--text-heading)' }}>
                    Secure Password
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light text-muted border-end-0">
                      <i className="bi bi-lock"></i>
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      className="form-control border-start-0 border-end-0 ps-0"
                      placeholder="Create a strong password (min 6 chars)"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      minLength={6}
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
                      Registering Partner Account...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-building-check me-1"></i>
                      Complete Partner Registration &rarr;
                    </>
                  )}
                </button>
              </form>

              <div className="text-center pt-3 border-top mt-2" style={{ borderColor: 'var(--border-subtle)' }}>
                <p className="text-muted small mb-2">
                  Already have a restaurant partner account?{' '}
                  <Link to="/owner/login" className="fw-bold text-decoration-none" style={{ color: 'var(--primary-terracotta)' }}>
                    Sign in to Partner Portal &rarr;
                  </Link>
                </p>
                <p className="text-muted small m-0">
                  Looking to register as a dining customer?{' '}
                  <Link to="/register" className="text-secondary text-decoration-none fw-semibold">
                    Customer Sign Up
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

export default OwnerRegister;
