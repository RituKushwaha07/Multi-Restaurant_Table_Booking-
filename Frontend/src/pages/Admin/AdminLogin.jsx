import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import API from '../../services/api';
import { AuthContext } from '../../context/AuthContext';

const AdminLogin = () => {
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
      // Calls dedicated admin-login endpoint enforcing SUPER_ADMIN role on backend
      const res = await API.post('/auth/admin-login', formData);
      loginUser(res.data);
      toast.success(`Admin Authentication Verified. Welcome, ${res.data.user?.fullName}! 🛡️`);
      navigate('/admin');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Access Denied: Invalid administrator credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAdmin = () => {
    setFormData({ email: 'admin@restaurant.com', password: '123456' });
  };

  return (
    <div 
      className="min-vh-100 d-flex flex-column justify-content-center align-items-center py-5 px-3"
      style={{ backgroundColor: '#1E1915' }}
    >
      <div style={{ maxWidth: '460px', width: '100%' }}>
        
        {/* Shield Icon & Title */}
        <div className="text-center mb-4">
          <div 
            className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3 shadow"
            style={{ width: '64px', height: '64px', backgroundColor: '#2C241E', border: '1px solid #3E332A' }}
          >
            <i className="bi bi-shield-lock-fill fs-2" style={{ color: '#D95328' }}></i>
          </div>
          <h3 className="fw-bold text-white mb-1 font-serif">
            System Administration
          </h3>
          <p className="small m-0" style={{ color: '#A3968A' }}>
            Authorized Personnel & Platform Governance Only
          </p>
        </div>

        {/* Security Warning Notice */}
        <div 
          className="p-3 rounded-4 mb-4"
          style={{ backgroundColor: '#28211A', border: '1px solid #3A2E24' }}
        >
          <div className="d-flex align-items-start gap-2">
            <i className="bi bi-exclamation-triangle-fill mt-1" style={{ color: '#E28425' }}></i>
            <div className="small" style={{ color: '#D5CAC0' }}>
              <strong className="d-block text-white mb-0.5">Restricted Access Control</strong>
              All sessions are monitored and authenticated against role permissions. Non-admin logins will be rejected.
            </div>
          </div>
        </div>

        {/* Auth Form Card */}
        <div 
          className="p-4 p-md-5 rounded-4 shadow-lg"
          style={{ backgroundColor: '#241D18', border: '1px solid #382C22' }}
        >
          {/* Quick Demo Fill Helper */}
          <div 
            className="p-2.5 rounded-3 mb-4 d-flex align-items-center justify-content-between"
            style={{ backgroundColor: '#1E1915', border: '1px solid #33271F' }}
          >
            <div>
              <span className="small text-white fw-semibold d-block">Admin Demo Account</span>
              <span style={{ fontSize: '11px', color: '#8A8077' }}>admin@restaurant.com</span>
            </div>
            <button
              type="button"
              onClick={fillDemoAdmin}
              className="btn btn-sm btn-outline-warning rounded-pill px-3 py-0.5"
              style={{ fontSize: '11px' }}
            >
              Fill Demo
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label small fw-semibold" style={{ color: '#D5CAC0' }}>
                Administrator Email
              </label>
              <div className="input-group">
                <span className="input-group-text border-end-0" style={{ backgroundColor: '#1E1915', borderColor: '#3E332A', color: '#8A8077' }}>
                  <i className="bi bi-shield"></i>
                </span>
                <input
                  type="email"
                  name="email"
                  className="form-control border-start-0 ps-0 text-white"
                  style={{ backgroundColor: '#1E1915', borderColor: '#3E332A' }}
                  placeholder="admin@restaurant.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label small fw-semibold" style={{ color: '#D5CAC0' }}>
                Security Credential / Password
              </label>
              <div className="input-group">
                <span className="input-group-text border-end-0" style={{ backgroundColor: '#1E1915', borderColor: '#3E332A', color: '#8A8077' }}>
                  <i className="bi bi-key"></i>
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  className="form-control border-start-0 border-end-0 ps-0 text-white"
                  style={{ backgroundColor: '#1E1915', borderColor: '#3E332A' }}
                  placeholder="Enter administrator password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="btn border border-start-0"
                  style={{ backgroundColor: '#1E1915', borderColor: '#3E332A', color: '#8A8077' }}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <i className={`bi bi-eye${showPassword ? '-slash' : ''}`}></i>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-terracotta w-100 py-2.5 mb-2"
              style={{ borderRadius: '12px' }}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                  Verifying Security Privileges...
                </>
              ) : (
                <>
                  <i className="bi bi-shield-check me-1"></i>
                  Authenticate as Super Admin
                </>
              )}
            </button>
          </form>
        </div>

        {/* Bottom Security Note */}
        <div className="text-center mt-4">
          <small style={{ color: '#73685F' }}>
            RestroHaven Governance System &bull; End-to-end encrypted session
          </small>
        </div>

      </div>
    </div>
  );
};

export default AdminLogin;
