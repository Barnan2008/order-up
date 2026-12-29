import {
  AlertTriangle,
  CheckCircle2,
  Flame,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

const TONE_ICONS = {
  danger: AlertTriangle,
  warning: Flame,
  success: CheckCircle2,
  orange: TrendingUp,
};

export default function KitchenInsights({ insights }) {
  return (
    <section
      className="panel-card insights-panel"
      aria-label="Kitchen intelligence insights"
    >
      <div className="panel-header">
        <div className="panel-title-wrap">
          <div className="panel-icon gold" aria-hidden="true">
            <Sparkles size={17} />
          </div>
          <div>
            <h2 className="panel-title">Kitchen Intelligence</h2>
            <p className="panel-subtitle">
              Live rule-based insights from current tickets
            </p>
          </div>
        </div>
        <span className="insights-live-badge">
          <span className="insights-live-dot" aria-hidden="true" />
          Dynamic
        </span>
      </div>

      <div className="insights-list">
        {insights.map((insight) => {
          const Icon = TONE_ICONS[insight.tone] || Sparkles;
          const toneClass = insight.tone || 'orange';
          return (
            <div key={insight.id} className={`insight-item ${toneClass}`}>
              <span
                className={`insight-item-icon ${toneClass}`}
                aria-hidden="true"
              >
                <Icon size={15} strokeWidth={2.2} />
              </span>
              <p className="insight-text">
                {insight.text}
                {insight.subtext && (
                  <span className="insight-subtext">{insight.subtext}</span>
                )}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
