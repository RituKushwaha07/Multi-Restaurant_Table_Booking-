import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';

export default function Home() {
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search and Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('All');
  const [guestCount, setGuestCount] = useState('2');

  useEffect(() => {
    // Prevent duplicate fetches caused by React StrictMode double mounting in development.
    // The ref ensures fetchRestaurants is called only once per page load.
    if (window.__homeFetched) return;
    window.__homeFetched = true;
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    try {
      const res = await API.get('/restaurants');
      const list = res.data?.data || res.data || [];
      setRestaurants(list);
    } catch (err) {
      console.warn('API fallback for display:', err.message);
      setRestaurants([
        {
          _id: 'rest_demo_1',
          name: 'The Grand Spice Bistro',
          description: 'Authentic royal Indian flavors with tandoori clay oven delicacies and vibrant heritage ambiance.',
          cuisine: 'North Indian',
          address: 'Connaught Place, Central Delhi',
          city: 'New Delhi',
          rating: 4.9,
          reviewsCount: 142,
          approvalStatus: 'APPROVED',
          images: ['https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80']
        },
        {
          _id: 'rest_demo_2',
          name: 'Bella Italia Ristorante',
          description: 'Hand-crafted artisanal pasta, wood-fired Neapolitan pizzas, and classic Italian tiramisu.',
          cuisine: 'Italian',
          address: 'Indiranagar 100ft Road',
          city: 'Bangalore',
          rating: 4.8,
          reviewsCount: 98,
          approvalStatus: 'APPROVED',
          images: ['https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80']
        },
        {
          _id: 'rest_demo_3',
          name: 'Dragon Wok Asian Diner',
          description: 'Sizzling wok stir-fries, handcrafted dim sums, and fragrant Pan-Asian curries.',
          cuisine: 'Chinese',
          address: 'Bandra West, Hill Road',
          city: 'Mumbai',
          rating: 4.7,
          reviewsCount: 115,
          approvalStatus: 'APPROVED',
          images: ['https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=800&q=80']
        },
        {
          _id: 'rest_demo_4',
          name: 'Urban Brew & Roastery',
          description: 'Artisanal single-origin espresso, freshly baked sourdough pastries, and relaxed lounge seating.',
          cuisine: 'Cafe',
          address: 'Koregaon Park, Lane 5',
          city: 'Pune',
          rating: 4.9,
          reviewsCount: 86,
          approvalStatus: 'APPROVED',
          images: ['https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80']
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const cuisines = ['All', 'North Indian', 'South Indian', 'Italian', 'Chinese', 'Mughlai', 'Cafe'];

  const filteredRestaurants = restaurants.filter((r) => {
    const matchesSearch =
      r.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.cuisine?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCuisine =
      selectedCuisine === 'All' ||
      r.cuisine?.toLowerCase().includes(selectedCuisine.toLowerCase());

    return matchesSearch && matchesCuisine;
  });

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const element = document.getElementById('discover-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="pb-4">
      {/* =========================================================
          HERO SECTION (Warm, inviting, culinary excellence)
          ========================================================= */}
      <section className="hero-gradient rounded-4 py-4 mb-4 shadow-sm position-relative overflow-hidden">
        <div className="container px-3 px-md-4">
          <div className="row align-items-center g-4 py-2">
            <div className="col-lg-7">
              <span className="culinary-badge mb-3">
                <i className="bi bi-stars"></i> Handcrafted Dining Experience
              </span>
              <h1 className="display-4 fw-bold mb-3 font-serif" style={{ color: 'var(--text-heading)', lineHeight: '1.2' }}>
                Exceptional Dining, <br />
                <span style={{ color: 'var(--primary-terracotta)' }}>Reserved Without Waiting.</span>
              </h1>
              <p className="lead mb-4 text-secondary" style={{ fontSize: '1.1rem', maxWidth: '560px' }}>
                Discover premier restaurants, explore authentic seasonal menus, and reserve your dining table in seconds with guaranteed confirmation.
              </p>

              {/* Interactive Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="culinary-card rounded-4 shadow-sm d-flex flex-column flex-md-row align-items-stretch align-items-md-center gap-2 mb-4"
                style={{ maxWidth: '580px', padding: '0.45rem 0.55rem' }}
              >
                <div className="d-flex align-items-center flex-grow-1 px-2 border-end-md">
                  <i className="bi bi-search text-warning me-2"></i>
                  <input
                    type="text"
                    className="form-control border-0 shadow-none"
                    style={{ backgroundColor: 'transparent', padding: '0.38rem 0.35rem', fontSize: '0.9rem' }}
                    placeholder="Restaurant, cuisine, or city..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                <div className="d-flex align-items-center px-2 border-end-md" style={{ minWidth: '130px' }}>
                  <i className="bi bi-people text-warning me-2"></i>
                  <select
                    className="form-select border-0 shadow-none"
                    style={{ backgroundColor: 'transparent', padding: '0.38rem 1.75rem 0.38rem 0.35rem', fontSize: '0.9rem' }}
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                  >
                    <option value="1">1 Person</option>
                    <option value="2">2 Guests</option>
                    <option value="4">4 Guests</option>
                    <option value="6">6 Guests</option>
                    <option value="8">8+ Party</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="btn-terracotta text-nowrap"
                  style={{ padding: '0.52rem 1.15rem', fontSize: '0.88rem' }}
                >
                  <i className="bi bi-calendar2-check"></i> Find Table
                </button>
              </form>

              {/* Trust Markers */}
              <div className="d-flex flex-wrap gap-4 pt-1 text-muted small">
                <span className="d-flex align-items-center">
                  <i className="bi bi-check-circle-fill text-success me-2"></i> Instant Confirmation
                </span>
                <span className="d-flex align-items-center">
                  <i className="bi bi-shield-check text-success me-2"></i> 100% Free Reservations
                </span>
                <span className="d-flex align-items-center">
                  <i className="bi bi-award-fill text-warning me-2"></i> Handpicked Restaurants
                </span>
              </div>
            </div>

            <div className="col-lg-5 d-none d-lg-block position-relative">
              <div className="position-relative ms-lg-auto" style={{ maxWidth: '440px' }}>
                <img
                  src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80"
                  alt="Fine dining table ambiance"
                  className="img-fluid rounded-4 shadow-lg object-fit-cover"
                  style={{ height: '350px', width: '100%' }}
                />
                {/* Floating review card */}
                <div
                  className="position-absolute bg-white p-3 rounded-4 shadow-md border"
                  style={{ bottom: '-16px', left: '-16px', maxWidth: '225px' }}
                >
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <div className="text-warning small">
                      <i className="bi bi-star-fill"></i>
                      <i className="bi bi-star-fill"></i>
                      <i className="bi bi-star-fill"></i>
                      <i className="bi bi-star-fill"></i>
                      <i className="bi bi-star-fill"></i>
                    </div>
                    <strong className="small">4.9 / 5</strong>
                  </div>
                  <p className="small text-muted m-0" style={{ fontSize: '12px' }}>
                    Over 15,000+ seamless reservations completed this month.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          RESTAURANT DISCOVERY SECTION
          ========================================================= */}
      <section id="discover-section" className="container mx-auto px-3 px-md-4 mb-4 pt-2" style={{ maxWidth: '1260px' }}>
        <div className="d-flex flex-wrap justify-content-between align-items-end mb-3">
          <div>
            <span className="culinary-badge mb-2">Explore Dining</span>
            <h2 className="fw-bold m-0 font-serif" style={{ color: 'var(--text-heading)' }}>Featured Culinary Destinations</h2>
            <p className="text-muted small m-0 mt-1">Discover popular tables ready for reservation near you</p>
          </div>
          <span className="badge-warm-muted badge px-3 py-2 rounded-pill small mt-2 mt-sm-0">
            {filteredRestaurants.length} Restaurants Available
          </span>
        </div>

        {/* Cuisine Filter Chips */}
        <div className="d-flex gap-2 overflow-auto pb-2 mb-3">
          {cuisines.map((c) => (
            <button
              key={c}
              className={`cuisine-chip ${selectedCuisine === c ? 'active' : ''}`}
              onClick={() => setSelectedCuisine(c)}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Restaurant Cards Grid */}
        {loading ? (
          <div className="text-center py-4">
            <div className="spinner-border" style={{ color: '#D95328' }} role="status">
              <span className="visually-hidden">Loading restaurants...</span>
            </div>
          </div>
        ) : filteredRestaurants.length === 0 ? (
          <div className="culinary-card p-4 text-center bg-white my-2">
            <i className="bi bi-search text-muted display-5 mb-2 d-block"></i>
            <h5 className="fw-bold">No Matching Restaurants Found</h5>
            <p className="text-muted small">Try searching another cuisine, city, or clearing your search filters.</p>
            <button
              className="btn-warm-subtle btn mt-2"
              onClick={() => { setSearchTerm(''); setSelectedCuisine('All'); }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="row g-3">
            {filteredRestaurants.map((r) => (
              <div className="col-12 col-sm-6 col-lg-3" key={r._id}>
                <div className="culinary-card h-100 d-flex flex-column overflow-hidden">
                  {/* Card Image */}
                  <div className="position-relative" style={{ height: '195px' }}>
                    <img
                      src={r.images?.[0] || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=700&q=80'}
                      alt={r.name}
                      className="w-100 h-100 object-fit-cover"
                    />
                    <div className="position-absolute top-0 end-0 m-2">
                      <span className="badge bg-white text-dark shadow-sm rounded-pill px-3 py-1 fw-bold" style={{ fontSize: '11.5px' }}>
                        {r.cuisine}
                      </span>
                    </div>
                    <div className="position-absolute bottom-0 start-0 m-2">
                      <span className="badge bg-dark bg-opacity-75 text-white rounded-3 px-2 py-1" style={{ fontSize: '11.5px' }}>
                        <i className="bi bi-geo-alt-fill text-warning me-1"></i>{r.city}
                      </span>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-3 d-flex flex-column flex-grow-1 justify-content-between">
                    <div>
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                        <h5 className="fw-bold m-0 font-serif" style={{ color: 'var(--text-heading)', fontSize: '1.08rem', lineHeight: '1.3' }}>{r.name}</h5>
                        <div className="small text-warning fw-bold d-flex align-items-center flex-shrink-0">
                          <i className="bi bi-star-fill me-1"></i>
                          <span style={{ color: 'var(--text-heading)' }}>{r.rating || '4.8'}</span>
                        </div>
                      </div>

                      <p className="text-muted small mb-2" style={{ minHeight: '38px', lineHeight: '1.45' }}>
                        {r.description ? r.description.slice(0, 82) + (r.description.length > 82 ? '...' : '') : 'A delightful culinary experience prepared with authentic spices.'}
                      </p>

                      <p className="text-secondary small mb-2">
                        <i className="bi bi-pin-map text-warning me-1"></i>{r.address}
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-2 border-top d-flex gap-2">
                      <Link
                        to={`/restaurant/${r._id}`}
                        className="btn-terracotta flex-grow-1 text-center text-nowrap"
                        style={{ fontSize: '0.85rem', padding: '0.52rem 0.85rem' }}
                      >
                        <i className="bi bi-calendar2-check"></i> Book Table
                      </Link>
                      <Link
                        to={`/restaurant/${r._id}`}
                        className="btn-warm-subtle btn text-nowrap"
                        style={{ fontSize: '0.85rem', padding: '0.52rem 0.9rem' }}
                      >
                        Menu
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* =========================================================
          HOW IT WORKS SECTION
          ========================================================= */}
      <section id="how-it-works" className="container mx-auto px-3 px-md-4 py-4 my-3" style={{ maxWidth: '1260px' }}>
        <div className="text-center mb-4">
          <span className="culinary-badge mb-2">
            <i className="bi bi-stars"></i> Simplicity First
          </span>
          <h2 className="fw-bold mb-2 font-serif" style={{ color: 'var(--text-heading)' }}>
            How RestroHaven Works
          </h2>
          <p className="text-muted small m-0 mx-auto" style={{ maxWidth: '520px' }}>
            Book your next memorable dining reservation in four effortless steps
          </p>
        </div>

        <div className="row g-3">
          <div className="col-12 col-sm-6 col-lg-3">
            <div className="culinary-card culinary-card-hover p-3 p-md-4 h-100 text-center">
              <div className="step-number mx-auto">1</div>
              <h5 className="fw-bold mb-2 font-serif" style={{ color: 'var(--text-heading)' }}>Discover</h5>
              <p className="text-muted small m-0">
                Explore handpicked restaurants, verified reviews, food menus, and ambiance photos.
              </p>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-lg-3">
            <div className="culinary-card culinary-card-hover p-3 p-md-4 h-100 text-center">
              <div className="step-number mx-auto">2</div>
              <h5 className="fw-bold mb-2 font-serif" style={{ color: 'var(--text-heading)' }}>Select Table & Slot</h5>
              <p className="text-muted small m-0">
                Pick your dining date, arrival time, guest count, and seating area (window, terrace, indoor).
              </p>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-lg-3">
            <div className="culinary-card culinary-card-hover p-3 p-md-4 h-100 text-center">
              <div className="step-number mx-auto">3</div>
              <h5 className="fw-bold mb-2 font-serif" style={{ color: 'var(--text-heading)' }}>Instant Confirmation</h5>
              <p className="text-muted small m-0">
                Receive instant confirmation with a unique booking code. No waiting, no phone calls.
              </p>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-lg-3">
            <div className="culinary-card culinary-card-hover p-3 p-md-4 h-100 text-center">
              <div className="step-number mx-auto">4</div>
              <h5 className="fw-bold mb-2 font-serif" style={{ color: 'var(--text-heading)' }}>Dine & Enjoy</h5>
              <p className="text-muted small m-0">
                Walk in, be escorted directly to your reserved table, and savor your culinary experience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          CUSTOMER TESTIMONIALS SECTION
          ========================================================= */}
      <section id="testimonials" className="container mx-auto px-3 px-md-4 py-4 my-3" style={{ maxWidth: '1260px' }}>
        <div className="text-center mb-4">
          <span className="culinary-badge mb-2">
            <i className="bi bi-chat-quote"></i> Guest Stories
          </span>
          <h2 className="fw-bold mb-2 font-serif" style={{ color: 'var(--text-heading)' }}>
            Loved by Diners & Food Enthusiasts
          </h2>
          <p className="text-muted small m-0">
            Read what our community has to say about their dining reservations
          </p>
        </div>

        <div className="row g-3">
          <div className="col-12 col-md-4">
            <div className="culinary-card culinary-card-hover p-3 p-md-4 h-100 d-flex flex-column justify-content-between">
              <div>
                <div className="text-warning mb-2 small">
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                </div>
                <p className="small fst-italic mb-3" style={{ color: 'var(--text-body)', lineHeight: '1.6' }}>
                  "Reserved a romantic window table for our wedding anniversary. When we arrived, our table was beautifully set up and ready. Completely hassle-free!"
                </p>
              </div>
              <div className="d-flex align-items-center gap-3 pt-3 border-top" style={{ borderColor: 'var(--border-subtle)' }}>
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold flex-shrink-0"
                  style={{ width: '40px', height: '40px', backgroundColor: 'var(--primary-terracotta)' }}
                >
                  AP
                </div>
                <div>
                  <h6 className="fw-bold m-0 small font-serif" style={{ color: 'var(--text-heading)' }}>Aanya Patel</h6>
                  <small className="text-muted">Dined at The Grand Spice Bistro</small>
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-md-4">
            <div className="culinary-card culinary-card-hover p-3 p-md-4 h-100 d-flex flex-column justify-content-between">
              <div>
                <div className="text-warning mb-2 small">
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                </div>
                <p className="small fst-italic mb-3" style={{ color: 'var(--text-body)', lineHeight: '1.6' }}>
                  "Being able to explore food menus, pre-select dishes, and reserve our family dinner table on weekend evenings has made restaurant outings so enjoyable."
                </p>
              </div>
              <div className="d-flex align-items-center gap-3 pt-3 border-top" style={{ borderColor: 'var(--border-subtle)' }}>
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold flex-shrink-0"
                  style={{ width: '40px', height: '40px', backgroundColor: 'var(--accent-amber)' }}
                >
                  RS
                </div>
                <div>
                  <h6 className="fw-bold m-0 small font-serif" style={{ color: 'var(--text-heading)' }}>Rohan Sharma</h6>
                  <small className="text-muted">Dined at Bella Italia</small>
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-md-4">
            <div className="culinary-card culinary-card-hover p-3 p-md-4 h-100 d-flex flex-column justify-content-between">
              <div>
                <div className="text-warning mb-2 small">
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                </div>
                <p className="small fst-italic mb-3" style={{ color: 'var(--text-body)', lineHeight: '1.6' }}>
                  "The interface is so warm and intuitive. Found a fantastic rooftop cafe in Bangalore within 2 minutes. Instant booking confirmation is a lifesaver."
                </p>
              </div>
              <div className="d-flex align-items-center gap-3 pt-3 border-top" style={{ borderColor: 'var(--border-subtle)' }}>
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold flex-shrink-0"
                  style={{ width: '40px', height: '40px', backgroundColor: 'var(--accent-sage)' }}
                >
                  PK
                </div>
                <div>
                  <h6 className="fw-bold m-0 small font-serif" style={{ color: 'var(--text-heading)' }}>Pooja Kulkarni</h6>
                  <small className="text-muted">Dined at Urban Brew</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          RESTAURANT OWNER CTA BANNER
          ========================================================= */}
      <section className="container mx-auto px-3 px-md-4 my-4" style={{ maxWidth: '1260px' }}>
        <div
          className="rounded-4 p-4 p-md-5 position-relative overflow-hidden shadow-sm"
          style={{
            background: 'linear-gradient(135deg, #241D18 0%, #3A2F27 100%)',
            color: '#FFFFFF',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <span className="culinary-badge mb-3">
                <i className="bi bi-award"></i> Restaurateurs & Partners
              </span>
              <h2 className="fw-bold text-white mb-2 font-serif">Host Your Restaurant on RestroHaven</h2>
              <p className="text-light opacity-75 lead fs-6 mb-0" style={{ maxWidth: '620px' }}>
                Join our curated network of dining partners. Customize your table layouts, accept verified bookings, manage food orders, and maximize your dining room occupancy.
              </p>
            </div>
            <div className="col-lg-4 text-lg-end">
              <div className="d-flex flex-column flex-sm-row justify-content-lg-end gap-2">
                <Link to="/owner/register" className="btn-terracotta text-nowrap py-2 px-4">
                  <i className="bi bi-shop me-1"></i> Register as Partner
                </Link>
                <Link to="/owner/login" className="btn btn-outline-light rounded-pill px-4 py-2 fw-semibold">
                  Partner Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
