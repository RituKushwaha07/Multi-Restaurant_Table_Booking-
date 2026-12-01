import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import API from '../../services/api';
import { AuthContext } from '../../context/AuthContext';

const TableBooking = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useContext(AuthContext);

  const [restaurants, setRestaurants] = useState([]);
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    restaurantId: location.state?.restaurantId || '',
    tableId: location.state?.tableId || '',
    bookingDate: new Date().toISOString().split('T')[0],
    bookingTime: '20:00',
    guests: 2,
    specialRequest: ''
  });

  useEffect(() => {
    fetchRestaurants();
  }, []);

  useEffect(() => {
    if (formData.restaurantId) {
      fetchTables(formData.restaurantId);
    } else {
      setTables([]);
    }
  }, [formData.restaurantId]);

  const fetchRestaurants = async () => {
    try {
      const res = await API.get('/restaurants');
      const list = res.data?.data || res.data || [];
      setRestaurants(list);
      if (!formData.restaurantId && list.length > 0) {
        setFormData(prev => ({ ...prev, restaurantId: list[0]._id }));
      }
    } catch (err) {
      console.warn('Restaurants load:', err.message);
    }
  };

  const fetchTables = async (restId) => {
    try {
      const res = await API.get(`/tables?restaurantId=${restId}`);
      const list = res.data?.data || [];
      setTables(list);
    } catch (err) {
      console.warn('Tables load:', err.message);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.restaurantId) {
      toast.error('Please select a restaurant');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        restaurantId: formData.restaurantId,
        tableId: formData.tableId || undefined,
        bookingDate: formData.bookingDate,
        bookingTime: formData.bookingTime,
        guests: Number(formData.guests),
        specialRequest: formData.specialRequest
      };

      await API.post('/bookings', payload);
      toast.success('Table reserved successfully! 🍽️');
      navigate('/my-bookings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reserve table. Please try a different slot.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4 py-md-5">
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
                  <h4 className="fw-bold m-0 font-serif" style={{ color: 'var(--text-heading)' }}>Book a Table</h4>
                  <small className="text-muted">Instant table reservation with immediate confirmation</small>
                </div>
              </div>
              <span className="badge rounded-pill fw-semibold px-3 py-1.5 shadow-sm" style={{ backgroundColor: 'var(--bg-warm-tint)', color: 'var(--text-body)', border: '1px solid var(--border-subtle)' }}>
                <i className="bi bi-patch-check-fill text-success me-1"></i>Free Booking
              </span>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="row g-3 g-md-4">
                {/* Select Restaurant */}
                <div className="col-12">
                  <label className="form-label fw-semibold small mb-2" style={{ color: 'var(--text-heading)' }}>
                    <i className="bi bi-shop me-1 text-muted"></i> Select Restaurant *
                  </label>
                  <select
                    name="restaurantId"
                    className="form-select"
                    value={formData.restaurantId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Choose a Restaurant...</option>
                    {restaurants.map((r) => (
                      <option key={r._id} value={r._id}>
                        {r.name} - {r.city} ({r.cuisine})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Booking Date */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold small mb-2" style={{ color: 'var(--text-heading)' }}>
                    <i className="bi bi-calendar3 me-1 text-muted"></i> Date *
                  </label>
                  <input
                    type="date"
                    name="bookingDate"
                    min={new Date().toISOString().split('T')[0]}
                    className="form-control"
                    value={formData.bookingDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Booking Time */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold small mb-2" style={{ color: 'var(--text-heading)' }}>
                    <i className="bi bi-clock me-1 text-muted"></i> Time Slot *
                  </label>
                  <select
                    name="bookingTime"
                    className="form-select"
                    value={formData.bookingTime}
                    onChange={handleChange}
                    required
                  >
                    <option value="12:00">12:00 PM (Lunch)</option>
                    <option value="12:30">12:30 PM (Lunch)</option>
                    <option value="13:00">01:00 PM (Lunch)</option>
                    <option value="13:30">01:30 PM (Lunch)</option>
                    <option value="14:00">02:00 PM (Lunch)</option>
                    <option value="19:00">07:00 PM (Dinner)</option>
                    <option value="19:30">07:30 PM (Dinner)</option>
                    <option value="20:00">08:00 PM (Dinner)</option>
                    <option value="20:30">08:30 PM (Dinner)</option>
                    <option value="21:00">09:00 PM (Dinner)</option>
                    <option value="21:30">09:30 PM (Dinner)</option>
                    <option value="22:00">10:00 PM (Dinner)</option>
                  </select>
                </div>

                {/* Number of Guests */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold small mb-2" style={{ color: 'var(--text-heading)' }}>
                    <i className="bi bi-people me-1 text-muted"></i> Number of Guests *
                  </label>
                  <select
                    name="guests"
                    className="form-select"
                    value={formData.guests}
                    onChange={handleChange}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map((num) => (
                      <option key={num} value={num}>{num} {num === 1 ? 'Guest' : 'Guests'}</option>
                    ))}
                  </select>
                </div>

                {/* Table Preference */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold small mb-2" style={{ color: 'var(--text-heading)' }}>
                    <i className="bi bi-grid me-1 text-muted"></i> Table Preference
                  </label>
                  <select
                    name="tableId"
                    className="form-select"
                    value={formData.tableId}
                    onChange={handleChange}
                  >
                    <option value="">Auto-Assign Best Available</option>
                    {tables.map((t) => (
                      <option key={t._id} value={t._id}>
                        Table {t.tableNumber} ({t.capacity} Seats &bull; {t.floor})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Special Requests */}
                <div className="col-12">
                  <label className="form-label fw-semibold small mb-2" style={{ color: 'var(--text-heading)' }}>
                    <i className="bi bi-chat-left-text me-1 text-muted"></i> Special Requests (Optional)
                  </label>
                  <textarea
                    name="specialRequest"
                    className="form-control"
                    rows="3"
                    style={{ resize: 'none' }}
                    placeholder="e.g. Anniversary celebration, quiet corner table, high chair for kids..."
                    value={formData.specialRequest}
                    onChange={handleChange}
                  ></textarea>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-terracotta w-100 py-3 mt-4 fw-bold fs-6 shadow-sm"
                disabled={loading}
              >
                {loading ? (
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
                <i className="bi bi-shield-check text-success me-1"></i> Free cancellation anytime before the reservation hour
              </small>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TableBooking;
