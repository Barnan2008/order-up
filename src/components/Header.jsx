import { useEffect, useRef, useState } from 'react';
import { Bell, Menu, Plus, Search, X } from 'lucide-react';
import { formatDeadline, formatHeaderDate, getGreeting } from '../utils/dateUtils';

const VIEW_LABELS = {
  dashboard: 'Kitchen Dashboard',
  'all-orders': 'All Orders',
  'my-orders': 'My Orders',
  chefs: 'Chefs & Workload',
  settings: 'Settings',
};

export default function Header({
  activeView,
  currentChef,
  now,
  searchQuery,
  onSearchChange,
  onOpenMobileMenu,
  onNewOrder,
  alerts,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    if (!notifOpen) return undefined;

    const handleOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [notifOpen]);

  const nowDate = new Date(now);
  const greeting = getGreeting(nowDate);
  const formattedDate = formatHeaderDate(nowDate);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={19} />
        </button>

        <div className="topbar-context">
          <span className="topbar-title">
            {VIEW_LABELS[activeView] || 'Kitchen Dashboard'}
          </span>
          <span className="topbar-date">
            {greeting}
            {currentChef ? (
              <>
                , <span className="topbar-chef-name">Chef {currentChef.name}</span>
              </>
            ) : (
              <span className="topbar-chef-name">Chef</span>
            )}
            <span className="topbar-sep" aria-hidden="true">
              &bull;
            </span>
            <span className="tabular-nums">{formattedDate}</span>
          </span>
        </div>
      </div>

      <div className="topbar-right">
        <div className="search-box" role="search">
          <Search size={15} className="search-icon" aria-hidden="true" />
          <input
            type="search"
            className="search-input"
            placeholder="Search orders, chefs..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search orders by title, description, or chef"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <div className="notification-wrap" ref={notifRef}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label={`Notifications (${alerts.length} alerts)`}
            aria-expanded={notifOpen}
          >
            <Bell size={17} />
            {alerts.length > 0 && (
              <span className="notification-dot tabular-nums">
                {alerts.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="notification-popover" role="region" aria-label="Order alerts">
              <div className="notification-popover-title">
                <span>Kitchen Alerts</span>
                <span className="phase-badge tabular-nums">
                  {alerts.length} active
                </span>
              </div>

              {alerts.length === 0 ? (
                <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  No urgent tickets right now. Kitchen is calm.
                </p>
              ) : (
                <div className="notification-list">
                  {alerts.map((alert) => (
                    <div
                      key={alert.id}
                      className={`notification-item ${alert.type}`}
                    >
                      <span className="notification-item-title">
                        {alert.title}
                      </span>
                      <span className="notification-item-meta">
                        {alert.label} &middot; {formatDeadline(alert.deadline, now)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={onNewOrder}
          aria-label="Add New Order"
        >
          <Plus size={16} strokeWidth={2.5} />
          <span className="btn-label">Add Order</span>
        </button>

        {currentChef && (
          <div
            className="profile-chip"
            title={`${currentChef.name} — ${currentChef.role}`}
          >
            <span
              className="chef-avatar"
              style={{ backgroundColor: currentChef.color }}
              aria-hidden="true"
            >
              {currentChef.initials}
            </span>
            <div className="profile-text">
              <div className="profile-name">{currentChef.name}</div>
              <div className="profile-role">{currentChef.role}</div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
