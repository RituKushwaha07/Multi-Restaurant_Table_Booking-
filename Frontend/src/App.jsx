import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import TrackingChatbot from './components/TrackingChatbot';
import Home from './pages/Home';

// Customer Auth
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';

// Owner Auth & Management
import OwnerLogin from './pages/Auth/OwnerLogin';
import OwnerRegister from './pages/Auth/OwnerRegister';
import OwnerDashboard from './pages/Owner/OwnerDashboard';

// Admin Auth & Management
import AdminLogin from './pages/Admin/AdminLogin';
import AdminDashboard from './pages/Admin/AdminDashboard';

// Restaurant & Dining
import RestaurantDetail from './pages/Restaurant/RestaurantDetail';
import Menu from './pages/Menu/Menu';
import Checkout from './pages/Checkout/Checkout';
import MyOrders from './pages/Order/MyOrders';
import TableBooking from './pages/Booking/TableBooking';
import MyBookings from './pages/Booking/MyBookings';

// Main Public Layout: Warm Navbar + Content + Warm Footer
const MainLayout = () => {
  return (
    <div className="d-flex flex-column min-vh-100" style={{ backgroundColor: 'var(--bg-canvas)' }}>
      <Navbar />
      <main className="flex-grow-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

// Admin Layout: Decoupled independent management layout without public navbar/footer
const AdminLayout = () => {
  return (
    <div className="min-vh-100" style={{ backgroundColor: '#FAF6F0' }}>
      <Outlet />
    </div>
  );
};

function App() {
  return (
    <Router>
      <ToastContainer position="top-right" autoClose={3000} />

      <Routes>
        {/* CUSTOMER AUTHENTICATION (Standalone clean page) */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* RESTAURANT OWNER AUTHENTICATION (Dedicated Partner Portal) */}
        <Route path="/owner/login" element={<OwnerLogin />} />
        <Route path="/owner/register" element={<OwnerRegister />} />

        {/* SUPER ADMIN AUTHENTICATION (Decoupled, unlinked secure portal) */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* MAIN PUBLIC & CUSTOMER EXPERIENCES (With Navbar & Footer) */}
        <Route element={<MainLayout />}>
          {/* Public Landing Page */}
          <Route path="/" element={<Home />} />

          {/* Public Restaurant Discovery & Menus */}
          <Route path="/restaurant/:id" element={<RestaurantDetail />} />
          <Route path="/menu" element={<Menu />} />

          {/* Customer Authenticated Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/book-table" element={<TableBooking />} />
            <Route path="/booking" element={<Navigate to="/book-table" replace />} />
            <Route path="/my-bookings" element={<MyBookings />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/my-orders" element={<MyOrders />} />
          </Route>

          {/* Restaurant Owner Dashboard (also accessible to Super Admin for verification) */}
          <Route element={<ProtectedRoute allowedRoles={['RESTAURANT_OWNER', 'SUPER_ADMIN']} redirectPath="/owner/login" />}>
            <Route path="/owner" element={<OwnerDashboard />} />
          </Route>
        </Route>

        {/* SUPER ADMIN INDEPENDENT CONTROL CENTER (Completely separate from public site) */}
        <Route element={<AdminLayout />}>
          <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']} redirectPath="/admin/login" />}>
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>
        </Route>

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <TrackingChatbot />
    </Router>
  );
}

export default App;
