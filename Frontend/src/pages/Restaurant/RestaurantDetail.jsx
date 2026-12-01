import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const RestaurantDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [restaurant, setRestaurant] = useState(null);
  const [tables, setTables] = useState([]);
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [activeTab, setActiveTab] = useState('book'); // book, menu, info
  const [loading, setLoading] = useState(true);

  // Booking Form State
  const [bookingForm, setBookingForm] = useState({
    bookingDate: new Date().toISOString().split('T')[0],
    bookingTime: '19:30',
    guests: 2,
    tableId: '',
    specialRequest: ''
  });
  const [bookingSubmitting, setBookingSubmitting] = useState(false);

  // Cart for this restaurant's menu
  const [cart, setCart] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    fetchRestaurantData();
  }, [id]);

  const fetchRestaurantData = async () => {
    setLoading(true);
    try {
      const [restRes, tableRes, catRes, itemRes] = await Promise.all([
        API.get(`/restaurants/${id}`),
        API.get(`/tables?restaurantId=${id}`).catch(() => ({ data: { data: [] } })),
        API.get(`/menu-categories?restaurantId=${id}`).catch(() => ({ data: { data: [] } })),
        API.get(`/menu-items?restaurantId=${id}`).catch(() => ({ data: { data: [] } })),
      ]);

      setRestaurant(restRes.data.data || restRes.data);
      const fetchedTables = tableRes.data?.data || [];
      setTables(fetchedTables);
      if (fetchedTables.length > 0) {
        setBookingForm(prev => ({ ...prev, tableId: fetchedTables[0]._id }));
      }
      setCategories(catRes.data?.data || []);
      setMenuItems(itemRes.data?.data || []);
    } catch (err) {
      console.error('Error fetching restaurant:', err);
      toast.error('Failed to load restaurant details');
    } finally {
      setLoading(false);
    }
  };

  // Submit Table Booking
  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.info('Please sign in to complete your reservation');
      navigate('/login');
      return;
    }

    setBookingSubmitting(true);
    try {
      const payload = {
        restaurantId: id,
        tableId: bookingForm.tableId || undefined,
        bookingDate: bookingForm.bookingDate,
        bookingTime: bookingForm.bookingTime,
        guests: Number(bookingForm.guests),
        specialRequest: bookingForm.specialRequest
      };

      const res = await API.post('/bookings', payload);
      toast.success('Table reserved successfully! 🎉');
      navigate('/my-bookings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reserve table. Please pick another time or table.');
    } finally {
      setBookingSubmitting(false);
    }
  };

  // Cart operations
  const addToCart = (item) => {
    const existing = cart.find(c => c._id === item._id);
    if (existing) {
      setCart(cart.map(c => c._id === item._id ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      setCart([...cart, { ...item, quantity: 1, restaurantId: id }]);
    }
    toast.info(`${item.itemName} added! 🛒`);
  };

  const removeFromCart = (item) => {
    const existing = cart.find(c => c._id === item._id);
    if (!existing) return;
    if (existing.quantity === 1) {
      setCart(cart.filter(c => c._id !== item._id));
    } else {
      setCart(cart.map(c => c._id === item._id ? { ...c, quantity: c.quantity - 1 } : c));
    }
  };

  const totalCartAmount = cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.warn('Cart is empty!');
      return;
    }
    navigate('/checkout', {
      state: {
        cartItems: cart,
        restaurantId: id
      }
    });
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-warning" role="status">
          <span className="visually-hidden">Loading restaurant...</span>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="container py-5 text-center">
        <h4>Restaurant Not Found</h4>
        <Link to="/" className="btn btn-warning rounded-pill mt-3">Back to Restaurants</Link>
      </div>
    );
  }

  const filteredItems = selectedCategory === 'all'
    ? menuItems
    : menuItems.filter(item => (item.categoryId?._id || item.categoryId) === selectedCategory);

  return (
    <div className="container py-4 py-md-5">
      {/* Restaurant Hero Card */}
      <div className="culinary-card overflow-hidden mb-4 shadow-sm" style={{ borderRadius: '24px' }}>
        <div className="position-relative" style={{ height: '280px' }}>
          <img
            src={restaurant.images?.[0] || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80'}
            alt={restaurant.name}
            className="w-100 h-100 object-fit-cover"
          />
          <div className="position-absolute top-0 start-0 w-100 h-100" style={{ background: 'linear-gradient(to top, rgba(20,16,13,0.95) 0%, rgba(20,16,13,0.5) 60%, rgba(20,16,13,0.15) 100%)' }}></div>
          <div className="position-absolute bottom-0 start-0 p-4 p-md-5 text-white">
            <span className="badge rounded-pill px-3 py-1.5 fw-bold mb-2 shadow-sm" style={{ backgroundColor: 'var(--primary-terracotta)', color: '#fff', fontSize: '12px' }}>
              <i className="bi bi-tag-fill me-1"></i>{restaurant.cuisine}
            </span>
            <h2 className="display-6 fw-bold mb-2 text-white font-serif">{restaurant.name}</h2>
            <p className="m-0 text-light opacity-90 small">
              <i className="bi bi-geo-alt-fill me-1" style={{ color: 'var(--primary-terracotta)' }}></i>{restaurant.address}, {restaurant.city}, {restaurant.state}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <ul className="nav nav-pills mb-4 gap-2 p-1.5 rounded-pill shadow-sm" style={{ backgroundColor: 'var(--bg-warm-tint)', border: '1px solid var(--border-subtle)', width: 'fit-content' }}>
        <li className="nav-item">
          <button
            className={`nav-link rounded-pill px-4 py-2 fw-semibold ${activeTab === 'book' ? 'active text-white' : 'text-secondary'}`}
            style={activeTab === 'book' ? { backgroundColor: 'var(--primary-terracotta)' } : {}}
            onClick={() => setActiveTab('book')}
          >
            <i className="bi bi-calendar2-check me-2"></i>Book a Table
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link rounded-pill px-4 py-2 fw-semibold ${activeTab === 'menu' ? 'active text-white' : 'text-secondary'}`}
            style={activeTab === 'menu' ? { backgroundColor: 'var(--primary-terracotta)' } : {}}
            onClick={() => setActiveTab('menu')}
          >
            <i className="bi bi-book me-2"></i>Food Menu ({menuItems.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link rounded-pill px-4 py-2 fw-semibold ${activeTab === 'info' ? 'active text-white' : 'text-secondary'}`}
            style={activeTab === 'info' ? { backgroundColor: 'var(--primary-terracotta)' } : {}}
            onClick={() => setActiveTab('info')}
          >
            <i className="bi bi-info-circle me-2"></i>About & Details
          </button>
        </li>
      </ul>

      {/* TAB 1: BOOK A TABLE */}
      {activeTab === 'book' && (
        <div className="row justify-content-center">
          <div className="col-lg-8 col-xl-7">
            <div className="modern-form-card">
              
              {/* Header */}
              <div className="d-flex align-items-center justify-content-between pb-3 mb-4 border-bottom" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="d-flex align-items-center gap-3">
                  <div 
                    className="rounded-circle d-flex align-items-center justify-content-center shadow-sm"
                    style={{ width: '48px', height: '48px', backgroundColor: 'var(--bg-terracotta-light)', color: 'var(--primary-terracotta)' }}
                  >
                    <i className="bi bi-calendar2-check-fill fs-4"></i>
                  </div>
                  <div>
                    <h4 className="fw-bold m-0 font-serif" style={{ color: 'var(--text-heading)' }}>Reserve Your Table</h4>
                    <small className="text-muted">Instant table confirmation &bull; No deposit required</small>
                  </div>
                </div>
                <span className="badge rounded-pill fw-semibold px-3 py-1.5 shadow-sm" style={{ backgroundColor: 'var(--bg-warm-tint)', color: 'var(--text-body)', border: '1px solid var(--border-subtle)' }}>
                  <i className="bi bi-shield-check text-success me-1"></i>Instant Hold
                </span>
              </div>

              <form onSubmit={handleBookingSubmit}>
                <div className="row g-3 g-md-4">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small mb-2" style={{ color: 'var(--text-heading)' }}>
                      <i className="bi bi-calendar3 me-1 text-muted"></i> Date *
                    </label>
                    <input
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      className="form-control"
                      value={bookingForm.bookingDate}
                      onChange={(e) => setBookingForm({ ...bookingForm, bookingDate: e.target.value })}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold small mb-2" style={{ color: 'var(--text-heading)' }}>
                      <i className="bi bi-clock me-1 text-muted"></i> Preferred Time *
                    </label>
                    <select
                      className="form-select"
                      value={bookingForm.bookingTime}
                      onChange={(e) => setBookingForm({ ...bookingForm, bookingTime: e.target.value })}
                      required
                    >
                      <option value="12:00">12:00 PM (Lunch)</option>
                      <option value="13:00">01:00 PM (Lunch)</option>
                      <option value="14:00">02:00 PM (Lunch)</option>
                      <option value="19:00">07:00 PM (Dinner)</option>
                      <option value="19:30">07:30 PM (Dinner)</option>
                      <option value="20:00">08:00 PM (Dinner)</option>
                      <option value="20:30">08:30 PM (Dinner)</option>
                      <option value="21:00">09:00 PM (Dinner)</option>
                      <option value="21:30">09:30 PM (Dinner)</option>
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold small mb-2" style={{ color: 'var(--text-heading)' }}>
                      <i className="bi bi-people me-1 text-muted"></i> Number of Guests *
                    </label>
                    <select
                      className="form-select"
                      value={bookingForm.guests}
                      onChange={(e) => setBookingForm({ ...bookingForm, guests: Number(e.target.value) })}
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map(n => (
                        <option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold small mb-2" style={{ color: 'var(--text-heading)' }}>
                      <i className="bi bi-grid me-1 text-muted"></i> Seating Preference
                    </label>
                    <select
                      className="form-select"
                      value={bookingForm.tableId}
                      onChange={(e) => setBookingForm({ ...bookingForm, tableId: e.target.value })}
                    >
                      {tables.length === 0 ? (
                        <option value="">Auto-Assign Best Available Table</option>
                      ) : (
                        tables.map(t => (
                          <option key={t._id} value={t._id}>
                            Table {t.tableNumber} ({t.capacity} Seats &bull; {t.floor})
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  <div className="col-12">
                    <label className="form-label fw-semibold small mb-2" style={{ color: 'var(--text-heading)' }}>
                      <i className="bi bi-chat-left-text me-1 text-muted"></i> Special Requests (Optional)
                    </label>
                    <textarea
                      className="form-control"
                      rows="3"
                      style={{ resize: 'none' }}
                      placeholder="e.g. Quiet corner table, anniversary celebration, high chair for kids..."
                      value={bookingForm.specialRequest}
                      onChange={(e) => setBookingForm({ ...bookingForm, specialRequest: e.target.value })}
                    ></textarea>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-terracotta w-100 py-3 fw-bold fs-6 shadow-sm mt-4"
                  disabled={bookingSubmitting}
                >
                  {bookingSubmitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Reserving Table...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check2-circle me-2 fs-5"></i>
                      Confirm Table Reservation
                    </>
                  )}
                </button>

                <small className="text-muted d-block text-center mt-3">
                  <i className="bi bi-clock-history me-1 text-warning"></i> Tables held for 15 minutes past reservation time
                </small>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: RESTAURANT FOOD MENU */}
      {activeTab === 'menu' && (
        <div className="row g-4">
          <div className="col-lg-8">
            {/* Category Pills */}
            <div className="d-flex gap-2 mb-4 overflow-auto pb-2">
              <button
                className={`cuisine-chip ${selectedCategory === 'all' ? 'active' : ''}`}
                onClick={() => setSelectedCategory('all')}
              >
                All Dishes
              </button>
              {categories.map(cat => (
                <button
                  key={cat._id}
                  className={`cuisine-chip ${selectedCategory === cat._id ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat._id)}
                >
                  {cat.categoryName}
                </button>
              ))}
            </div>

            {filteredItems.length === 0 ? (
              <div className="modern-form-card text-center py-5">
                <i className="bi bi-egg-fried display-3 text-muted mb-3 d-block"></i>
                <h5 className="fw-bold">No Dishes in this Category</h5>
                <p className="text-muted small">Please check other categories or check back soon.</p>
              </div>
            ) : (
              <div className="row g-3 g-md-4">
                {filteredItems.map(item => (
                  <div className="col-md-6" key={item._id}>
                    <div className="culinary-card culinary-card-hover p-4 h-100 d-flex flex-column justify-content-between">
                      <div>
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <h6 className="fw-bold m-0" style={{ color: 'var(--text-heading)' }}>{item.itemName}</h6>
                          <span className={`badge ${item.isVeg ? 'bg-success' : 'bg-danger'}`}>
                            {item.isVeg ? 'Veg' : 'Non-Veg'}
                          </span>
                        </div>
                        <p className="text-muted small mb-3">{item.description || 'Delicious freshly prepared specialty.'}</p>
                      </div>
                      <div className="d-flex justify-content-between align-items-center pt-3 border-top" style={{ borderColor: 'var(--border-subtle)' }}>
                        <span className="fw-bold fs-5" style={{ color: 'var(--primary-terracotta)' }}>₹{item.price}</span>
                        <button
                          className="btn btn-sm btn-terracotta-outline fw-semibold px-3 py-1.5"
                          onClick={() => addToCart(item)}
                        >
                          <i className="bi bi-plus-lg me-1"></i> Add
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cart Sidebar */}
          <div className="col-lg-4">
            <div className="modern-form-card sticky-top" style={{ top: '100px' }}>
              <h5 className="fw-bold mb-3 border-bottom pb-3 font-serif" style={{ color: 'var(--text-heading)' }}>
                <i className="bi bi-cart3 me-2" style={{ color: 'var(--primary-terracotta)' }}></i>Order at Table
              </h5>
              {cart.length === 0 ? (
                <div className="text-center py-4 text-muted">
                  <i className="bi bi-bag-x fs-1 mb-2 d-block"></i>
                  <small>No food items selected yet.</small>
                </div>
              ) : (
                <div>
                  <div className="mb-3" style={{ maxHeight: '280px', overflowY: 'auto' }}>
                    {cart.map(c => (
                      <div key={c._id} className="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom" style={{ borderColor: 'var(--border-subtle)' }}>
                        <div>
                          <div className="fw-semibold small" style={{ color: 'var(--text-heading)' }}>{c.itemName}</div>
                          <small className="text-muted">₹{c.price} x {c.quantity}</small>
                        </div>
                        <div className="btn-group btn-group-sm">
                          <button className="btn btn-outline-danger py-0 px-2" onClick={() => removeFromCart(c)}>-</button>
                          <span className="btn btn-light disabled px-2 fw-bold text-dark">{c.quantity}</span>
                          <button className="btn btn-outline-success py-0 px-2" onClick={() => addToCart(c)}>+</button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-top pt-3 mb-3" style={{ borderColor: 'var(--border-subtle)' }}>
                    <div className="d-flex justify-content-between fw-bold fs-5">
                      <span style={{ color: 'var(--text-heading)' }}>Total:</span>
                      <span style={{ color: 'var(--primary-terracotta)' }}>₹{totalCartAmount}</span>
                    </div>
                  </div>

                  <button onClick={handleCheckout} className="btn btn-terracotta w-100 py-3 shadow-sm">
                    Proceed to Checkout <i className="bi bi-arrow-right ms-1"></i>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ABOUT & DETAILS */}
      {activeTab === 'info' && (
        <div className="modern-form-card">
          <h4 className="fw-bold mb-3 font-serif" style={{ color: 'var(--text-heading)' }}>About {restaurant.name}</h4>
          <p className="text-muted">{restaurant.description}</p>
          <hr style={{ borderColor: 'var(--border-subtle)' }} />
          <div className="row g-4 pt-2">
            <div className="col-md-4">
              <h6 className="fw-bold" style={{ color: 'var(--text-heading)' }}><i className="bi bi-geo-alt me-2" style={{ color: 'var(--primary-terracotta)' }}></i>Address</h6>
              <p className="text-muted small m-0">{restaurant.address}<br />{restaurant.city}, {restaurant.state}, {restaurant.country}</p>
            </div>
            <div className="col-md-4">
              <h6 className="fw-bold" style={{ color: 'var(--text-heading)' }}><i className="bi bi-cup-hot me-2" style={{ color: 'var(--primary-terracotta)' }}></i>Cuisine</h6>
              <p className="text-muted small m-0">{restaurant.cuisine}</p>
            </div>
            <div className="col-md-4">
              <h6 className="fw-bold" style={{ color: 'var(--text-heading)' }}><i className="bi bi-shield-check me-2" style={{ color: 'var(--accent-sage)' }}></i>Verification</h6>
              <p className="text-muted small m-0">
                Status: <span className="badge rounded-pill bg-success-subtle text-success px-2.5 py-1">{restaurant.approvalStatus}</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RestaurantDetail;
