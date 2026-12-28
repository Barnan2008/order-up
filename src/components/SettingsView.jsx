import { useMemo } from 'react';
import { Database, RotateCcw, Settings2, ShieldCheck } from 'lucide-react';
import CustomSelect from './CustomSelect';

export default function SettingsView({
  chefs,
  currentChefId,
  onChangeChef,
  orderCount,
  onResetDemoData,
}) {
  const chefOptions = useMemo(
    () => chefs.map((chef) => ({ value: chef.id, label: chef.name })),
    [chefs]
  );

  return (
    <section aria-label="Application settings">
      <div className="section-header">
        <div className="section-title-group">
          <h2 className="section-title">Kitchen Settings</h2>
          <span className="section-subtitle">
            Manage your active chef profile, local storage, and workspace preferences
          </span>
        </div>
      </div>

      <div className="settings-grid">
        <div className="panel-card">
          <div className="panel-header">
            <div className="panel-title-wrap">
              <div className="panel-icon" aria-hidden="true">
                <Settings2 size={17} />
              </div>
              <div>
                <h3 className="panel-title">Profile &amp; Workspace</h3>
                <p className="panel-subtitle">Choose who is running the pass</p>
              </div>
            </div>
          </div>

          <div>
            <div className="setting-row">
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>Active Chef</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Used for &ldquo;My Orders&rdquo; and header greeting
                </div>
              </div>
              <CustomSelect
                value={currentChefId}
                options={chefOptions}
                onChange={onChangeChef}
                ariaLabel="Select active chef"
                align="right"
              />
            </div>
          </div>
        </div>

        <div className="panel-card">
          <div className="panel-header">
            <div className="panel-title-wrap">
              <div className="panel-icon info" aria-hidden="true">
                <Database size={17} />
              </div>
              <div>
                <h3 className="panel-title">Local Data Storage</h3>
                <p className="panel-subtitle">
                  Persisted automatically in this browser
                </p>
              </div>
            </div>
            <span className="phase-badge tabular-nums">{orderCount} orders</span>
          </div>

          <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
            Orders, chef profiles, and preferences are saved locally using{' '}
            <code style={{ color: 'var(--accent-gold)' }}>LocalStorage</code>. Data
            persists across page refreshes on this browser, and does not sync across
            separate devices or users.
          </p>

          <div style={{ marginTop: 'auto', paddingTop: 6 }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={onResetDemoData}
            >
              <RotateCcw size={14} />
              <span>Reset to Sample Data</span>
            </button>
          </div>
        </div>

        <div className="panel-card">
          <div className="panel-header">
            <div className="panel-title-wrap">
              <div className="panel-icon gold" aria-hidden="true">
                <ShieldCheck size={17} />
              </div>
              <div>
                <h3 className="panel-title">Build Status</h3>
                <p className="panel-subtitle">Enabled workspace features</p>
              </div>
            </div>
          </div>

          <div>
            <div className="setting-row">
              <span style={{ fontSize: 13 }}>Order CRUD &amp; Validation</span>
              <span className="phase-badge" style={{ color: 'var(--status-success)' }}>
                Done
              </span>
            </div>
            <div className="setting-row">
              <span style={{ fontSize: 13 }}>Drag &amp; Drop (dnd-kit)</span>
              <span className="phase-badge" style={{ color: 'var(--status-success)' }}>
                Done
              </span>
            </div>
            <div className="setting-row">
              <span style={{ fontSize: 13 }}>LocalStorage Persistence</span>
              <span className="phase-badge" style={{ color: 'var(--status-success)' }}>
                Done
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
