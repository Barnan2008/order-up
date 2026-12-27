import { Filter } from 'lucide-react';

export default function ChefSummary({
  chefStats,
  selectedChefId,
  onFilterByChef,
}) {
  return (
    <section aria-label="Chef workload and performance">
      <div className="section-header">
        <div className="section-title-group">
          <h2 className="section-title">Chef Performance</h2>
          <span className="section-subtitle">
            Dynamic workload breakdown across {chefStats.length} chefs
          </span>
        </div>

        {selectedChefId && (
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onFilterByChef(null)}
          >
            Show All Chefs
          </button>
        )}
      </div>

      <div className="chef-grid">
        {chefStats.map((chef) => {
          const isSelected = selectedChefId === chef.id;
          return (
            <article
              key={chef.id}
              className={`chef-card ${isSelected ? 'active-filter' : ''}`}
            >
              <div className="chef-card-header">
                <div className="chef-identity">
                  <span
                    className="chef-avatar lg"
                    style={{ backgroundColor: chef.color }}
                    aria-hidden="true"
                  >
                    {chef.initials}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <h3 className="chef-card-name">{chef.name}</h3>
                    <p className="chef-card-role">{chef.role}</p>
                  </div>
                </div>

                <span className={`workload-badge ${chef.workload}`}>
                  {chef.workload}
                </span>
              </div>

              <div className="chef-stats-row">
                <div>
                  <div className="chef-stat-num tabular-nums">{chef.total}</div>
                  <div className="chef-stat-label">Total</div>
                </div>
                <div>
                  <div className="chef-stat-num tabular-nums">{chef.todo}</div>
                  <div className="chef-stat-label">To Do</div>
                </div>
                <div>
                  <div className="chef-stat-num tabular-nums">
                    {chef.inProgress}
                  </div>
                  <div className="chef-stat-label">Active</div>
                </div>
                <div>
                  <div className="chef-stat-num tabular-nums">{chef.served}</div>
                  <div className="chef-stat-label">Served</div>
                </div>
              </div>

              <div className="chef-progress-group">
                <div className="chef-progress-label">
                  <span>
                    Active load ({chef.active}{' '}
                    {chef.active === 1 ? 'ticket' : 'tickets'})
                  </span>
                  <span className="tabular-nums">{chef.loadPct}%</span>
                </div>
                <div className="chef-progress-track">
                  <div
                    className={`chef-progress-fill ${chef.workload}`}
                    style={{ width: `${Math.max(6, chef.loadPct)}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                className="btn-secondary"
                style={{ width: '100%' }}
                onClick={() => onFilterByChef(isSelected ? null : chef.id)}
              >
                <Filter size={13} />
                <span>
                  {isSelected ? 'Clear Chef Filter' : `View ${chef.name}'s Orders`}
                </span>
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
