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

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Kitchen Dashboard', icon: LayoutDashboard },
  { id: 'all-orders', label: 'All Orders', icon: ClipboardList, showCount: 'all' },
  { id: 'my-orders', label: 'My Orders', icon: UserCheck, showCount: 'mine' },
  { id: 'chefs', label: 'Chefs', icon: Users, showCount: 'chefs' },
  { id: 'settings', label: 'Settings', icon: Settings },
];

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
            {(!collapsed || mobileOpen) && (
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
          {(!collapsed || mobileOpen) && (
            <span className="sidebar-section-label">Kitchen Pass</span>
          )}

          {NAV_ITEMS.map(({ id, label, icon: Icon, showCount }) => {
            const isActive = activeView === id;
            const badgeCount = showCount ? counts[showCount] : null;

            return (
              <button
                key={id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleNavClick(id)}
                title={collapsed && !mobileOpen ? label : undefined}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={18} strokeWidth={isActive ? 2.3 : 1.9} />
                {(!collapsed || mobileOpen) && (
                  <>
                    <span className="nav-item-label">{label}</span>
                    {badgeCount !== null && (
                      <span className="nav-item-badge tabular-nums">
                        {badgeCount}
                      </span>
                    )}
                  </>
                )}
              </button>
            );
          })}
        </nav>

        {(!collapsed || mobileOpen) && (
          <div className="sidebar-footer">
            <div className="kitchen-shift-card">
              <div className="kitchen-shift-title">
                <Flame size={15} color="#FF7A30" />
                <span>Evening Prep Shift</span>
              </div>
              <p className="kitchen-shift-meta">
                {overdueCount > 0
                  ? `${overdueCount} overdue ${
                      overdueCount === 1 ? 'ticket' : 'tickets'
                    } on the pass`
                  : 'All tickets within service SLA'}
              </p>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
