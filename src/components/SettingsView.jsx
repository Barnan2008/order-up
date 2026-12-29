import { useMemo } from 'react';
import {
  CheckCircle2,
  Database,
  MapPin,
  Plus,
  RotateCcw,
  Settings2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import CustomSelect from './CustomSelect';

const FEATURES = [
  'Order CRUD & Validation',
  'Drag & Drop (dnd-kit)',
  'LocalStorage & Tab Sync',
  'Outdoor Rain Warnings',
  'Turn Chat Into Orders',
];

export default function SettingsView({
  chefs,
  currentChefId,
  onChangeChef,
  onAddChef,
  orderCount,
  onLoadSampleData,
  onClearAllData,
  onViewWelcome,
}) {
  const chefOptions = useMemo(
    () => chefs.map((chef) => ({ value: chef.id, label: chef.name })),
    [chefs]
  );

  const isEmpty = orderCount === 0 && chefs.length === 0;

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
        <div className="panel-card settings-card accent-orange">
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

          <div className="settings-rows">
            <div className="setting-row">
              <div>
                <div className="setting-row-title">Active Chef</div>
                <div className="setting-row-desc">
                  Used for &ldquo;My Orders&rdquo; and header greeting
                </div>
              </div>
              {chefs.length > 0 ? (
                <CustomSelect
                  value={currentChefId || ''}
                  options={chefOptions}
                  onChange={onChangeChef}
                  ariaLabel="Select active chef"
                  align="right"
                />
              ) : (
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ height: 34, padding: '0 12px', fontSize: 12 }}
                  onClick={onAddChef}
                >
                  <Plus size={13} aria-hidden="true" />
                  <span>Add Chef</span>
                </button>
              )}
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-row-title">Team Roster</div>
                <div className="setting-row-desc">
                  Available chefs for order assignment
                </div>
              </div>
              <span className="phase-badge tabular-nums">
                <Users size={11} aria-hidden="true" />
                {chefs.length} {chefs.length === 1 ? 'chef' : 'chefs'}
              </span>
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-row-title">Weather Location</div>
                <div className="setting-row-desc">
                  Open-Meteo outdoor event checks
                </div>
              </div>
              <span className="phase-badge">
                <MapPin size={11} aria-hidden="true" />
                VIT Vellore
              </span>
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-row-title">Onboarding Guide</div>
                <div className="setting-row-desc">
                  Re-open the intro overview anytime
                </div>
              </div>
              <button
                type="button"
                className="btn-secondary"
                style={{ height: 34, padding: '0 12px', fontSize: 12 }}
                onClick={onViewWelcome}
              >
                <Sparkles size={13} aria-hidden="true" />
                <span>View welcome screen</span>
              </button>
            </div>
          </div>
        </div>

        <div className="panel-card settings-card accent-info">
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
            <span className="phase-badge tabular-nums">
              {orderCount} {orderCount === 1 ? 'order' : 'orders'}
            </span>
          </div>

          <div className="settings-storage-box">
            <p className="settings-storage-text">
              Orders, chef profiles, and preferences are saved locally using{' '}
              <code className="settings-code">LocalStorage</code>. Data persists
              across refreshes and syncs across tabs in this browser, and does not
              sync across separate devices or users.
            </p>
          </div>

          <div className="settings-action-row">
            <button
              type="button"
              className="btn-secondary settings-action-btn"
              onClick={onLoadSampleData}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Load Sample Data</span>
            </button>
            <button
              type="button"
              className="btn-danger settings-action-btn"
              onClick={onClearAllData}
              disabled={isEmpty}
              style={{
                opacity: isEmpty ? 0.45 : 1,
                cursor: isEmpty ? 'not-allowed' : 'pointer',
              }}
            >
              <Trash2 size={14} aria-hidden="true" />
              <span>Clear All Data</span>
            </button>
          </div>
        </div>

        <div className="panel-card settings-card accent-gold">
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
            <span className="phase-badge tabular-nums">{FEATURES.length} active</span>
          </div>

          <div className="settings-rows">
            {FEATURES.map((label) => (
              <div key={label} className="setting-row">
                <span className="setting-feature-name">{label}</span>
                <span className="done-pill">
                  <CheckCircle2 size={11} aria-hidden="true" />
                  <span>Done</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
