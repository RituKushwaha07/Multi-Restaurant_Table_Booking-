import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import API from '../../services/api';

const Menu = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMenuData();
  }, []);

  const fetchMenuData = async () => {
    try {
      const [catRes, itemRes] = await Promise.all([
        API.get('/menu-categories'),
        API.get('/menu-items')
      ]);

      // Extract data array safely from backend API response format
      const loadedCategories = catRes.data?.data || catRes.data || [];
      const loadedItems = itemRes.data?.data || itemRes.data || [];

      setCategories(loadedCategories);
      setMenuItems(loadedItems);
    } catch (err) {
      console.log("Backend API offline, using fallback menu items", err);
      
      // Fallback Demo Data for local UI testing
      setCategories([
        { _id: 'cat1', categoryName: 'Starters' },
        { _id: 'cat2', categoryName: 'Main Course' },
        { _id: 'cat3', categoryName: 'Desserts & Beverages' }
      ]);

      setMenuItems([
        { _id: 'm1', itemName: 'Paneer Tikka', price: 280, isVeg: true, categoryId: 'cat1', description: 'Grilled cottage cheese with aromatic spices' },
        { _id: 'm2', itemName: 'Crispy Corn', price: 220, isVeg: true, categoryId: 'cat1', description: 'Fried sweet corn tossed with capsicum and spices' },
        { _id: 'm3', itemName: 'Butter Chicken', price: 380, isVeg: false, categoryId: 'cat2', description: 'Tender chicken cooked in rich tomato and butter gravy' },
        { _id: 'm4', itemName: 'Dal Makhani', price: 260, isVeg: true, categoryId: 'cat2', description: 'Black lentils simmered overnight with butter and cream' },
        { _id: 'm5', itemName: 'Sizzling Brownie', price: 180, isVeg: true, categoryId: 'cat3', description: 'Warm chocolate brownie served with vanilla ice cream' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Add Item to Cart
  const addToCart = (item) => {
    const existing = cart.find((c) => c._id === item._id);
    if (existing) {
      setCart(
        cart.map((c) =>
          c._id === item._id ? { ...c, quantity: c.quantity + 1 } : c
        )
      );
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
    toast.info(`${item.itemName || item.name} added to cart! 🛒`);
  };

  // Remove / Decrease Quantity from Cart
  const removeFromCart = (item) => {
    const existing = cart.find((c) => c._id === item._id);
    if (!existing) return;

    if (existing.quantity === 1) {
      setCart(cart.filter((c) => c._id !== item._id));
      toast.warn(`${item.itemName || item.name} removed from cart`);
    } else {
      setCart(
        cart.map((c) =>
          c._id === item._id ? { ...c, quantity: c.quantity - 1 } : c
        )
      );
    }
  };

  // Total Calculation
  const totalAmount = cart.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);

  // Filter Items by Category
  const filteredItems = selectedCategory === 'all'
    ? menuItems
    : menuItems.filter((item) => {
        const catId = item.categoryId?._id || item.categoryId || item.category;
        return catId === selectedCategory;
      });

  // Navigate to Checkout Screen
  const handleProceedToCheckout = () => {
    if (cart.length === 0) {
      toast.error('Your cart is empty!');
      return;
    }

    const restaurantId = cart[0]?.restaurantId?._id || cart[0]?.restaurantId || "";

    navigate('/checkout', {
      state: {
        cartItems: cart,
        restaurantId: restaurantId
      }
    });
  };

  return (
    <div className="container py-4 min-vh-100">
      <div className="row">
        
        {/* Left Side: Menu Categories & Items */}
        <div className="col-lg-8">
          <div className="mb-4">
            <span className="culinary-badge mb-1 d-inline-block" style={{ backgroundColor: 'var(--bg-terracotta-light)', color: 'var(--primary-terracotta)' }}>
              <i className="bi bi-egg-fried me-1"></i> Fresh Culinary Creations
            </span>
            <h2 className="fw-bold m-0 font-serif" style={{ color: 'var(--text-heading)' }}>Our Food Menu</h2>
            <p className="text-muted small m-0">Explore hand-crafted appetizers, mains, and artisanal desserts</p>
          </div>

          {/* Category Filter Pills */}
          <div className="d-flex gap-2 mb-4 overflow-auto pb-2">
            <button
              className={`cuisine-chip ${selectedCategory === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('all')}
            >
              All Items
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                className={`cuisine-chip ${selectedCategory === cat._id ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat._id)}
              >
                {cat.categoryName || cat.name}
              </button>
            ))}
          </div>

          {/* Menu Items Grid */}
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border" style={{ color: 'var(--primary-terracotta)' }} role="status"></div>
            </div>
          ) : (
            <div className="row g-3 g-md-4">
              {filteredItems.length === 0 ? (
                <div className="text-center py-5 text-muted culinary-card">
                  <i className="bi bi-inbox fs-1 d-block mb-2" style={{ color: 'var(--text-light)' }}></i>
                  No dishes available in this category.
                </div>
              ) : (
                filteredItems.map((item) => (
                  <div className="col-md-6" key={item._id}>
                    <div className="culinary-card culinary-card-hover h-100 p-4 d-flex flex-column justify-content-between">
                      <div>
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <h5 className="fw-bold m-0 font-serif" style={{ color: 'var(--text-heading)' }}>{item.itemName || item.name}</h5>
                          <span className={`badge ${item.isVeg ? 'bg-success' : 'bg-danger'}`}>
                            {item.isVeg ? 'Veg' : 'Non-Veg'}
                          </span>
                        </div>
                        <p className="text-muted small mb-2">{item.description}</p>
                      </div>

                      <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top" style={{ borderColor: 'var(--border-subtle)' }}>
                        <span className="fw-bold fs-5" style={{ color: 'var(--primary-terracotta)' }}>₹{item.price}</span>
                        <button
                          className="btn btn-terracotta-outline btn-sm py-1.5 px-3.5"
                          onClick={() => addToCart(item)}
                        >
                          <i className="bi bi-plus-lg me-1"></i> Add
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Right Side: Order Summary / Cart */}
        <div className="col-lg-4 mt-4 mt-lg-0">
          <div className="modern-form-card sticky-top" style={{ top: '100px' }}>
            <h4 className="fw-bold border-bottom pb-3 font-serif" style={{ color: 'var(--text-heading)', borderColor: 'var(--border-subtle)' }}>
              <i className="bi bi-cart3 me-2" style={{ color: 'var(--primary-terracotta)' }}></i>Your Cart
            </h4>

            {cart.length === 0 ? (
              <div className="text-center py-4 text-muted">
                <i className="bi bi-bag-x fs-1 mb-2 d-block" style={{ color: 'var(--text-light)' }}></i>
                Cart is empty. Add items from the menu.
              </div>
            ) : (
              <div>
                <div className="my-3" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                  {cart.map((c) => (
                    <div key={c._id} className="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom" style={{ borderColor: 'var(--border-subtle)' }}>
                      <div>
                        <span className="fw-semibold d-block" style={{ color: 'var(--text-heading)' }}>{c.itemName || c.name}</span>
                        <small className="text-muted">₹{c.price} x {c.quantity}</small>
                      </div>
                      <div className="btn-group btn-group-sm">
                        <button className="btn btn-outline-danger" onClick={() => removeFromCart(c)}>-</button>
                        <span className="btn btn-light disabled px-3 fw-bold" style={{ backgroundColor: 'var(--bg-warm-tint)', color: 'var(--text-heading)' }}>{c.quantity}</span>
                        <button className="btn btn-outline-success" onClick={() => addToCart(c)}>+</button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-top pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="d-flex justify-content-between fw-bold fs-5 mb-3">
                    <span style={{ color: 'var(--text-heading)' }}>Total Amount:</span>
                    <span style={{ color: 'var(--primary-terracotta)' }}>₹{totalAmount}</span>
                  </div>

                  <button 
                    onClick={handleProceedToCheckout} 
                    className="btn btn-terracotta w-100 py-3 shadow-sm"
                  >
                    Proceed to Checkout <i className="bi bi-arrow-right ms-1"></i>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Menu;