import React, { useState, useContext, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import API from '../services/api';

const formatBooking = (b) => {
  const status = (b.bookingStatus || b.status || 'PENDING').toUpperCase();
  const dateStr = b.bookingDate
    ? new Date(b.bookingDate).toLocaleDateString()
    : b.date || '—';
  const timeStr = b.bookingTime || b.timeSlot || '';
  return {
    id: b._id,
    code: b.bookingCode || (b._id ? `#${String(b._id).slice(-6).toUpperCase()}` : ''),
    restaurant: b.restaurantId?.name || 'RestroHaven Partner',
    city: b.restaurantId?.city || '',
    date: dateStr,
    time: timeStr,
    guests: b.guests || 2,
    status,
  };
};

const formatOrder = (o) => {
  const status = (o.orderStatus || o.status || 'PENDING').toUpperCase();
  const itemsCount = Array.isArray(o.items)
    ? o.items.reduce((sum, item) => sum + (item.quantity || 1), 0)
    : 0;
  return {
    id: o._id,
    code: o._id ? `#${String(o._id).slice(-6).toUpperCase()}` : '',
    restaurant: o.restaurantId?.name || 'Restaurant Order',
    amount: o.totalAmount ?? o.total ?? 0,
    itemsCount,
    status,
  };
};

const statusColor = (status) => {
  const s = (status || '').toUpperCase();
  if (['CONFIRMED', 'COMPLETED', 'APPROVED', 'READY', 'SEATED'].includes(s)) {
    return '#16A34A';
  }
  if (['PENDING', 'PREPARING', 'WAITING'].includes(s)) {
    return '#D97706';
  }
  if (['CANCELLED', 'REJECTED'].includes(s)) {
    return '#DC2626';
  }
  return '#6B7280';
};

export default function TrackingChatbot() {
  const { user, isAuthenticated, isAdmin, isOwner } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);

  const roleLabel = isAdmin
    ? 'Super Admin'
    : isOwner
    ? 'Partner'
    : isAuthenticated
    ? 'Diner'
    : 'Guest';

  const getWelcomeMessage = () => {
    if (isAdmin) {
      return {
        id: 'welcome',
        sender: 'bot',
        text: `Hi ${user?.fullName || 'Admin'}! I can track platform stats, pending restaurant approvals, all bookings, and all live orders.`,
        links: [{ label: 'Admin Dashboard', to: '/admin' }],
      };
    }
    if (isOwner) {
      return {
        id: 'welcome',
        sender: 'bot',
        text: `Hi ${user?.fullName || 'Partner'}! Ask me to track your restaurant status, incoming table bookings, kitchen orders, or waitlist.`,
        links: [{ label: 'Owner Dashboard', to: '/owner' }],
      };
    }
    if (isAuthenticated) {
      return {
        id: 'welcome',
        sender: 'bot',
        text: `Hi ${user?.fullName || 'there'}! I can track your table bookings, live food orders, waitlist status, or help you find a restaurant.`,
      };
    }
    return {
      id: 'welcome',
      sender: 'bot',
      text: 'Welcome to RestroHaven! I can help you find restaurants by name, cuisine, or city, or guide you to sign in to track your bookings and orders.',
    };
  };

  useEffect(() => {
    setMessages([getWelcomeMessage()]);
  }, [isAuthenticated, isAdmin, isOwner, user?.fullName]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, loading]);

  // Hide on dedicated auth pages to keep sign-in flows clean
  const hiddenPaths = ['/login', '/register', '/owner/login', '/owner/register', '/admin/login'];
  if (hiddenPaths.includes(location.pathname)) {
    return null;
  }

  const quickChips = isAdmin
    ? ['Track Everything', 'Pending Approvals', 'All Bookings', 'All Orders']
    : isOwner
    ? ['Track Everything', 'Pending Bookings', 'Live Orders', 'Waitlist']
    : isAuthenticated
    ? ['Track Everything', 'My Bookings', 'My Orders', 'My Waitlist']
    : ['Explore Restaurants', 'How Booking Works', 'Sign In'];

  const appendBotReply = (payload) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        sender: 'bot',
        ...payload,
      },
    ]);
  };

  const handleTrackEverything = async () => {
    if (!isAuthenticated) {
      const restRes = await API.get('/restaurants').catch(() => null);
      const list = restRes?.data?.data || restRes?.data || [];
      appendBotReply({
        text: `There are currently ${list.length} restaurants open for discovery on RestroHaven. Sign in to track personal bookings, orders, and waitlist updates.`,
        restaurants: list.slice(0, 4),
        links: [
          { label: 'Sign In', to: '/login' },
          { label: 'Browse Menu', to: '/menu' },
        ],
      });
      return;
    }

    if (isAdmin) {
      const [statsRes, pendingRes, bookingsRes, ordersRes] = await Promise.all([
        API.get('/users/stats').catch(() => null),
        API.get('/restaurants/pending').catch(() => null),
        API.get('/bookings').catch(() => null),
        API.get('/orders').catch(() => null),
      ]);
      const stats = statsRes?.data?.data || {};
      const pending = pendingRes?.data?.data || pendingRes?.data || [];
      const bookings = bookingsRes?.data?.data || [];
      const orders = ordersRes?.data?.data || [];

      const activeBookings = bookings.filter(
        (b) => !['CANCELLED', 'COMPLETED'].includes((b.bookingStatus || b.status || '').toUpperCase())
      ).length;
      const activeOrders = orders.filter(
        (o) => !['CANCELLED', 'COMPLETED'].includes((o.orderStatus || o.status || '').toUpperCase())
      ).length;

      appendBotReply({
        text: 'Here is your live platform tracking snapshot:',
        metrics: [
          { label: 'Total Users', value: stats.totalUsers ?? '—' },
          { label: 'Pending Approvals', value: pending.length },
          { label: 'Active Bookings', value: `${activeBookings}/${bookings.length}` },
          { label: 'Active Orders', value: `${activeOrders}/${orders.length}` },
        ],
        links: [{ label: 'Open Admin Panel', to: '/admin' }],
      });
      return;
    }

    if (isOwner) {
      const [restRes, bookingsRes, ordersRes, waitlistRes] = await Promise.all([
        API.get('/restaurants').catch(() => null),
        API.get('/bookings').catch(() => null),
        API.get('/orders').catch(() => null),
        API.get('/waitlist').catch(() => null),
      ]);
      const rests = restRes?.data?.data || restRes?.data || [];
      const bookings = bookingsRes?.data?.data || [];
      const orders = ordersRes?.data?.data || [];
      const waitlist = waitlistRes?.data?.data || [];

      const pendingBookings = bookings.filter(
        (b) => (b.bookingStatus || b.status || '').toUpperCase() === 'PENDING'
      ).length;
      const activeOrders = orders.filter(
        (o) => !['CANCELLED', 'COMPLETED'].includes((o.orderStatus || o.status || '').toUpperCase())
      ).length;
      const myRest = rests[0];

      appendBotReply({
        text: myRest
          ? `Live summary for ${myRest.name} (${myRest.approvalStatus || 'ACTIVE'}):`
          : 'No restaurant is linked yet. Register your restaurant in the Partner Dashboard to start tracking.',
        metrics: [
          { label: 'Total Bookings', value: bookings.length },
          { label: 'Pending Bookings', value: pendingBookings },
          { label: 'Active Orders', value: `${activeOrders}/${orders.length}` },
          { label: 'Waitlist Queue', value: waitlist.length },
        ],
        links: [{ label: 'Open Owner Dashboard', to: '/owner' }],
      });
      return;
    }

    // Customer
    const [bookingsRes, ordersRes, waitlistRes] = await Promise.all([
      API.get('/bookings/my').catch(() => null),
      API.get('/orders/my').catch(() => null),
      API.get('/waitlist/my').catch(() => null),
    ]);
    const bookings = bookingsRes?.data?.data || bookingsRes?.data?.bookings || [];
    const orders = ordersRes?.data?.data || [];
    const waitlist = waitlistRes?.data?.data || [];

    const upcomingBookings = bookings.filter(
      (b) => !['CANCELLED', 'COMPLETED'].includes((b.bookingStatus || b.status || '').toUpperCase())
    );
    const activeOrders = orders.filter(
      (o) => !['CANCELLED', 'COMPLETED'].includes((o.orderStatus || o.status || '').toUpperCase())
    );

    appendBotReply({
      text: 'Here is everything happening on your account right now:',
      metrics: [
        { label: 'Active Bookings', value: `${upcomingBookings.length}/${bookings.length}` },
        { label: 'Active Orders', value: `${activeOrders.length}/${orders.length}` },
        { label: 'Waitlist Entries', value: waitlist.length },
      ],
      items: [
        ...bookings.slice(0, 2).map((b) => ({ type: 'booking', ...formatBooking(b) })),
        ...orders.slice(0, 2).map((o) => ({ type: 'order', ...formatOrder(o) })),
      ],
      links: [
        { label: 'My Bookings', to: '/my-bookings' },
        { label: 'My Orders', to: '/my-orders' },
      ],
    });
  };

  const handleBookingsQuery = async (rawQuery) => {
    if (!isAuthenticated) {
      appendBotReply({
        text: 'Please sign in first to view and track your table reservations.',
        links: [{ label: 'Sign In', to: '/login' }],
      });
      return;
    }

    const endpoint = isAdmin || isOwner ? '/bookings' : '/bookings/my';
    const res = await API.get(endpoint).catch(() => null);
    const rawList = res?.data?.data || res?.data?.bookings || [];
    let list = rawList.map((b) => ({ type: 'booking', ...formatBooking(b) }));

    if (rawQuery.includes('pending')) {
      list = list.filter((b) => b.status === 'PENDING');
    } else if (rawQuery.includes('confirmed')) {
      list = list.filter((b) => b.status === 'CONFIRMED');
    } else if (rawQuery.includes('cancelled')) {
      list = list.filter((b) => b.status === 'CANCELLED');
    }

    if (list.length === 0) {
      appendBotReply({
        text: 'No matching table bookings were found.',
        links: isAdmin
          ? [{ label: 'View All in Admin', to: '/admin' }]
          : isOwner
          ? [{ label: 'Manage in Dashboard', to: '/owner' }]
          : [{ label: 'Book a Table', to: '/book-table' }],
      });
      return;
    }

    appendBotReply({
      text: `Found ${list.length} booking${list.length > 1 ? 's' : ''}${list.length > 4 ? ' (showing latest 4)' : ''}:`,
      items: list.slice(0, 4),
      links: isAdmin
        ? [{ label: 'All Bookings', to: '/admin' }]
        : isOwner
        ? [{ label: 'Owner Bookings', to: '/owner' }]
        : [{ label: 'Open My Bookings', to: '/my-bookings' }],
    });
  };

  const handleOrdersQuery = async (rawQuery) => {
    if (!isAuthenticated) {
      appendBotReply({
        text: 'Please sign in first to track your live food orders.',
        links: [{ label: 'Sign In', to: '/login' }],
      });
      return;
    }

    const endpoint = isAdmin || isOwner ? '/orders' : '/orders/my';
    const res = await API.get(endpoint).catch(() => null);
    const rawList = res?.data?.data || (Array.isArray(res?.data) ? res.data : []);
    let list = rawList.map((o) => ({ type: 'order', ...formatOrder(o) }));

    if (rawQuery.includes('live') || rawQuery.includes('active')) {
      list = list.filter((o) => !['CANCELLED', 'COMPLETED'].includes(o.status));
    } else if (rawQuery.includes('preparing') || rawQuery.includes('cooking')) {
      list = list.filter((o) => o.status === 'PREPARING');
    } else if (rawQuery.includes('ready')) {
      list = list.filter((o) => o.status === 'READY');
    }

    if (list.length === 0) {
      appendBotReply({
        text: 'No matching food orders found right now.',
        links: isAdmin
          ? [{ label: 'Admin Orders', to: '/admin' }]
          : isOwner
          ? [{ label: 'Owner Orders', to: '/owner' }]
          : [{ label: 'Browse Food Menu', to: '/menu' }],
      });
      return;
    }

    appendBotReply({
      text: `Found ${list.length} order${list.length > 1 ? 's' : ''}${list.length > 4 ? ' (showing latest 4)' : ''}:`,
      items: list.slice(0, 4),
      links: isAdmin
        ? [{ label: 'All Orders', to: '/admin' }]
        : isOwner
        ? [{ label: 'Owner Orders', to: '/owner' }]
        : [{ label: 'Open My Orders', to: '/my-orders' }],
    });
  };

  const handleWaitlistQuery = async () => {
    if (!isAuthenticated) {
      appendBotReply({
        text: 'Please sign in to check your waitlist queue status.',
        links: [{ label: 'Sign In', to: '/login' }],
      });
      return;
    }

    const endpoint = isAdmin || isOwner ? '/waitlist' : '/waitlist/my';
    const res = await API.get(endpoint).catch(() => null);
    const list = res?.data?.data || [];

    if (list.length === 0) {
      appendBotReply({
        text: 'There are currently no active waitlist entries.',
        links: isOwner ? [{ label: 'Owner Dashboard', to: '/owner' }] : [{ label: 'Explore Restaurants', to: '/' }],
      });
      return;
    }

    appendBotReply({
      text: `Found ${list.length} waitlist entr${list.length > 1 ? 'ies' : 'y'}:`,
      items: list.slice(0, 4).map((w) => ({
        type: 'waitlist',
        id: w._id,
        restaurant: w.restaurantId?.name || 'Restaurant',
        guests: w.guests || 2,
        status: (w.status || 'WAITING').toUpperCase(),
      })),
    });
  };

  const handlePendingApprovals = async () => {
    if (!isAdmin) {
      appendBotReply({
        text: 'Pending restaurant approvals are restricted to Super Admins.',
      });
      return;
    }
    const res = await API.get('/restaurants/pending').catch(() => null);
    const list = res?.data?.data || res?.data || [];
    if (list.length === 0) {
      appendBotReply({
        text: 'All partner restaurant applications are caught up — 0 pending approvals right now.',
        links: [{ label: 'Open Admin Panel', to: '/admin' }],
      });
      return;
    }
    appendBotReply({
      text: `${list.length} restaurant${list.length > 1 ? 's' : ''} awaiting admin approval:`,
      restaurants: list.slice(0, 4),
      links: [{ label: 'Review in Admin Panel', to: '/admin' }],
    });
  };

  const handleRestaurantLookup = async (rawQuery) => {
    const res = await API.get('/restaurants').catch(() => null);
    const list = res?.data?.data || res?.data || [];
    const cleaned = rawQuery
      .replace(/explore|restaurants?|find|search|show|near|me|in|for/gi, '')
      .trim();

    const matches = cleaned
      ? list.filter(
          (r) =>
            r.name?.toLowerCase().includes(cleaned) ||
            r.cuisine?.toLowerCase().includes(cleaned) ||
            r.city?.toLowerCase().includes(cleaned)
        )
      : list;

    if (matches.length === 0) {
      appendBotReply({
        text: `No restaurants matched "${cleaned}". You can browse all ${list.length} available destinations below.`,
        restaurants: list.slice(0, 3),
        links: [{ label: 'Book a Table', to: '/book-table' }],
      });
      return;
    }

    appendBotReply({
      text: cleaned
        ? `Found ${matches.length} restaurant${matches.length > 1 ? 's' : ''} matching "${cleaned}":`
        : `Here are top restaurants ready for reservation (${list.length} total):`,
      restaurants: matches.slice(0, 4),
      links: [{ label: 'Browse All Menu', to: '/menu' }],
    });
  };

  const processUserQuery = async (queryText) => {
    const q = queryText.trim().toLowerCase();
    if (!q) return;

    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}_u`, sender: 'user', text: queryText.trim() },
    ]);
    setInput('');
    setLoading(true);

    try {
      if (q === 'sign in' || q === 'login') {
        appendBotReply({
          text: 'Choose the portal you want to sign in to:',
          links: [
            { label: 'Customer Login', to: '/login' },
            { label: 'Partner Login', to: '/owner/login' },
          ],
        });
      } else if (q.includes('how booking works') || q.includes('help')) {
        appendBotReply({
          text: '1) Explore restaurants & menus -> 2) Pick date, time & party size -> 3) Confirm for an instant booking code -> 4) Track bookings & live kitchen orders right here anytime!',
          links: [{ label: 'Book a Table', to: '/book-table' }],
        });
      } else if (
        q.includes('everything') ||
        q.includes('overview') ||
        q.includes('summary') ||
        q === 'status' ||
        q === 'track'
      ) {
        await handleTrackEverything();
      } else if (q.includes('approval') || q.includes('pending restaurant')) {
        await handlePendingApprovals();
      } else if (q.includes('waitlist') || q.includes('queue')) {
        await handleWaitlistQuery();
      } else if (q.includes('order') || q.includes('food') || q.includes('kitchen') || q.includes('preparing')) {
        await handleOrdersQuery(q);
      } else if (q.includes('booking') || q.includes('reservation') || q.includes('table')) {
        await handleBookingsQuery(q);
      } else {
        await handleRestaurantLookup(q);
      }
    } catch (err) {
      appendBotReply({
        text: 'Something went wrong while fetching live status. Please try again in a moment.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!loading && input.trim()) {
      processUserQuery(input);
    }
  };

  const handleNavigate = (path) => {
    navigate(path);
    setIsOpen(false);
  };

  return (
    <div className="chatbot-root">
      {isOpen && (
        <div className="chatbot-window shadow-lg">
          {/* Header */}
          <div className="chatbot-header d-flex align-items-center justify-content-between px-3 py-2">
            <div className="d-flex align-items-center gap-2">
              <div className="chatbot-avatar">
                <i className="bi bi-robot"></i>
              </div>
              <div>
                <div className="fw-bold text-white small lh-sm">RestroHaven Tracker</div>
                <div className="text-white-50" style={{ fontSize: '11px' }}>
                  Live {roleLabel} Assistant
                </div>
              </div>
            </div>
            <div className="d-flex align-items-center gap-1">
              <button
                type="button"
                className="btn btn-sm text-white border-0 p-1"
                title="Reset Chat"
                onClick={() => setMessages([getWelcomeMessage()])}
              >
                <i className="bi bi-arrow-clockwise"></i>
              </button>
              <button
                type="button"
                className="btn btn-sm text-white border-0 p-1"
                title="Close Assistant"
                onClick={() => setIsOpen(false)}
              >
                <i className="bi bi-x-lg"></i>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="chatbot-messages p-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`d-flex flex-column mb-3 ${
                  msg.sender === 'user' ? 'align-items-end' : 'align-items-start'
                }`}
              >
                <div
                  className={`chatbot-bubble ${
                    msg.sender === 'user' ? 'chatbot-bubble-user' : 'chatbot-bubble-bot'
                  }`}
                >
                  <div>{msg.text}</div>

                  {/* Summary Metrics Grid */}
                  {msg.metrics && (
                    <div className="row g-2 mt-2">
                      {msg.metrics.map((m) => (
                        <div className="col-6" key={m.label}>
                          <div className="chatbot-mini-card p-2 text-center">
                            <div className="fw-bold" style={{ color: 'var(--primary-terracotta)', fontSize: '0.95rem' }}>
                              {m.value}
                            </div>
                            <div className="text-muted" style={{ fontSize: '10.5px' }}>
                              {m.label}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Booking / Order / Waitlist Items */}
                  {msg.items && msg.items.length > 0 && (
                    <div className="d-flex flex-column gap-2 mt-2">
                      {msg.items.map((item) => (
                        <div className="chatbot-mini-card p-2" key={`${item.type}_${item.id}`}>
                          <div className="d-flex justify-content-between align-items-center gap-2">
                            <span className="fw-bold text-truncate" style={{ fontSize: '12px', color: 'var(--text-heading)' }}>
                              {item.restaurant}
                            </span>
                            <span
                              className="badge rounded-pill"
                              style={{
                                backgroundColor: statusColor(item.status),
                                color: '#fff',
                                fontSize: '10px',
                              }}
                            >
                              {item.status}
                            </span>
                          </div>
                          {item.type === 'booking' && (
                            <div className="text-muted mt-1" style={{ fontSize: '11px' }}>
                              {item.date} {item.time ? `· ${item.time}` : ''} · {item.guests} Guests {item.code ? `· ${item.code}` : ''}
                            </div>
                          )}
                          {item.type === 'order' && (
                            <div className="text-muted mt-1" style={{ fontSize: '11px' }}>
                              {item.itemsCount} item{item.itemsCount !== 1 ? 's' : ''} · ₹{item.amount} {item.code ? `· ${item.code}` : ''}
                            </div>
                          )}
                          {item.type === 'waitlist' && (
                            <div className="text-muted mt-1" style={{ fontSize: '11px' }}>
                              Party of {item.guests}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Restaurant Search Results */}
                  {msg.restaurants && msg.restaurants.length > 0 && (
                    <div className="d-flex flex-column gap-2 mt-2">
                      {msg.restaurants.map((r) => (
                        <button
                          key={r._id}
                          type="button"
                          onClick={() => handleNavigate(`/restaurant/${r._id}`)}
                          className="chatbot-mini-card p-2 text-start border-0 w-100"
                          style={{ cursor: 'pointer' }}
                        >
                          <div className="d-flex justify-content-between align-items-center">
                            <span className="fw-bold" style={{ fontSize: '12px', color: 'var(--text-heading)' }}>
                              {r.name}
                            </span>
                            <span className="small text-warning fw-bold" style={{ fontSize: '11px' }}>
                              <i className="bi bi-star-fill me-1"></i>{r.rating || '4.8'}
                            </span>
                          </div>
                          <div className="text-muted" style={{ fontSize: '11px' }}>
                            {r.cuisine} · {r.city}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Quick Navigation Links */}
                  {msg.links && msg.links.length > 0 && (
                    <div className="d-flex flex-wrap gap-1 mt-2 pt-2 border-top" style={{ borderColor: 'var(--border-subtle)' }}>
                      {msg.links.map((l) => (
                        <button
                          key={l.to + l.label}
                          type="button"
                          onClick={() => handleNavigate(l.to)}
                          className="btn btn-sm rounded-pill fw-semibold"
                          style={{
                            fontSize: '11px',
                            padding: '0.22rem 0.65rem',
                            backgroundColor: 'var(--bg-terracotta-light)',
                            color: 'var(--primary-terracotta)',
                            border: 'none',
                          }}
                        >
                          {l.label} <i className="bi bi-arrow-right-short"></i>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="chatbot-bubble chatbot-bubble-bot small text-muted">
                <span className="spinner-border spinner-border-sm me-2"></span>
                Checking live status...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Action Chips */}
          <div className="chatbot-chips px-3 py-2 d-flex gap-1 overflow-auto">
            {quickChips.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={loading}
                onClick={() => processUserQuery(chip)}
                className="chatbot-chip text-nowrap"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form onSubmit={handleSubmit} className="chatbot-input-bar p-2 d-flex align-items-center gap-2">
            <input
              type="text"
              className="form-control border-0 shadow-none"
              style={{ fontSize: '0.85rem', padding: '0.45rem 0.65rem' }}
              placeholder="Track bookings, orders, or search..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="btn-terracotta"
              style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem' }}
              aria-label="Send message"
            >
              <i className="bi bi-send-fill"></i>
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="chatbot-launcher"
        aria-label={isOpen ? 'Close RestroHaven Assistant' : 'Open RestroHaven Assistant'}
        title="Track bookings, orders & restaurants"
      >
        <i className={`bi ${isOpen ? 'bi-x-lg' : 'bi-chat-dots-fill'} fs-5`}></i>
        {!isOpen && <span className="d-none d-sm-inline ms-2 fw-semibold small">Track & Help</span>}
      </button>
    </div>
  );
}
