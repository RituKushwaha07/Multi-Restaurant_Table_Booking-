import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import API from '../../services/api';
import { AuthContext } from '../../context/AuthContext';

const Register = () => {
  const navigate = useNavigate();
  const { loginUser } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'CUSTOMER'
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
        role: 'CUSTOMER'
      });
      
      if (res.data?.token && res.data?.user) {
        loginUser(res.data);
        toast.success(`Welcome to RestroHaven, ${res.data.user.fullName}! 🍴`);
        navigate('/');
      } else {
        toast.success('Registration successful! Please sign in with your credentials.');
        navigate('/login');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column justify-content-center py-5 px-3" style={{ backgroundColor: 'var(--bg-canvas)' }}>
      <div className="container" style={{ maxWidth: '1000px' }}>
        
        {/* Brand Header */}
        <div className="text-center mb-4">
          <Link to="/" className="text-decoration-none d-inline-flex align-items-center gap-2">
            <div 
              className="rounded-circle d-flex align-items-center justify-content-center text-white shadow-sm"
              style={{ width: '42px', height: '42px', backgroundColor: 'var(--primary-terracotta)' }}
            >
              <i className="bi bi-shop-window fs-5"></i>
            </div>
            <span className="fw-bold fs-3 font-serif" style={{ color: 'var(--text-heading)' }}>
              Restro<span style={{ color: 'var(--primary-terracotta)' }}>Haven</span>
            </span>
          </Link>
          <p className="text-muted small mt-1">Join our community of culinary lovers</p>
        </div>

        {/* Card */}
        <div className="culinary-card overflow-hidden">
          <div className="row g-0">
            
            {/* Left Banner */}
            <div 
              className="col-lg-5 p-4 p-md-5 d-flex flex-column justify-content-between position-relative text-white"
              style={{
                backgroundImage: 'linear-gradient(rgba(36, 29, 24, 0.78), rgba(36, 29, 24, 0.92)), url(https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80)',
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}
            >
              <div>
                <span className="culinary-badge mb-3 d-inline-block" style={{ backgroundColor: 'var(--primary-terracotta)', color: '#FFFFFF' }}>
                  Customer Registration
                </span>
                <h3 className="fw-bold font-serif text-white mb-3">
                  Experience Fine Dining Without the Wait
                </h3>
                <p className="small text-light opacity-90 mb-4" style={{ lineHeight: '1.7' }}>
                  Create your free diner account to browse the best dining rooms, reserve tables in seconds, pre-order meals, and enjoy personalized dining.
                </p>

                <div className="d-flex flex-column gap-3 small">
                  <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-check2-circle text-warning fs-5"></i>
                    <span>Free reservations with instant confirmation</span>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-check2-circle text-warning fs-5"></i>
                    <span>Full digital menus with real photos and prices</span>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-check2-circle text-warning fs-5"></i>
                    <span>Manage your bookings anytime on mobile or desktop</span>
                  </div>
                </div>
              </div>

              {/* Link to Owner registration */}
              <div 
                className="p-3 rounded-4 mt-4"
                style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255, 255, 255, 0.15)' }}
              >
                <div className="small fw-semibold text-warning mb-1">
                  <i className="bi bi-building-add me-1"></i> Own a Restaurant?
                </div>
                <p className="small text-light m-0 mb-2" style={{ fontSize: '12px' }}>
                  Looking to list your dining establishment and take reservations? Register as a partner.
                </p>
                <Link to="/owner/register" className="btn btn-sm btn-light rounded-pill px-3 py-1 fw-bold text-dark text-decoration-none">
                  Register as Restaurant Partner &rarr;
                </Link>
              </div>
            </div>

            {/* Right Registration Form */}
            <div className="col-lg-7 p-4 p-md-5 d-flex flex-column justify-content-center bg-white">
              <div className="mb-4">
                <span className="culinary-badge mb-2 d-inline-block" style={{ backgroundColor: 'var(--bg-warm-tint)', color: 'var(--primary-terracotta)' }}>
                  Customer Sign Up
                </span>
                <h3 className="fw-bold" style={{ color: 'var(--text-heading)' }}>
                  Create Your Diner Account
                </h3>
                <p className="text-muted small">
                  Fill in your details below to start reserving tables instantly.
                </p>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold small" style={{ color: 'var(--text-heading)' }}>
                    Full Name
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light text-muted border-end-0">
                      <i className="bi bi-person"></i>
                    </span>
                    <input
                      type="text"
                      name="name"
                      className="form-control border-start-0 ps-0"
                      placeholder="e.g. John Doe"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold small" style={{ color: 'var(--text-heading)' }}>
                    Email Address
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light text-muted border-end-0">
                      <i className="bi bi-envelope"></i>
                    </span>
                    <input
                      type="email"
                      name="email"
                      className="form-control border-start-0 ps-0"
                      placeholder="john@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold small" style={{ color: 'var(--text-heading)' }}>
                    Phone Number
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
                      placeholder="Create a password (min 6 characters)"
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
                      Creating Account...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-person-check me-1"></i>
                      Sign Up as Diner &rarr;
                    </>
                  )}
                </button>
              </form>

              <div className="text-center pt-3 border-top mt-2" style={{ borderColor: 'var(--border-subtle)' }}>
                <p className="text-muted small mb-2">
                  Already have an account?{' '}
                  <Link to="/login" className="fw-bold text-decoration-none" style={{ color: 'var(--primary-terracotta)' }}>
                    Sign in to your account &rarr;
                  </Link>
                </p>
                <p className="text-muted small m-0">
                  Looking to list your dining venue?{' '}
                  <Link to="/owner/register" className="text-secondary text-decoration-none fw-semibold">
                    Partner Registration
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

export default Register;
