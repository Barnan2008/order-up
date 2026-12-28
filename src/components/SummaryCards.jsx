import {
  CheckCircle2,
  ClipboardList,
  Clock3,
  Flame,
} from 'lucide-react';
import { getGreeting } from '../utils/dateUtils';

export default function SummaryCards({ stats, kitchenStatus, onCardClick }) {
  const greeting = getGreeting();

  const cards = [
    {
      id: 'all',
      label: 'Total Orders',
      value: stats.total,
      trend: `${stats.overdue} overdue`,
      progress: stats.total > 0 ? 100 : 0,
      icon: ClipboardList,
      accent: '#FF7A30',
      accentSoft: 'rgba(255, 122, 48, 0.14)',
    },
    {
      id: 'todo',
      label: 'Pending Orders',
      value: stats.todo,
      trend:
        stats.total > 0
          ? `${Math.round((stats.todo / stats.total) * 100)}% waiting`
          : '0% waiting',
      progress: stats.total > 0 ? (stats.todo / stats.total) * 100 : 0,
      icon: Clock3,
      accent: '#FFC857',
      accentSoft: 'rgba(255, 200, 87, 0.14)',
    },
    {
      id: 'in-progress',
      label: 'In Progress',
      value: stats.inProgress,
      trend: 'On the burner',
      progress: stats.total > 0 ? (stats.inProgress / stats.total) * 100 : 0,
      icon: Flame,
      accent: '#FB923C',
      accentSoft: 'rgba(251, 146, 60, 0.14)',
    },
    {
      id: 'served',
      label: 'Served Orders',
      value: stats.served,
      trend: `${stats.completionRate}% served`,
      progress: stats.completionRate,
      icon: CheckCircle2,
      accent: '#34D399',
      accentSoft: 'rgba(52, 211, 153, 0.14)',
    },
  ];

  return (
    <section aria-label="Kitchen overview">
      <div className="hero-header" style={{ marginBottom: 20 }}>
        <div>
          <h1 className="hero-greeting">
            {greeting}, <span className="hero-greeting-accent">Chef!</span>
          </h1>
          <p className="hero-subtitle">
            Let&apos;s get{' '}
            <span className="hero-subtitle-highlight">
              today&apos;s orders served.
            </span>
          </p>
        </div>

        <div className="hero-status-group">
          <div className={`kitchen-status-pill ${kitchenStatus.tone}`}>
            <span className="status-dot pulse" aria-hidden="true" />
            <span>{kitchenStatus.label}</span>
          </div>
          <span className="phase-badge">Saved Locally</span>
        </div>
      </div>

      <div className="stats-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              className="stat-card"
              onClick={() => onCardClick(card.id)}
              style={{
                '--card-accent': card.accent,
                '--card-accent-soft': card.accentSoft,
              }}
            >
              <div className="stat-card-top">
                <span className="stat-label">{card.label}</span>
                <span className="stat-icon-wrap" aria-hidden="true">
                  <Icon size={18} strokeWidth={2.1} />
                </span>
              </div>

              <div className="stat-value-row">
                <span className="stat-value tabular-nums">{card.value}</span>
                <span className="stat-trend">{card.trend}</span>
              </div>

              <div className="stat-progress-track" aria-hidden="true">
                <div
                  className="stat-progress-fill"
                  style={{ width: `${Math.max(4, Math.min(100, card.progress))}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
