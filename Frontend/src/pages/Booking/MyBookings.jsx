import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { toast } from 'react-toastify';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyBookings();
  }, []);

  const fetchMyBookings = async () => {
    try {
      const res = await API.get('/bookings/my-bookings');
      if (Array.isArray(res.data)) {
        setBookings(res.data);
      } else if (res.data?.bookings) {
        setBookings(res.data.bookings);
      } else {
        setBookings([]);
      }
    } catch (err) {
      console.log('Backend API Error, loading sample data for UI verification:', err);
      // Fallback Data for UI Preview
      setBookings([
        {
          _id: '1',
          restaurantId: { name: 'Grand Spice Restro' },
          date: '2026-09-15',
          timeSlot: '08:30 PM',
          guests: 4,
          specialRequest: 'Window Seat Required',
          status: 'Confirmed'
        },
        {
          _id: '2',
          restaurantId: { name: 'Royal Bites Cafe' },
          date: '2026-09-18',
          timeSlot: '01:30 PM',
          guests: 2,
          specialRequest: 'Anniversary Special Setup',
          status: 'Pending'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (id) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      try {
        await API.delete(`/bookings/${id}`);
        toast.success('Booking cancelled successfully');
        setBookings(bookings.filter((b) => b._id !== id));
      } catch (err) {
        toast.error('Failed to cancel booking');
      }
    }
  };

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
        return <span className="badge bg-success-subtle text-success px-3 py-2 rounded-pill fw-semibold">Confirmed</span>;
      case 'pending':
        return <span className="badge bg-warning-subtle text-warning px-3 py-2 rounded-pill fw-semibold">Pending</span>;
      case 'cancelled':
        return <span className="badge bg-danger-subtle text-danger px-3 py-2 rounded-pill fw-semibold">Cancelled</span>;
      default:
        return <span className="badge bg-secondary-subtle text-secondary px-3 py-2 rounded-pill fw-semibold">{status}</span>;
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-warning" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4 py-md-5 min-vh-100">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <span className="culinary-badge mb-2 d-inline-block">
            <i className="bi bi-calendar-heart me-1"></i> Guest Reservations
          </span>
          <h2 className="fw-bold m-0 font-serif" style={{ color: 'var(--text-heading)' }}>My Table Bookings</h2>
          <p className="text-muted small m-0 mt-1">Manage and track your upcoming dining experiences</p>
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="modern-form-card text-center py-5">
          <i className="bi bi-calendar-x display-3 mb-3 d-block" style={{ color: 'var(--text-light)' }}></i>
          <h4 className="fw-bold mt-2 font-serif" style={{ color: 'var(--text-heading)' }}>No Bookings Found</h4>
          <p className="text-muted small mb-4">You haven't reserved any dining tables yet.</p>
          <a href="/book-table" className="btn btn-terracotta px-4 py-2.5">
            <i className="bi bi-calendar-plus me-1"></i> Book a Table Now
          </a>
        </div>
      ) : (
        <div className="row g-4">
          {bookings.map((item) => (
            <div className="col-md-6 col-lg-4" key={item._id}>
              <div className="culinary-card culinary-card-hover h-100 overflow-hidden" style={{ borderRadius: '20px' }}>
                <div 
                  className="card-header border-0 p-3.5 d-flex justify-content-between align-items-center"
                  style={{ backgroundColor: 'var(--bg-warm-tint)', borderBottom: '1px solid var(--border-subtle)' }}
                >
                  <h6 className="fw-bold m-0 font-serif" style={{ color: 'var(--text-heading)' }}>
                    <i className="bi bi-shop me-2" style={{ color: 'var(--primary-terracotta)' }}></i>
                    {item.restaurantId?.name || 'RestroHaven Diner'}
                  </h6>
                  {getStatusBadge(item.status)}
                </div>
                <div className="card-body p-4">
                  <div className="d-flex align-items-center mb-3">
                    <i className="bi bi-calendar-event me-3 fs-5" style={{ color: 'var(--primary-terracotta)' }}></i>
                    <div>
                      <small className="text-muted d-block" style={{ fontSize: '11px' }}>Date</small>
                      <strong style={{ color: 'var(--text-heading)' }}>{item.date}</strong>
                    </div>
                  </div>

                  <div className="d-flex align-items-center mb-3">
                    <i className="bi bi-clock me-3 fs-5" style={{ color: 'var(--primary-terracotta)' }}></i>
                    <div>
                      <small className="text-muted d-block" style={{ fontSize: '11px' }}>Time Slot</small>
                      <strong style={{ color: 'var(--text-heading)' }}>{item.timeSlot}</strong>
                    </div>
                  </div>

                  <div className="d-flex align-items-center mb-3">
                    <i className="bi bi-people me-3 fs-5" style={{ color: 'var(--primary-terracotta)' }}></i>
                    <div>
                      <small className="text-muted d-block" style={{ fontSize: '11px' }}>Party Size</small>
                      <strong style={{ color: 'var(--text-heading)' }}>{item.guests} Persons</strong>
                    </div>
                  </div>

                  {item.specialRequest && (
                    <div className="p-3 rounded-3 mb-3 small" style={{ backgroundColor: 'var(--bg-warm-tint)', border: '1px solid var(--border-subtle)' }}>
                      <small className="text-muted d-block fw-semibold mb-1">Special Request:</small>
                      <div style={{ color: 'var(--text-heading)' }}>{item.specialRequest}</div>
                    </div>
                  )}

                  {item.status !== 'Cancelled' && (
                    <button
                      className="btn btn-outline-danger btn-sm w-100 rounded-pill py-2 mt-2 fw-semibold"
                      onClick={() => handleCancelBooking(item._id)}
                    >
                      <i className="bi bi-x-circle me-1"></i> Cancel Reservation
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookings;