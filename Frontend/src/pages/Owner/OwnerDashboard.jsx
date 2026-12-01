import React, { useState, useEffect, useContext } from 'react';
import API from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const OwnerDashboard = () => {
  const { user, refreshProfile } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('bookings'); // bookings, tables, menu, orders, profile
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sub-data states
  const [bookings, setBookings] = useState([]);
  const [tables, setTables] = useState([]);
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);

  // Modals & form states
  const [showTableModal, setShowTableModal] = useState(false);
  const [tableForm, setTableForm] = useState({ tableNumber: '', capacity: 4, floor: 'Ground Floor', status: 'AVAILABLE' });

  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [categoryForm, setCategoryForm] = useState({ categoryName: '', description: '' });

  const [showItemModal, setShowItemModal] = useState(false);
  const [itemForm, setItemForm] = useState({
    itemName: '',
    categoryId: '',
    price: '',
    isVeg: true,
    description: '',
    preparationTime: 20
  });

  // Onboarding / Create Restaurant Form
  const [hostForm, setHostForm] = useState({
    name: '',
    description: '',
    address: '',
    city: '',
    state: '',
    country: 'India',
    cuisine: 'North Indian',
    images: []
  });
  const [hostImageInput, setHostImageInput] = useState('');
  const [submittingHost, setSubmittingHost] = useState(false);

  useEffect(() => {
    fetchRestaurantAndData();
  }, []);

  const fetchRestaurantAndData = async () => {
    setLoading(true);
    try {
      // 1. Fetch restaurant for owner
      const res = await API.get('/restaurants');
      const list = res.data?.data || res.data || [];
      if (list.length > 0) {
        const myRest = list[0];
        setRestaurant(myRest);
        // Load related data
        await Promise.all([
          loadBookings(myRest._id),
          loadTables(myRest._id),
          loadMenu(myRest._id),
          loadOrders(myRest._id),
        ]);
      } else {
        setRestaurant(null);
      }
    } catch (err) {
      console.error('Error fetching owner data:', err);
      toast.error('Failed to load restaurant details');
    } finally {
      setLoading(false);
    }
  };

  const loadBookings = async (restId) => {
    try {
      const res = await API.get('/bookings');
      setBookings(res.data?.data || []);
    } catch (e) {
      console.warn('Bookings fetch:', e.message);
    }
  };

  const loadTables = async (restId) => {
    try {
      const res = await API.get(`/tables?restaurantId=${restId}`);
      setTables(res.data?.data || []);
    } catch (e) {
      console.warn('Tables fetch:', e.message);
    }
  };

  const loadMenu = async (restId) => {
    try {
      const [catRes, itemRes] = await Promise.all([
        API.get(`/menu-categories?restaurantId=${restId}`),
        API.get(`/menu-items?restaurantId=${restId}`)
      ]);
      setCategories(catRes.data?.data || catRes.data || []);
      setMenuItems(itemRes.data?.data || itemRes.data || []);
    } catch (e) {
      console.warn('Menu fetch:', e.message);
    }
  };

  const loadOrders = async (restId) => {
    try {
      const res = await API.get(`/orders?restaurantId=${restId}`);
      setOrders(res.data?.data || []);
    } catch (e) {
      console.warn('Orders fetch:', e.message);
    }
  };

  // ----------------------------------------------------------------
  // CREATE / HOST RESTAURANT HANDLER
  // ----------------------------------------------------------------
  const handleHostRestaurant = async (e) => {
    e.preventDefault();
    setSubmittingHost(true);
    try {
      const payload = {
        ...hostForm,
        images: hostImageInput ? [hostImageInput.trim()] : ['https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80']
      };
      const res = await API.post('/restaurants', payload);
      toast.success('Restaurant registered! Submitted for Super Admin approval 🎉');
      await refreshProfile();
      fetchRestaurantAndData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to register restaurant');
    } finally {
      setSubmittingHost(false);
    }
  };

  // ----------------------------------------------------------------
  // BOOKING STATUS UPDATE
  // ----------------------------------------------------------------
  const handleUpdateBookingStatus = async (bookingId, newStatus) => {
    try {
      await API.put(`/bookings/${bookingId}/status`, { bookingStatus: newStatus });
      toast.success(`Booking status changed to ${newStatus}`);
      if (restaurant) loadBookings(restaurant._id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update booking status');
    }
  };

  // ----------------------------------------------------------------
  // TABLE MANAGEMENT
  // ----------------------------------------------------------------
  const handleCreateTable = async (e) => {
    e.preventDefault();
    if (!restaurant) return;
    try {
      await API.post('/tables', {
        restaurantId: restaurant._id,
        tableNumber: tableForm.tableNumber.trim(),
        capacity: Number(tableForm.capacity),
        floor: tableForm.floor.trim(),
        status: tableForm.status
      });
      toast.success(`Table ${tableForm.tableNumber} added! 🪑`);
      setShowTableModal(false);
      setTableForm({ tableNumber: '', capacity: 4, floor: 'Ground Floor', status: 'AVAILABLE' });
      loadTables(restaurant._id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add table');
    }
  };

  const handleDeleteTable = async (tableId, number) => {
    if (!window.confirm(`Delete table ${number}?`)) return;
    try {
      await API.delete(`/tables/${tableId}`);
      toast.success(`Table ${number} deleted`);
      loadTables(restaurant._id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete table');
    }
  };

  // ----------------------------------------------------------------
  // MENU MANAGEMENT
  // ----------------------------------------------------------------
  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!restaurant) return;
    try {
      await API.post('/menu-categories', {
        restaurantId: restaurant._id,
        categoryName: categoryForm.categoryName.trim(),
        description: categoryForm.description.trim()
      });
      toast.success(`Category "${categoryForm.categoryName}" created!`);
      setShowCategoryModal(false);
      setCategoryForm({ categoryName: '', description: '' });
      loadMenu(restaurant._id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add category');
    }
  };

  const handleCreateMenuItem = async (e) => {
    e.preventDefault();
    if (!restaurant) return;
    if (!itemForm.categoryId) {
      toast.error('Please select a category first (create one if none exists)');
      return;
    }
    try {
      await API.post('/menu-items', {
        restaurantId: restaurant._id,
        categoryId: itemForm.categoryId,
        itemName: itemForm.itemName.trim(),
        price: Number(itemForm.price),
        isVeg: itemForm.isVeg,
        description: itemForm.description.trim(),
        preparationTime: Number(itemForm.preparationTime)
      });
      toast.success(`Dish "${itemForm.itemName}" added to menu! 🍕`);
      setShowItemModal(false);
      setItemForm({ itemName: '', categoryId: '', price: '', isVeg: true, description: '', preparationTime: 20 });
      loadMenu(restaurant._id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create menu item');
    }
  };

  const handleDeleteMenuItem = async (itemId, name) => {
    if (!window.confirm(`Delete "${name}" from menu?`)) return;
    try {
      await API.delete(`/menu-items/${itemId}`);
      toast.success(`Dish deleted`);
      loadMenu(restaurant._id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete item');
    }
  };

  // ----------------------------------------------------------------
  // ORDER STATUS UPDATE
  // ----------------------------------------------------------------
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await API.put(`/orders/${orderId}`, { status: newStatus });
      toast.success(`Order marked as ${newStatus}`);
      loadOrders(restaurant._id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update order');
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-warning" role="status">
          <span className="visually-hidden">Loading restaurant dashboard...</span>
        </div>
      </div>
    );
  }

  // ====================================================================
  // VIEW A: OWNER HAS NOT CREATED A RESTAURANT YET -> HOST ONBOARDING
  // ====================================================================
  if (!restaurant) {
    return (
      <div className="container py-5 min-vh-100">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="card border-0 shadow-lg rounded-4 p-4 p-md-5 bg-white">
              <div className="text-center mb-4">
                <div className="bg-warning-subtle text-warning rounded-circle d-inline-flex align-items-center justify-content-center mb-2 shadow-sm" style={{ width: '70px', height: '70px' }}>
                  <i className="bi bi-shop fs-1 text-warning"></i>
                </div>
                <h2 className="fw-bold m-0">Host Your Restaurant</h2>
                <p className="text-muted small">Register your restaurant on RestroApp and start receiving table bookings & food orders.</p>
              </div>

              <form onSubmit={handleHostRestaurant}>
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label fw-semibold small">Restaurant Name *</label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      placeholder="e.g. Grand Royal Bistro"
                      value={hostForm.name}
                      onChange={(e) => setHostForm({ ...hostForm, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label fw-semibold small">Description *</label>
                    <textarea
                      className="form-control rounded-3"
                      rows="3"
                      placeholder="Share a short story about your dining experience, ambiance, specialties..."
                      value={hostForm.description}
                      onChange={(e) => setHostForm({ ...hostForm, description: e.target.value })}
                      required
                    ></textarea>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Cuisine Type *</label>
                    <select
                      className="form-select rounded-3"
                      value={hostForm.cuisine}
                      onChange={(e) => setHostForm({ ...hostForm, cuisine: e.target.value })}
                    >
                      <option value="North Indian">North Indian</option>
                      <option value="South Indian">South Indian</option>
                      <option value="Italian & Continental">Italian & Continental</option>
                      <option value="Chinese & Asian">Chinese & Asian</option>
                      <option value="Mughlai & Biryani">Mughlai & Biryani</option>
                      <option value="Cafe & Bakery">Cafe & Bakery</option>
                      <option value="Multi-Cuisine">Multi-Cuisine</option>
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">City *</label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      placeholder="e.g. New Delhi"
                      value={hostForm.city}
                      onChange={(e) => setHostForm({ ...hostForm, city: e.target.value })}
                      required
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label fw-semibold small">Full Address *</label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      placeholder="Plot No., Street, Landmark, Area"
                      value={hostForm.address}
                      onChange={(e) => setHostForm({ ...hostForm, address: e.target.value })}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">State *</label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      placeholder="e.g. Delhi NCR"
                      value={hostForm.state}
                      onChange={(e) => setHostForm({ ...hostForm, state: e.target.value })}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Country *</label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      value={hostForm.country}
                      onChange={(e) => setHostForm({ ...hostForm, country: e.target.value })}
                      required
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label fw-semibold small">Cover Photo / Image URL (Optional)</label>
                    <input
                      type="url"
                      className="form-control rounded-3"
                      placeholder="https://images.unsplash.com/..."
                      value={hostImageInput}
                      onChange={(e) => setHostImageInput(e.target.value)}
                    />
                    <small className="text-muted">A high resolution image of your dining hall or facade</small>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-warning w-100 py-3 fw-bold rounded-pill shadow-sm text-dark mt-4"
                  disabled={submittingHost}
                >
                  {submittingHost ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="bi bi-send-check me-2"></i>}
                  Submit Restaurant for Verification
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ====================================================================
  // VIEW B: OWNER DASHBOARD WITH RESTAURANT DETAILS
  // ====================================================================
  return (
    <div className="container-fluid px-md-4 py-4 min-vh-100">
      {/* Restaurant Overview Header Banner */}
      <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4 bg-white">
        <div className="row g-0 align-items-center">
          <div className="col-md-3">
            <img
              src={restaurant.images?.[0] || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80'}
              alt={restaurant.name}
              className="w-100 h-100 object-fit-cover"
              style={{ minHeight: '160px', maxHeight: '200px' }}
            />
          </div>
          <div className="col-md-9 p-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div>
                <div className="d-flex align-items-center gap-2 mb-1">
                  <h3 className="fw-bold m-0">{restaurant.name}</h3>
                  {restaurant.approvalStatus === 'APPROVED' && (
                    <span className="badge bg-success-subtle text-success px-3 py-1 rounded-pill fw-semibold">
                      <i className="bi bi-patch-check-fill me-1"></i> Live & Approved
                    </span>
                  )}
                  {restaurant.approvalStatus === 'PENDING' && (
                    <span className="badge bg-warning-subtle text-warning px-3 py-1 rounded-pill fw-semibold">
                      <i className="bi bi-clock-history me-1"></i> Pending Admin Approval
                    </span>
                  )}
                  {restaurant.approvalStatus === 'REJECTED' && (
                    <span className="badge bg-danger-subtle text-danger px-3 py-1 rounded-pill fw-semibold">
                      <i className="bi bi-x-circle-fill me-1"></i> Needs Correction
                    </span>
                  )}
                </div>
                <p className="text-muted small m-0">
                  <i className="bi bi-geo-alt me-1 text-danger"></i>{restaurant.address}, {restaurant.city} | <span className="badge bg-light text-dark border ms-1">{restaurant.cuisine}</span>
                </p>
                {restaurant.rejectionReason && (
                  <div className="alert alert-danger py-1 px-3 mt-2 mb-0 small">
                    <strong>Admin Note:</strong> {restaurant.rejectionReason}
                  </div>
                )}
              </div>

              <div className="d-flex gap-2">
                <button onClick={fetchRestaurantAndData} className="btn btn-sm btn-outline-secondary rounded-pill px-3">
                  <i className="bi bi-arrow-clockwise me-1"></i> Refresh
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Owner Navigation Tabs */}
      <ul className="nav nav-pills mb-4 gap-2 flex-wrap bg-light p-2 rounded-4">
        <li className="nav-item">
          <button
            className={`nav-link rounded-pill px-4 fw-semibold ${activeTab === 'bookings' ? 'active bg-warning text-dark' : 'text-secondary'}`}
            onClick={() => setActiveTab('bookings')}
          >
            <i className="bi bi-calendar2-check me-2"></i>Reservations ({bookings.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link rounded-pill px-4 fw-semibold ${activeTab === 'tables' ? 'active bg-warning text-dark' : 'text-secondary'}`}
            onClick={() => setActiveTab('tables')}
          >
            <i className="bi bi-grid-3x3-gap me-2"></i>Tables Layout ({tables.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link rounded-pill px-4 fw-semibold ${activeTab === 'menu' ? 'active bg-warning text-dark' : 'text-secondary'}`}
            onClick={() => setActiveTab('menu')}
          >
            <i className="bi bi-book me-2"></i>Menu Items ({menuItems.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link rounded-pill px-4 fw-semibold ${activeTab === 'orders' ? 'active bg-warning text-dark' : 'text-secondary'}`}
            onClick={() => setActiveTab('orders')}
          >
            <i className="bi bi-bag-check me-2"></i>Food Orders ({orders.length})
          </button>
        </li>
      </ul>

      {/* ------------------------------------------------------------- */}
      {/* TAB 1: RESERVATIONS / BOOKINGS */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'bookings' && (
        <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
          <div className="card-header bg-white p-3 px-4 border-0 d-flex justify-content-between align-items-center">
            <div>
              <h5 className="fw-bold m-0"><i className="bi bi-calendar2-check text-warning me-2"></i>Guest Table Bookings</h5>
              <small className="text-muted">Manage incoming table reservations for your restaurant</small>
            </div>
          </div>
          <div className="card-body p-0">
            {bookings.length === 0 ? (
              <div className="p-5 text-center text-muted">
                <i className="bi bi-calendar-x display-4 text-muted mb-2 d-block"></i>
                <h5>No Bookings Received Yet</h5>
                <p className="small">Once customers book tables on your restaurant page, they will appear here.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Code</th>
                      <th>Guest Details</th>
                      <th>Reservation Date & Time</th>
                      <th>Guests & Table</th>
                      <th>Special Notes</th>
                      <th>Status</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b._id}>
                        <td className="fw-bold text-warning">{b.bookingCode || b._id.slice(-6).toUpperCase()}</td>
                        <td>
                          <div className="fw-semibold">{b.customerId?.fullName || 'Guest'}</div>
                          <small className="text-muted">{b.customerId?.phone} | {b.customerId?.email}</small>
                        </td>
                        <td>
                          <div>{b.bookingDate ? new Date(b.bookingDate).toLocaleDateString() : 'N/A'}</div>
                          <small className="text-muted fw-semibold">{b.bookingTime}</small>
                        </td>
                        <td>
                          <span className="badge bg-light text-dark border me-1">{b.guests} Guests</span>
                          <small className="text-muted">{b.tableId?.tableNumber ? `Table ${b.tableId.tableNumber}` : ''}</small>
                        </td>
                        <td>
                          <small className="text-muted">{b.specialRequest || '-'}</small>
                        </td>
                        <td>
                          <span className={`badge rounded-pill px-3 py-1 ${
                            b.bookingStatus === 'CONFIRMED' ? 'bg-success' :
                            b.bookingStatus === 'PENDING' ? 'bg-warning text-dark' :
                            b.bookingStatus === 'CHECKED_IN' ? 'bg-info text-dark' :
                            b.bookingStatus === 'COMPLETED' ? 'bg-primary' : 'bg-danger'
                          }`}>
                            {b.bookingStatus}
                          </span>
                        </td>
                        <td className="text-end">
                          {b.bookingStatus === 'PENDING' && (
                            <>
                              <button
                                className="btn btn-sm btn-success rounded-pill px-3 me-1"
                                onClick={() => handleUpdateBookingStatus(b._id, 'CONFIRMED')}
                              >
                                Confirm
                              </button>
                              <button
                                className="btn btn-sm btn-outline-danger rounded-pill px-3"
                                onClick={() => handleUpdateBookingStatus(b._id, 'CANCELLED')}
                              >
                                Cancel
                              </button>
                            </>
                          )}
                          {b.bookingStatus === 'CONFIRMED' && (
                            <>
                              <button
                                className="btn btn-sm btn-info text-dark rounded-pill px-3 me-1"
                                onClick={() => handleUpdateBookingStatus(b._id, 'CHECKED_IN')}
                              >
                                Check In
                              </button>
                              <button
                                className="btn btn-sm btn-outline-danger rounded-pill px-2"
                                onClick={() => handleUpdateBookingStatus(b._id, 'CANCELLED')}
                              >
                                Cancel
                              </button>
                            </>
                          )}
                          {b.bookingStatus === 'CHECKED_IN' && (
                            <button
                              className="btn btn-sm btn-primary rounded-pill px-3"
                              onClick={() => handleUpdateBookingStatus(b._id, 'COMPLETED')}
                            >
                              Mark Completed
                            </button>
                          )}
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

      {/* ------------------------------------------------------------- */}
      {/* TAB 2: TABLE MANAGEMENT */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'tables' && (
        <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
          <div className="card-header bg-white p-3 px-4 border-0 d-flex justify-content-between align-items-center">
            <div>
              <h5 className="fw-bold m-0"><i className="bi bi-grid-3x3-gap text-warning me-2"></i>Seating & Tables Layout</h5>
              <small className="text-muted">Define table numbers, seating capacities, and indoor/outdoor floors</small>
            </div>
            <button className="btn btn-warning rounded-pill px-4 fw-semibold text-dark btn-sm" onClick={() => setShowTableModal(true)}>
              <i className="bi bi-plus-lg me-1"></i> Add Table
            </button>
          </div>
          <div className="card-body p-0">
            {tables.length === 0 ? (
              <div className="p-5 text-center text-muted">
                <i className="bi bi-grid-3x3-gap display-4 text-muted mb-2 d-block"></i>
                <h5>No Tables Added Yet</h5>
                <p className="small">Add tables so customers can book specific tables for dining.</p>
                <button className="btn btn-warning rounded-pill px-4 btn-sm fw-semibold text-dark mt-2" onClick={() => setShowTableModal(true)}>
                  Add Your First Table
                </button>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Table Number</th>
                      <th>Seating Capacity</th>
                      <th>Floor / Location</th>
                      <th>Availability</th>
                      <th className="text-end">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tables.map((t) => (
                      <tr key={t._id}>
                        <td className="fw-bold fs-6">Table {t.tableNumber}</td>
                        <td>
                          <span className="badge bg-light text-dark border px-3 py-1">
                            <i className="bi bi-people me-1"></i>{t.capacity} Persons
                          </span>
                        </td>
                        <td>{t.floor}</td>
                        <td>
                          <span className={`badge rounded-pill px-3 py-1 ${
                            t.status === 'AVAILABLE' ? 'bg-success' :
                            t.status === 'RESERVED' ? 'bg-warning text-dark' : 'bg-secondary'
                          }`}>
                            {t.status}
                          </span>
                        </td>
                        <td className="text-end">
                          <button
                            className="btn btn-sm btn-outline-danger rounded-pill px-3"
                            onClick={() => handleDeleteTable(t._id, t.tableNumber)}
                          >
                            <i className="bi bi-trash me-1"></i> Delete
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

      {/* ------------------------------------------------------------- */}
      {/* TAB 3: MENU MANAGEMENT */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'menu' && (
        <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
          <div className="card-header bg-white p-3 px-4 border-0 d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
              <h5 className="fw-bold m-0"><i className="bi bi-book text-warning me-2"></i>Menu Categories & Dishes</h5>
              <small className="text-muted">Organize your menu categories and delicious culinary dishes</small>
            </div>
            <div className="d-flex gap-2">
              <button className="btn btn-outline-dark rounded-pill px-3 btn-sm" onClick={() => setShowCategoryModal(true)}>
                <i className="bi bi-folder-plus me-1"></i> Add Category
              </button>
              <button className="btn btn-warning rounded-pill px-3 btn-sm fw-semibold text-dark" onClick={() => setShowItemModal(true)}>
                <i className="bi bi-plus-lg me-1"></i> Add Dish / Item
              </button>
            </div>
          </div>
          <div className="card-body p-4">
            {/* Categories Pills */}
            <div className="mb-4 pb-2 border-bottom">
              <span className="fw-semibold small text-muted me-2">Categories:</span>
              {categories.length === 0 ? (
                <small className="text-muted">No categories created yet. Click "Add Category" above.</small>
              ) : (
                categories.map((c) => (
                  <span key={c._id} className="badge bg-warning-subtle text-dark border border-warning-subtle rounded-pill px-3 py-1 me-2 mb-1">
                    {c.categoryName}
                  </span>
                ))
              )}
            </div>

            {/* Menu Items Table */}
            {menuItems.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <i className="bi bi-egg-fried display-4 text-muted mb-2 d-block"></i>
                <h5>No Menu Items Yet</h5>
                <p className="small">Add your dishes, starters, main courses, and drinks to display to customers.</p>
                <button className="btn btn-warning rounded-pill px-4 btn-sm fw-semibold text-dark" onClick={() => setShowItemModal(true)}>
                  Add Your First Dish
                </button>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Dish Name</th>
                      <th>Category</th>
                      <th>Type</th>
                      <th>Price</th>
                      <th>Prep Time</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {menuItems.map((item) => (
                      <tr key={item._id}>
                        <td>
                          <div className="fw-bold">{item.itemName}</div>
                          <small className="text-muted">{item.description}</small>
                        </td>
                        <td>
                          <span className="badge bg-light text-dark border">
                            {item.categoryId?.categoryName || 'General'}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${item.isVeg ? 'bg-success' : 'bg-danger'}`}>
                            {item.isVeg ? 'Veg' : 'Non-Veg'}
                          </span>
                        </td>
                        <td className="fw-bold text-success fs-6">₹{item.price}</td>
                        <td className="text-muted small">{item.preparationTime || 20} mins</td>
                        <td className="text-end">
                          <button
                            className="btn btn-sm btn-outline-danger rounded-pill px-3"
                            onClick={() => handleDeleteMenuItem(item._id, item.itemName)}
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

      {/* ------------------------------------------------------------- */}
      {/* TAB 4: ORDERS MANAGEMENT */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'orders' && (
        <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
          <div className="card-header bg-white p-3 px-4 border-0">
            <h5 className="fw-bold m-0"><i className="bi bi-bag-check text-warning me-2"></i>Kitchen Food Orders</h5>
            <small className="text-muted">Live orders placed by diners in your restaurant</small>
          </div>
          <div className="card-body p-0">
            {orders.length === 0 ? (
              <div className="p-5 text-center text-muted">
                <i className="bi bi-receipt display-4 text-muted mb-2 d-block"></i>
                <h5>No Food Orders Yet</h5>
                <p className="small">Incoming customer orders will appear here in real-time.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Items Ordered</th>
                      <th>Total Amount</th>
                      <th>Special Note</th>
                      <th>Status</th>
                      <th className="text-end">Update Kitchen Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o._id}>
                        <td className="fw-bold">#{o._id.slice(-6).toUpperCase()}</td>
                        <td>
                          <div className="fw-semibold">{o.customerId?.fullName || 'Customer'}</div>
                          <small className="text-muted">{o.customerId?.phone}</small>
                        </td>
                        <td>
                          {(o.items || []).map((i, idx) => (
                            <div key={idx} className="small">
                              <strong>{i.quantity}x</strong> {i.itemName || 'Dish'} (₹{i.price})
                            </div>
                          ))}
                        </td>
                        <td className="fw-bold text-success fs-6">₹{o.totalAmount}</td>
                        <td><small className="text-muted">{o.specialInstruction || '-'}</small></td>
                        <td>
                          <span className={`badge rounded-pill px-3 py-1 ${
                            o.status === 'COMPLETED' ? 'bg-success' :
                            o.status === 'PREPARING' ? 'bg-info text-dark' :
                            o.status === 'READY' ? 'bg-primary' : 'bg-warning text-dark'
                          }`}>
                            {o.status || 'Received'}
                          </span>
                        </td>
                        <td className="text-end">
                          <div className="btn-group btn-group-sm">
                            <button
                              className="btn btn-outline-info text-dark"
                              onClick={() => handleUpdateOrderStatus(o._id, 'PREPARING')}
                            >
                              Cooking
                            </button>
                            <button
                              className="btn btn-outline-primary"
                              onClick={() => handleUpdateOrderStatus(o._id, 'READY')}
                            >
                              Ready
                            </button>
                            <button
                              className="btn btn-outline-success"
                              onClick={() => handleUpdateOrderStatus(o._id, 'COMPLETED')}
                            >
                              Done
                            </button>
                          </div>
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

      {/* ------------------------------------------------------------- */}
      {/* MODAL: ADD TABLE */}
      {/* ------------------------------------------------------------- */}
      {showTableModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header border-0">
                <h5 className="modal-title fw-bold">Add Dining Table</h5>
                <button type="button" className="btn-close" onClick={() => setShowTableModal(false)}></button>
              </div>
              <form onSubmit={handleCreateTable}>
                <div className="modal-body py-2">
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Table Number / Identifier *</label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      placeholder="e.g. T-1, Table 4, VIP-A"
                      value={tableForm.tableNumber}
                      onChange={(e) => setTableForm({ ...tableForm, tableNumber: e.target.value })}
                      required
                    />
                  </div>
                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label fw-semibold small">Seating Capacity *</label>
                      <input
                        type="number"
                        min="1"
                        max="20"
                        className="form-control rounded-3"
                        value={tableForm.capacity}
                        onChange={(e) => setTableForm({ ...tableForm, capacity: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label fw-semibold small">Initial Status</label>
                      <select
                        className="form-select rounded-3"
                        value={tableForm.status}
                        onChange={(e) => setTableForm({ ...tableForm, status: e.target.value })}
                      >
                        <option value="AVAILABLE">AVAILABLE</option>
                        <option value="RESERVED">RESERVED</option>
                        <option value="OCCUPIED">OCCUPIED</option>
                      </select>
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Floor / Area *</label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      placeholder="e.g. Ground Floor, Rooftop, Window Seat, Outdoor Garden"
                      value={tableForm.floor}
                      onChange={(e) => setTableForm({ ...tableForm, floor: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="modal-footer border-0">
                  <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setShowTableModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-warning rounded-pill px-4 fw-bold text-dark">Save Table</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* MODAL: ADD CATEGORY */}
      {/* ------------------------------------------------------------- */}
      {showCategoryModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header border-0">
                <h5 className="modal-title fw-bold">Add Menu Category</h5>
                <button type="button" className="btn-close" onClick={() => setShowCategoryModal(false)}></button>
              </div>
              <form onSubmit={handleCreateCategory}>
                <div className="modal-body py-2">
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Category Name *</label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      placeholder="e.g. Starters, Main Course, Breads, Desserts"
                      value={categoryForm.categoryName}
                      onChange={(e) => setCategoryForm({ ...categoryForm, categoryName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Description (Optional)</label>
                    <textarea
                      className="form-control rounded-3"
                      rows="2"
                      placeholder="Short description..."
                      value={categoryForm.description}
                      onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer border-0">
                  <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setShowCategoryModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-warning rounded-pill px-4 fw-bold text-dark">Save Category</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* MODAL: ADD MENU ITEM */}
      {/* ------------------------------------------------------------- */}
      {showItemModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header border-0">
                <h5 className="modal-title fw-bold">Add New Dish</h5>
                <button type="button" className="btn-close" onClick={() => setShowItemModal(false)}></button>
              </div>
              <form onSubmit={handleCreateMenuItem}>
                <div className="modal-body py-2">
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Dish / Item Name *</label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      placeholder="e.g. Paneer Butter Masala"
                      value={itemForm.itemName}
                      onChange={(e) => setItemForm({ ...itemForm, itemName: e.target.value })}
                      required
                    />
                  </div>

                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label fw-semibold small">Category *</label>
                      <select
                        className="form-select rounded-3"
                        value={itemForm.categoryId}
                        onChange={(e) => setItemForm({ ...itemForm, categoryId: e.target.value })}
                        required
                      >
                        <option value="">Select Category</option>
                        {categories.map((c) => (
                          <option key={c._id} value={c._id}>{c.categoryName}</option>
                        ))}
                      </select>
                    </div>

                    <div className="col-6">
                      <label className="form-label fw-semibold small">Price (₹) *</label>
                      <input
                        type="number"
                        min="1"
                        className="form-control rounded-3"
                        placeholder="250"
                        value={itemForm.price}
                        onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label fw-semibold small">Food Type</label>
                      <select
                        className="form-select rounded-3"
                        value={itemForm.isVeg ? 'true' : 'false'}
                        onChange={(e) => setItemForm({ ...itemForm, isVeg: e.target.value === 'true' })}
                      >
                        <option value="true">🟢 Vegetarian</option>
                        <option value="false">🔴 Non-Vegetarian</option>
                      </select>
                    </div>

                    <div className="col-6">
                      <label className="form-label fw-semibold small">Prep Time (Mins)</label>
                      <input
                        type="number"
                        min="5"
                        className="form-control rounded-3"
                        value={itemForm.preparationTime}
                        onChange={(e) => setItemForm({ ...itemForm, preparationTime: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Dish Description</label>
                    <textarea
                      className="form-control rounded-3"
                      rows="2"
                      placeholder="Ingredients, flavors, spices..."
                      value={itemForm.description}
                      onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer border-0">
                  <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setShowItemModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-warning rounded-pill px-4 fw-bold text-dark">Add to Menu</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OwnerDashboard;
