import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import { toast } from 'react-toastify';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyOrders();
  }, []);

  const fetchMyOrders = async () => {
    try {
      const res = await API.get('/orders/my');
      if (res.data && res.data.data) {
        setOrders(res.data.data);
      } else if (Array.isArray(res.data)) {
        setOrders(res.data);
      } else {
        setOrders([]);
      }
    } catch (err) {
      console.log('Error fetching orders, loading mock data for preview:', err);
      // Demo fallback if backend is not seeded yet
      setOrders([
        {
          _id: 'ord_101',
          restaurantId: { name: 'Royal Indian Spice Diner', address: 'Connaught Place', city: 'New Delhi' },
          createdAt: new Date().toISOString(),
          totalAmount: 540,
          status: 'PREPARING',
          specialInstruction: 'Extra green chutney please',
          items: [
            { itemName: 'Paneer Butter Masala', quantity: 1, price: 320, total: 320 },
            { itemName: 'Garlic Naan', quantity: 2, price: 110, total: 220 }
          ]
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const s = (status || 'PENDING').toUpperCase();
    switch (s) {
      case 'PENDING':
        return <span className="badge bg-warning text-dark px-3 py-2 rounded-pill"><i className="bi bi-clock me-1"></i> Received</span>;
      case 'PREPARING':
        return <span className="badge bg-info text-dark px-3 py-2 rounded-pill"><i className="bi bi-fire me-1"></i> Cooking</span>;
      case 'READY':
        return <span className="badge bg-primary text-white px-3 py-2 rounded-pill"><i className="bi bi-bell me-1"></i> Ready</span>;
      case 'COMPLETED':
        return <span className="badge bg-success text-white px-3 py-2 rounded-pill"><i className="bi bi-check-circle me-1"></i> Served</span>;
      case 'CANCELLED':
        return <span className="badge bg-danger text-white px-3 py-2 rounded-pill"><i className="bi bi-x-circle me-1"></i> Cancelled</span>;
      default:
        return <span className="badge bg-secondary text-white px-3 py-2 rounded-pill">{status}</span>;
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-50 py-5">
        <div className="spinner-border text-warning" role="status">
          <span className="visually-hidden">Loading orders...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4 py-md-5 min-vh-100">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <span className="culinary-badge mb-2 d-inline-block">
            <i className="bi bi-receipt me-1"></i> Order History
          </span>
          <h2 className="fw-bold m-0 font-serif" style={{ color: 'var(--text-heading)' }}>My Orders</h2>
          <p className="text-muted small m-0 mt-1">Track your dining orders and kitchen status</p>
        </div>
        <Link to="/menu" className="btn btn-terracotta btn-sm px-4 py-2">
          <i className="bi bi-plus-lg me-1"></i> Order More Dishes
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="modern-form-card text-center py-5">
          <i className="bi bi-receipt-cutoff display-3 mb-3 d-block" style={{ color: 'var(--text-light)' }}></i>
          <h4 className="fw-bold font-serif" style={{ color: 'var(--text-heading)' }}>No Orders Placed Yet</h4>
          <p className="text-muted small mb-4">You haven't ordered any food dishes yet. Check out our delicious menu!</p>
          <div>
            <Link to="/menu" className="btn btn-terracotta px-4 py-2.5">
              Browse Food Menu
            </Link>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {orders.map((order) => (
            <div className="col-lg-6" key={order._id}>
              <div className="culinary-card culinary-card-hover h-100 overflow-hidden" style={{ borderRadius: '20px' }}>
                <div 
                  className="card-header border-0 p-3.5 px-4 d-flex justify-content-between align-items-center"
                  style={{ backgroundColor: 'var(--bg-warm-tint)', borderBottom: '1px solid var(--border-subtle)' }}
                >
                  <div>
                    <h6 className="fw-bold m-0 font-serif" style={{ color: 'var(--text-heading)' }}>
                      <i className="bi bi-shop me-2" style={{ color: 'var(--primary-terracotta)' }}></i>
                      {order.restaurantId?.name || 'Restaurant Order'}
                    </h6>
                    <small className="text-muted">
                      {order.createdAt ? new Date(order.createdAt).toLocaleDateString() + ' at ' + new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recent'}
                    </small>
                  </div>
                  {getStatusBadge(order.status || order.orderStatus)}
                </div>

                <div className="card-body p-4">
                  <div className="table-responsive">
                    <table className="table table-sm align-middle mb-3">
                      <thead>
                        <tr className="text-muted small">
                          <th>Item</th>
                          <th className="text-center">Qty</th>
                          <th className="text-end">Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(order.items || []).map((item, idx) => (
                          <tr key={idx}>
                            <td className="fw-medium">{item.itemName || item.menuItemId?.itemName || 'Item'}</td>
                            <td className="text-center">{item.quantity}</td>
                            <td className="text-end fw-semibold">₹{item.total || (item.price * item.quantity)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {order.specialInstruction && (
                    <div className="p-3 rounded-3 mb-3 small" style={{ backgroundColor: 'var(--bg-warm-tint)', border: '1px solid var(--border-subtle)' }}>
                      <i className="bi bi-chat-left-dots me-2" style={{ color: 'var(--primary-terracotta)' }}></i>
                      <strong>Note:</strong> {order.specialInstruction}
                    </div>
                  )}

                  <div className="d-flex justify-content-between align-items-center pt-3 border-top" style={{ borderColor: 'var(--border-subtle)' }}>
                    <span className="text-muted">Total Bill:</span>
                    <span className="fs-4 fw-bold" style={{ color: 'var(--primary-terracotta)' }}>₹{order.totalAmount}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
