import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, logoutUser } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('overview'); // overview, pending, restaurants, users, bookings, orders
  const [stats, setStats] = useState(null);
  const [pendingList, setPendingList] = useState([]);
  const [restaurantsList, setRestaurantsList] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [bookingsList, setBookingsList] = useState([]);
  const [ordersList, setOrdersList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Rejection Modal State
  const [rejectModal, setRejectModal] = useState({ open: false, restaurantId: null, name: '', reason: '' });

  useEffect(() => {
    fetchDashboardData();
  }, [activeTab]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'overview') {
        const res = await API.get('/users/stats');
        setStats(res.data.data);
      } else if (activeTab === 'pending') {
        const res = await API.get('/restaurants/pending');
        setPendingList(res.data.data || res.data || []);
      } else if (activeTab === 'restaurants') {
        const res = await API.get('/restaurants');
        setRestaurantsList(res.data.data || res.data || []);
      } else if (activeTab === 'users') {
        const res = await API.get('/users');
        setUsersList(res.data.data || []);
      } else if (activeTab === 'bookings') {
        const res = await API.get('/bookings');
        setBookingsList(res.data.data || []);
      } else if (activeTab === 'orders') {
        const res = await API.get('/orders');
        setOrdersList(res.data.data || []);
      }
    } catch (err) {
      console.error('Error fetching admin data:', err);
      toast.error(err.response?.data?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  // Approve Restaurant Action
  const handleApprove = async (id, name) => {
    if (!window.confirm(`Are you sure you want to approve "${name}"?`)) return;
    try {
      await API.put(`/restaurants/${id}/approve`);
      toast.success(`Restaurant "${name}" approved successfully! 🎉`);
      fetchDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to approve restaurant');
    }
  };

  // Open Reject Modal
  const openRejectDialog = (id, name) => {
    setRejectModal({ open: true, restaurantId: id, name, reason: '' });
  };

  // Confirm Reject Action
  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!rejectModal.reason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }
    try {
      await API.put(`/restaurants/${rejectModal.restaurantId}/reject`, {
        rejectionReason: rejectModal.reason.trim(),
      });
      toast.info(`Restaurant "${rejectModal.name}" has been rejected`);
      setRejectModal({ open: false, restaurantId: null, name: '', reason: '' });
      fetchDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reject restaurant');
    }
  };

  // Toggle User Active Status
  const handleToggleUser = async (id, currentStatus) => {
    try {
      await API.put(`/users/${id}/status`, { isActive: !currentStatus });
      toast.success(`User status updated`);
      fetchDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user');
    }
  };

  // Change User Role
  const handleChangeRole = async (id, newRole) => {
    try {
      await API.put(`/users/${id}/role`, { role: newRole });
      toast.success(`User role updated to ${newRole}`);
      fetchDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change role');
    }
  };

  // Delete Restaurant
  const handleDeleteRestaurant = async (id, name) => {
    if (!window.confirm(`Permanently delete "${name}"? This action cannot be undone.`)) return;
    try {
      await API.delete(`/restaurants/${id}`);
      toast.success('Restaurant deleted successfully');
      fetchDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete restaurant');
    }
  };

  const handleAdminLogout = () => {
    logoutUser();
    toast.info('Signed out of Admin Console');
    navigate('/admin/login');
  };

  return (
    <div className="min-vh-100" style={{ backgroundColor: 'var(--bg-canvas)' }}>
      {/* Top Standalone Admin Governance Bar */}
      <nav className="navbar py-2.5 px-3 px-md-4 mb-4 shadow-sm" style={{ backgroundColor: '#1E1915' }}>
        <div className="container-fluid p-0 d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center gap-3">
            <div 
              className="rounded-circle d-flex align-items-center justify-content-center text-white"
              style={{ width: '38px', height: '38px', backgroundColor: 'var(--primary-terracotta)' }}
            >
              <i className="bi bi-shield-lock-fill fs-5"></i>
            </div>
            <div>
              <h5 className="fw-bold text-white m-0 font-serif lh-1">RestroHaven Governance</h5>
              <span className="small text-muted" style={{ fontSize: '11px' }}>Platform Administration & Security Console</span>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2 gap-md-3">
            <div className="d-none d-md-flex align-items-center gap-2 px-3 py-1 rounded-pill" style={{ backgroundColor: '#2C241E', border: '1px solid #3E332A' }}>
              <span className="badge bg-danger rounded-pill" style={{ fontSize: '10px' }}>Super Admin</span>
              <span className="text-light small fw-semibold">{user?.fullName || 'Administrator'}</span>
            </div>

            <Link to="/" className="btn btn-sm btn-outline-secondary text-light rounded-pill px-3">
              <i className="bi bi-globe me-1"></i> Public Site
            </Link>

            <button onClick={handleAdminLogout} className="btn btn-sm btn-danger rounded-pill px-3">
              <i className="bi bi-box-arrow-right me-1"></i> Sign Out
            </button>
          </div>
        </div>
      </nav>

      <div className="container-fluid px-3 px-md-4">
        {/* Header Banner */}
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 pb-3 border-bottom" style={{ borderColor: 'var(--border-subtle)' }}>
          <div>
            <div className="d-flex align-items-center gap-2">
              <span className="badge bg-danger px-3 py-1 rounded-pill">Platform Super Admin</span>
              <span className="text-muted small">RestroHaven Management</span>
            </div>
            <h2 className="fw-bold m-0 mt-1 font-serif" style={{ color: 'var(--text-heading)' }}>Platform Control Center</h2>
            <p className="text-muted small m-0">Oversee restaurant partners, user accounts, reservations, and approvals</p>
          </div>
          <button onClick={fetchDashboardData} className="btn btn-warm-subtle rounded-pill px-3 py-1.5 btn-sm mt-2 mt-md-0" style={{ border: '1px solid var(--border-subtle)' }}>
            <i className="bi bi-arrow-clockwise me-1"></i> Refresh Data
          </button>
        </div>

        {/* Admin Tab Navigation */}
        <ul className="nav nav-pills mb-4 gap-2 flex-wrap p-2 rounded-4" style={{ backgroundColor: 'var(--bg-warm-tint)', border: '1px solid var(--border-subtle)' }}>
          <li className="nav-item">
            <button
              className={`nav-link rounded-pill px-4 fw-semibold ${activeTab === 'overview' ? 'active bg-dark text-white' : 'text-secondary'}`}
              onClick={() => setActiveTab('overview')}
            >
              <i className="bi bi-grid-1x2 me-2"></i>Overview & Stats
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link rounded-pill px-4 fw-semibold position-relative ${activeTab === 'pending' ? 'active bg-danger text-white' : 'text-secondary'}`}
              onClick={() => setActiveTab('pending')}
            >
              <i className="bi bi-clock-history me-2"></i>Pending Approvals
              {stats?.restaurants?.pending > 0 && (
                <span className="badge bg-danger rounded-pill ms-2">{stats.restaurants.pending}</span>
              )}
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link rounded-pill px-4 fw-semibold ${activeTab === 'restaurants' ? 'active bg-dark text-white' : 'text-secondary'}`}
              onClick={() => setActiveTab('restaurants')}
            >
              <i className="bi bi-shop me-2"></i>All Restaurants
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link rounded-pill px-4 fw-semibold ${activeTab === 'users' ? 'active bg-dark text-white' : 'text-secondary'}`}
              onClick={() => setActiveTab('users')}
            >
              <i className="bi bi-people me-2"></i>User Management
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link rounded-pill px-4 fw-semibold ${activeTab === 'bookings' ? 'active bg-dark text-white' : 'text-secondary'}`}
              onClick={() => setActiveTab('bookings')}
            >
              <i className="bi bi-calendar2-check me-2"></i>Platform Bookings
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link rounded-pill px-4 fw-semibold ${activeTab === 'orders' ? 'active bg-dark text-white' : 'text-secondary'}`}
              onClick={() => setActiveTab('orders')}
            >
              <i className="bi bi-receipt me-2"></i>Platform Orders
            </button>
          </li>
        </ul>

      {loading ? (
        <div className="d-flex justify-content-center align-items-center py-5">
          <div className="spinner-border text-warning" role="status">
            <span className="visually-hidden">Loading data...</span>
          </div>
        </div>
      ) : (
        <>
          {/* TAB 1: OVERVIEW & STATS */}
          {activeTab === 'overview' && (
            <div>
              {/* Stat Cards */}
              <div className="row g-3 mb-4">
                <div className="col-sm-6 col-lg-3">
                  <div className="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <span className="text-muted small fw-semibold">Pending Approvals</span>
                        <h2 className="fw-bold text-danger m-0 mt-1">{stats?.restaurants?.pending ?? 0}</h2>
                        <small className="text-muted">Awaiting your verification</small>
                      </div>
                      <div className="p-3 bg-danger-subtle text-danger rounded-4">
                        <i className="bi bi-shield-exclamation fs-3"></i>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-sm-6 col-lg-3">
                  <div className="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <span className="text-muted small fw-semibold">Total Restaurants</span>
                        <h2 className="fw-bold text-warning m-0 mt-1">{stats?.restaurants?.total ?? 0}</h2>
                        <small className="text-success fw-semibold">
                          <i className="bi bi-check-circle me-1"></i>{stats?.restaurants?.approved ?? 0} Approved
                        </small>
                      </div>
                      <div className="p-3 bg-warning-subtle text-warning rounded-4">
                        <i className="bi bi-shop fs-3"></i>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-sm-6 col-lg-3">
                  <div className="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <span className="text-muted small fw-semibold">Total Platform Users</span>
                        <h2 className="fw-bold text-primary m-0 mt-1">{stats?.users?.total ?? 0}</h2>
                        <small className="text-muted">{stats?.users?.owners ?? 0} Owners | {stats?.users?.customers ?? 0} Diners</small>
                      </div>
                      <div className="p-3 bg-primary-subtle text-primary rounded-4">
                        <i className="bi bi-people fs-3"></i>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-sm-6 col-lg-3">
                  <div className="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <span className="text-muted small fw-semibold">Reservations & Food</span>
                        <h2 className="fw-bold text-success m-0 mt-1">{stats?.bookings?.total ?? 0}</h2>
                        <small className="text-muted">Revenue: ₹{stats?.orders?.revenue ?? 0}</small>
                      </div>
                      <div className="p-3 bg-success-subtle text-success rounded-4">
                        <i className="bi bi-cash-stack fs-3"></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pending Approvals Quick Alert Table */}
              <div className="card border-0 shadow-sm rounded-4 mb-4 overflow-hidden">
                <div className="card-header bg-white p-3 px-4 border-0 d-flex justify-content-between align-items-center">
                  <h5 className="fw-bold m-0"><i className="bi bi-hourglass-split text-warning me-2"></i>Recent Restaurant Onboarding Requests</h5>
                  <button onClick={() => setActiveTab('pending')} className="btn btn-sm btn-link text-decoration-none">View All</button>
                </div>
                <div className="card-body p-0">
                  {(!stats?.recentPendingRestaurants || stats.recentPendingRestaurants.length === 0) ? (
                    <div className="p-4 text-center text-muted">
                      <i className="bi bi-check2-all text-success fs-2 d-block mb-1"></i>
                      All restaurant applications have been reviewed! No pending approvals.
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-hover align-middle mb-0">
                        <thead className="table-light">
                          <tr>
                            <th>Restaurant</th>
                            <th>Location</th>
                            <th>Cuisine</th>
                            <th>Owner Contact</th>
                            <th>Applied On</th>
                            <th className="text-end">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {stats.recentPendingRestaurants.map((r) => (
                            <tr key={r._id}>
                              <td className="fw-bold">{r.name}</td>
                              <td>{r.city}, {r.state}</td>
                              <td><span className="badge bg-light text-dark border">{r.cuisine}</span></td>
                              <td>
                                <div>{r.owner?.fullName || 'N/A'}</div>
                                <small className="text-muted">{r.owner?.email} | {r.owner?.phone}</small>
                              </td>
                              <td className="text-muted small">{new Date(r.createdAt).toLocaleDateString()}</td>
                              <td className="text-end">
                                <button
                                  className="btn btn-sm btn-success rounded-pill px-3 me-2"
                                  onClick={() => handleApprove(r._id, r.name)}
                                >
                                  <i className="bi bi-check-lg me-1"></i> Approve
                                </button>
                                <button
                                  className="btn btn-sm btn-outline-danger rounded-pill px-3"
                                  onClick={() => openRejectDialog(r._id, r.name)}
                                >
                                  <i className="bi bi-x-lg me-1"></i> Reject
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PENDING APPROVALS */}
          {activeTab === 'pending' && (
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
              <div className="card-header bg-white p-3 px-4 border-0">
                <h5 className="fw-bold m-0"><i className="bi bi-hourglass-split text-warning me-2"></i>Pending Restaurant Approvals</h5>
                <small className="text-muted">Review incoming requests before restaurants go live on the platform</small>
              </div>
              <div className="card-body p-0">
                {pendingList.length === 0 ? (
                  <div className="p-5 text-center text-muted">
                    <i className="bi bi-check-circle-fill text-success display-4 mb-2 d-block"></i>
                    <h5>No Pending Approvals</h5>
                    <p className="small">All restaurant applications are up to date.</p>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Restaurant Details</th>
                          <th>Location & Address</th>
                          <th>Cuisine</th>
                          <th>Owner Details</th>
                          <th>Submitted</th>
                          <th className="text-end">Decision</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pendingList.map((r) => (
                          <tr key={r._id}>
                            <td>
                              <div className="fw-bold text-dark">{r.name}</div>
                              <small className="text-muted d-block" style={{ maxWidth: '280px' }}>{r.description}</small>
                            </td>
                            <td>
                              <div>{r.address}</div>
                              <small className="text-muted">{r.city}, {r.state}, {r.country}</small>
                            </td>
                            <td><span className="badge bg-warning-subtle text-dark border border-warning-subtle">{r.cuisine}</span></td>
                            <td>
                              <div className="fw-semibold">{r.owner?.fullName || 'Owner'}</div>
                              <small className="text-muted d-block">{r.owner?.email}</small>
                              <small className="text-muted">{r.owner?.phone}</small>
                            </td>
                            <td className="text-muted small">{new Date(r.createdAt).toLocaleDateString()}</td>
                            <td className="text-end">
                              <button
                                className="btn btn-sm btn-success rounded-pill px-3 me-2"
                                onClick={() => handleApprove(r._id, r.name)}
                              >
                                <i className="bi bi-check-lg me-1"></i> Approve
                              </button>
                              <button
                                className="btn btn-sm btn-outline-danger rounded-pill px-3"
                                onClick={() => openRejectDialog(r._id, r.name)}
                              >
                                <i className="bi bi-x-lg me-1"></i> Reject
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: ALL RESTAURANTS */}
          {activeTab === 'restaurants' && (
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
              <div className="card-header bg-white p-3 px-4 border-0 d-flex justify-content-between align-items-center">
                <div>
                  <h5 className="fw-bold m-0"><i className="bi bi-shop text-warning me-2"></i>All Registered Restaurants</h5>
                  <small className="text-muted">Manage active listings, approvals, and partner restaurants</small>
                </div>
              </div>
              <div className="card-body p-0">
                {restaurantsList.length === 0 ? (
                  <div className="p-5 text-center text-muted">No restaurants registered yet.</div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Restaurant</th>
                          <th>City</th>
                          <th>Cuisine</th>
                          <th>Approval Status</th>
                          <th>Listing Status</th>
                          <th>Owner</th>
                          <th className="text-end">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {restaurantsList.map((r) => (
                          <tr key={r._id}>
                            <td>
                              <div className="fw-bold">{r.name}</div>
                              <small className="text-muted">{r.address}</small>
                            </td>
                            <td>{r.city}</td>
                            <td><span className="badge bg-light text-dark border">{r.cuisine}</span></td>
                            <td>
                              {r.approvalStatus === 'APPROVED' && <span className="badge bg-success-subtle text-success px-3 py-1 rounded-pill">Approved</span>}
                              {r.approvalStatus === 'PENDING' && <span className="badge bg-warning-subtle text-warning px-3 py-1 rounded-pill">Pending</span>}
                              {r.approvalStatus === 'REJECTED' && <span className="badge bg-danger-subtle text-danger px-3 py-1 rounded-pill">Rejected</span>}
                            </td>
                            <td>
                              <span className={`badge ${r.isActive ? 'bg-success' : 'bg-secondary'}`}>
                                {r.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td>
                              <div>{r.owner?.fullName || 'N/A'}</div>
                              <small className="text-muted">{r.owner?.email}</small>
                            </td>
                            <td className="text-end">
                              {r.approvalStatus === 'PENDING' && (
                                <button
                                  className="btn btn-sm btn-success rounded-pill px-2 me-1"
                                  onClick={() => handleApprove(r._id, r.name)}
                                  title="Approve"
                                >
                                  <i className="bi bi-check-lg"></i>
                                </button>
                              )}
                              <button
                                className="btn btn-sm btn-outline-danger rounded-pill px-2"
                                onClick={() => handleDeleteRestaurant(r._id, r.name)}
                                title="Delete Restaurant"
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: USER MANAGEMENT */}
          {activeTab === 'users' && (
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
              <div className="card-header bg-white p-3 px-4 border-0">
                <h5 className="fw-bold m-0"><i className="bi bi-people text-warning me-2"></i>User Accounts & Roles</h5>
                <small className="text-muted">Manage system administrators, restaurant owners, and customers</small>
              </div>
              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>User</th>
                        <th>Email & Phone</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Joined</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usersList.map((u) => (
                        <tr key={u._id}>
                          <td className="fw-bold">{u.fullName}</td>
                          <td>
                            <div>{u.email}</div>
                            <small className="text-muted">{u.phone}</small>
                          </td>
                          <td>
                            <select
                              className="form-select form-select-sm d-inline-block w-auto rounded-pill"
                              value={u.role}
                              disabled={u._id === user?._id}
                              onChange={(e) => handleChangeRole(u._id, e.target.value)}
                            >
                              <option value="CUSTOMER">CUSTOMER</option>
                              <option value="RESTAURANT_OWNER">RESTAURANT_OWNER</option>
                              <option value="MANAGER">MANAGER</option>
                              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                            </select>
                          </td>
                          <td>
                            <button
                              disabled={u._id === user?._id}
                              className={`btn btn-sm rounded-pill px-3 py-1 ${u.isActive ? 'btn-outline-success' : 'btn-outline-secondary'}`}
                              onClick={() => handleToggleUser(u._id, u.isActive)}
                            >
                              {u.isActive ? 'Active' : 'Inactive'}
                            </button>
                          </td>
                          <td className="text-muted small">{new Date(u.createdAt).toLocaleDateString()}</td>
                          <td className="text-end">
                            <span className="badge bg-light text-muted border">ID: {u._id.slice(-6)}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: ALL BOOKINGS */}
          {activeTab === 'bookings' && (
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
              <div className="card-header bg-white p-3 px-4 border-0">
                <h5 className="fw-bold m-0"><i className="bi bi-calendar2-check text-warning me-2"></i>Global Table Bookings</h5>
                <small className="text-muted">Live view of table reservations across all hosted restaurants</small>
              </div>
              <div className="card-body p-0">
                {bookingsList.length === 0 ? (
                  <div className="p-5 text-center text-muted">No reservations recorded yet.</div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Booking Code</th>
                          <th>Restaurant</th>
                          <th>Customer</th>
                          <th>Date & Time</th>
                          <th>Guests</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookingsList.map((b) => (
                          <tr key={b._id}>
                            <td className="fw-bold text-warning">{b.bookingCode || b._id.slice(-6).toUpperCase()}</td>
                            <td>{b.restaurantId?.name || 'N/A'}</td>
                            <td>
                              <div>{b.customerId?.fullName || 'Guest'}</div>
                              <small className="text-muted">{b.customerId?.phone}</small>
                            </td>
                            <td>
                              <div>{b.bookingDate ? new Date(b.bookingDate).toLocaleDateString() : 'N/A'}</div>
                              <small className="text-muted">{b.bookingTime}</small>
                            </td>
                            <td><span className="badge bg-light text-dark border">{b.guests} Guests</span></td>
                            <td>
                              <span className={`badge rounded-pill px-3 py-1 ${
                                b.bookingStatus === 'CONFIRMED' ? 'bg-success' :
                                b.bookingStatus === 'PENDING' ? 'bg-warning text-dark' :
                                b.bookingStatus === 'COMPLETED' ? 'bg-primary' : 'bg-danger'
                              }`}>
                                {b.bookingStatus}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 6: ALL ORDERS */}
          {activeTab === 'orders' && (
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
              <div className="card-header bg-white p-3 px-4 border-0">
                <h5 className="fw-bold m-0"><i className="bi bi-receipt text-warning me-2"></i>Platform Orders & Sales</h5>
                <small className="text-muted">Food orders placed by customers across all restaurants</small>
              </div>
              <div className="card-body p-0">
                {ordersList.length === 0 ? (
                  <div className="p-5 text-center text-muted">No orders recorded yet.</div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Order ID</th>
                          <th>Restaurant</th>
                          <th>Customer</th>
                          <th>Items</th>
                          <th>Amount</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ordersList.map((o) => (
                          <tr key={o._id}>
                            <td className="fw-bold">#{o._id.slice(-6).toUpperCase()}</td>
                            <td>{o.restaurantId?.name || 'N/A'}</td>
                            <td>
                              <div>{o.customerId?.fullName || 'Customer'}</div>
                              <small className="text-muted">{o.customerId?.phone}</small>
                            </td>
                            <td>
                              <small className="text-muted">
                                {(o.items || []).map(i => `${i.quantity}x ${i.itemName || 'Dish'}`).join(', ')}
                              </small>
                            </td>
                            <td className="fw-bold text-success">₹{o.totalAmount}</td>
                            <td>
                              <span className="badge bg-info-subtle text-dark rounded-pill px-3 py-1">
                                {o.status || 'Received'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* REJECT RESTAURANT MODAL */}
      {rejectModal.open && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold text-danger">
                  <i className="bi bi-exclamation-octagon me-2"></i>Reject Restaurant Application
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setRejectModal({ open: false, restaurantId: null, name: '', reason: '' })}
                ></button>
              </div>
              <form onSubmit={handleConfirmReject}>
                <div className="modal-body py-3">
                  <p className="text-muted small mb-3">
                    Please provide an explanatory reason for rejecting <strong>{rejectModal.name}</strong>. The restaurant owner will be notified to correct these issues.
                  </p>
                  <label className="form-label fw-semibold small">Reason for Rejection *</label>
                  <textarea
                    className="form-control rounded-3"
                    rows="4"
                    placeholder="e.g. Incomplete address details, food license invalid, or duplicate listing..."
                    value={rejectModal.reason}
                    onChange={(e) => setRejectModal({ ...rejectModal, reason: e.target.value })}
                    required
                  ></textarea>
                </div>
                <div className="modal-footer border-0 pt-0">
                  <button
                    type="button"
                    className="btn btn-light rounded-pill px-4"
                    onClick={() => setRejectModal({ open: false, restaurantId: null, name: '', reason: '' })}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-danger rounded-pill px-4 fw-semibold">
                    Confirm Rejection
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default AdminDashboard;
