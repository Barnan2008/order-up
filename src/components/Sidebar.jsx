import { useEffect } from 'react';
import {
  ChefHat,
  ClipboardList,
  Flame,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  UserCheck,
  Users,
  X,
} from 'lucide-react';

const PRIMARY_NAV = [
  { id: 'dashboard', label: 'Kitchen Dashboard', icon: LayoutDashboard },
  { id: 'all-orders', label: 'All Orders', icon: ClipboardList, showCount: 'all' },
  { id: 'my-orders', label: 'My Orders', icon: UserCheck, showCount: 'mine' },
  { id: 'chefs', label: 'Chefs', icon: Users, showCount: 'chefs' },
];

const SYSTEM_NAV = [{ id: 'settings', label: 'Settings', icon: Settings }];

export default function Sidebar({
  activeView,
  onSelectView,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  counts,
  overdueCount,
}) {
  const handleNavClick = (viewId) => {
    onSelectView(viewId);
    onCloseMobile();
  };

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const showLabels = !collapsed || mobileOpen;

  const renderNavButton = ({ id, label, icon: Icon, showCount }) => {
    const isActive = activeView === id;
    const badgeCount = showCount ? counts[showCount] : null;

    return (
      <button
        key={id}
        type="button"
        className={`nav-item ${isActive ? 'active' : ''}`}
        onClick={() => handleNavClick(id)}
        title={!showLabels ? label : undefined}
        aria-current={isActive ? 'page' : undefined}
      >
        <Icon size={17} strokeWidth={isActive ? 2.3 : 1.9} />
        {showLabels && (
          <>
            <span className="nav-item-label">{label}</span>
            {badgeCount !== null && (
              <span
                className={`nav-item-badge tabular-nums ${
                  badgeCount === 0 ? 'is-zero' : ''
                }`}
              >
                {badgeCount}
              </span>
            )}
          </>
        )}
      </button>
    );
  };

  const shiftMeta =
    counts.all === 0
      ? 'Ready to take orders'
      : overdueCount > 0
      ? `${overdueCount} overdue ${overdueCount === 1 ? 'ticket' : 'tickets'} on pass`
      : 'All tickets within service SLA';

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar ${collapsed ? 'collapsed' : ''} ${
          mobileOpen ? 'mobile-open' : ''
        }`}
        aria-label="Primary navigation"
      >
        <div className="sidebar-brand">
          <div className="brand-mark-wrap">
            <div className="brand-logo" aria-hidden="true">
              <ChefHat size={22} strokeWidth={2.2} />
            </div>
            {showLabels && (
              <div className="brand-text">
                <span className="brand-name">
                  ORDER <span className="brand-name-accent">UP</span>
                </span>
                <span className="brand-tagline">Your team. Your kitchen.</span>
              </div>
            )}
          </div>

          {mobileOpen ? (
            <button
              type="button"
              className="icon-btn"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              style={{ width: 32, height: 32 }}
            >
              <X size={16} />
            </button>
          ) : (
            <button
              type="button"
              className="sidebar-collapse-btn"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? (
                <PanelLeftOpen size={15} />
              ) : (
                <PanelLeftClose size={15} />
              )}
            </button>
          )}
        </div>

        <nav className="sidebar-nav">
          {showLabels && (
            <span className="sidebar-section-label">Kitchen Pass</span>
          )}
          <div className="sidebar-nav-group">
            {PRIMARY_NAV.map(renderNavButton)}
          </div>

          <div className="sidebar-group-divider" aria-hidden="true" />

          {showLabels && <span className="sidebar-section-label">System</span>}
          <div className="sidebar-nav-group">
            {SYSTEM_NAV.map(renderNavButton)}
          </div>
        </nav>

        {showLabels && (
          <div className="sidebar-footer">
            <div
              className={`kitchen-shift-card ${
                overdueCount > 0 ? 'has-overdue' : ''
              }`}
            >
              <div className="kitchen-shift-header">
                <span className="kitchen-shift-title">
                  <Flame size={14} color="#FF7A30" aria-hidden="true" />
                  <span>Kitchen Shift</span>
                </span>
                <span
                  className={`shift-live-pill ${
                    overdueCount > 0 ? 'critical' : 'live'
                  }`}
                >
                  <span className="shift-live-dot" aria-hidden="true" />
                  {overdueCount > 0 ? 'Alert' : 'Live'}
                </span>
              </div>
              <p className="kitchen-shift-meta">{shiftMeta}</p>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
