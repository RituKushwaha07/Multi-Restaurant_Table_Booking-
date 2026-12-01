import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="footer-warm pt-5 pb-4 mt-5">
      <div className="container px-4 px-md-5">
        <div className="row g-4 mb-5">
          {/* Brand Info */}
          <div className="col-lg-4 col-md-6">
            <div className="d-flex align-items-center mb-3">
              <div
                className="rounded-circle d-flex align-items-center justify-content-center me-2 shadow-sm"
                style={{ width: '40px', height: '40px', backgroundColor: 'var(--primary-terracotta)' }}
              >
                <i className="bi bi-shop-window text-white fs-5"></i>
              </div>
              <span className="fs-4 fw-bold text-white font-serif">
                Restro<span style={{ color: 'var(--primary-terracotta)' }}>Haven</span>
              </span>
            </div>
            <p className="small text-light opacity-75 mb-3" style={{ maxWidth: '320px', lineHeight: '1.7' }}>
              Your premier multi-restaurant discovery and table reservation platform. Discover curated culinary destinations, reserve tables without waiting, and taste perfection.
            </p>
            <div className="d-flex gap-2">
              <span className="btn btn-sm btn-outline-secondary rounded-circle" style={{ width: '36px', height: '36px' }}>
                <i className="bi bi-instagram"></i>
              </span>
              <span className="btn btn-sm btn-outline-secondary rounded-circle" style={{ width: '36px', height: '36px' }}>
                <i className="bi bi-facebook"></i>
              </span>
              <span className="btn btn-sm btn-outline-secondary rounded-circle" style={{ width: '36px', height: '36px' }}>
                <i className="bi bi-twitter-x"></i>
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="col-lg-2 col-md-6 col-6">
            <h6 className="text-white fw-bold mb-3">Explore</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2 m-0">
              <li><Link to="/">Browse Restaurants</Link></li>
              <li><Link to="/menu">Dishes & Menu</Link></li>
              <li><Link to="/book-table">Reserve a Table</Link></li>
              <li><Link to="/login">Diner Sign In</Link></li>
            </ul>
          </div>

          {/* For Restaurants / Partners */}
          <div className="col-lg-3 col-md-6 col-6">
            <h6 className="text-white fw-bold mb-3">Restaurant Partners</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2 m-0">
              <li><Link to="/owner/register">Host Your Restaurant</Link></li>
              <li><Link to="/owner/login">Partner Portal Sign In</Link></li>
              <li><a href="#how-it-works">How It Works</a></li>
              <li><a href="#testimonials">Customer Stories</a></li>
            </ul>
          </div>

          {/* Contact & Hours */}
          <div className="col-lg-3 col-md-6">
            <h6 className="text-white fw-bold mb-3">Customer Support</h6>
            <p className="small text-light opacity-75 mb-2">
              <i className="bi bi-geo-alt me-2 text-warning"></i> Connaught Place, New Delhi, India
            </p>
            <p className="small text-light opacity-75 mb-2">
              <i className="bi bi-envelope me-2 text-warning"></i> support@restroapp.com
            </p>
            <p className="small text-light opacity-75 mb-0">
              <i className="bi bi-telephone me-2 text-warning"></i> +91 98765 43210
            </p>
          </div>
        </div>

        {/* Bottom Sub-footer */}
        <div className="pt-4 border-top border-secondary border-opacity-25 d-flex flex-wrap justify-content-between align-items-center gap-2 small text-light opacity-75">
          <div>
            &copy; {new Date().getFullYear()} RestroHaven Technologies. All rights reserved.
          </div>
          <div className="d-flex gap-3">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Cookie Preferences</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
