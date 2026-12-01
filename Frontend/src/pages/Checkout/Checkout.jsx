import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import API from '../../services/api';

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Cart state passed via location state or localStorage
  const cartItems = location.state?.cartItems || [];
  const restaurantId = location.state?.restaurantId || "";
  const bookingId = location.state?.bookingId || null;

  const [specialInstruction, setSpecialInstruction] = useState("");
  const [loading, setLoading] = useState(false);

  const calculateTotal = () => {
    return cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (!restaurantId) {
      toast.error("Restaurant selection missing!");
      return;
    }

    if (cartItems.length === 0) {
      toast.error("Your cart is empty!");
      return;
    }

    setLoading(true);

    // Backend orderController expectation matching payload
    const payload = {
      restaurantId,
      bookingId: bookingId || undefined,
      items: cartItems.map(item => ({
        menuItemId: item._id || item.menuItemId,
        quantity: item.quantity
      })),
      specialInstruction
    };

    try {
      const res = await API.post('/orders', payload);
      if (res.data.success) {
        toast.success('Order placed successfully! 🍕');
        navigate('/my-orders');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4 py-md-5 min-vh-100">
      <div className="row justify-content-center">
        <div className="col-lg-8 col-xl-7">
          <div className="modern-form-card">
            <div className="mb-4 pb-3 border-bottom" style={{ borderColor: 'var(--border-subtle)' }}>
              <span className="culinary-badge mb-2 d-inline-block">
                <i className="bi bi-cart-check me-1"></i> Order Review
              </span>
              <h3 className="fw-bold m-0 font-serif" style={{ color: 'var(--text-heading)' }}>Checkout Summary</h3>
              <p className="text-muted small m-0 mt-1">Confirm your selected dishes before sending to kitchen</p>
            </div>

            {cartItems.length === 0 ? (
              <div className="text-center py-5">
                <i className="bi bi-cart-x display-3 mb-3 d-block" style={{ color: 'var(--text-light)' }}></i>
                <p className="mt-2 text-muted">No items in your checkout list.</p>
                <button className="btn btn-terracotta px-4 py-2.5" onClick={() => navigate('/menu')}>
                  Browse Menu
                </button>
              </div>
            ) : (
              <form onSubmit={handlePlaceOrder}>
                {/* Items Table */}
                <div className="table-responsive mb-4">
                  <table className="table align-middle">
                    <thead>
                      <tr className="text-muted small">
                        <th>Item</th>
                        <th className="text-center">Qty</th>
                        <th className="text-end">Price</th>
                        <th className="text-end">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cartItems.map((item, index) => (
                        <tr key={index}>
                          <td className="fw-semibold" style={{ color: 'var(--text-heading)' }}>{item.itemName}</td>
                          <td className="text-center">{item.quantity}</td>
                          <td className="text-end">₹{item.price}</td>
                          <td className="text-end fw-bold" style={{ color: 'var(--primary-terracotta)' }}>₹{item.price * item.quantity}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Special Instructions */}
                <div className="mb-4">
                  <label className="form-label fw-semibold small mb-2" style={{ color: 'var(--text-heading)' }}>
                    <i className="bi bi-chat-left-text me-1 text-muted"></i> Special Instructions for Chef
                  </label>
                  <textarea
                    className="form-control"
                    rows="3"
                    style={{ resize: 'none' }}
                    placeholder="e.g. Less spicy, extra sauce, allergic to peanuts..."
                    value={specialInstruction}
                    onChange={(e) => setSpecialInstruction(e.target.value)}
                  ></textarea>
                </div>

                {/* Amount Breakdown */}
                <div className="p-3.5 mb-4 rounded-3" style={{ backgroundColor: 'var(--bg-warm-tint)', border: '1px solid var(--border-subtle)' }}>
                  <div className="d-flex justify-content-between fs-4 fw-bold">
                    <span style={{ color: 'var(--text-heading)' }}>Grand Total</span>
                    <span style={{ color: 'var(--primary-terracotta)' }}>₹{calculateTotal()}</span>
                  </div>
                </div>

                <button type="submit" className="btn btn-terracotta w-100 py-3 shadow-sm fw-bold fs-6" disabled={loading}>
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Placing Order...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-bag-check me-2 fs-5"></i>
                      Confirm & Place Order
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;