import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { ORDER_COLUMNS } from '../data/initialData';

export default function FilterBar({
  filters,
  chefs,
  searchQuery,
  totalCount,
  filteredCount,
  onChangeFilter,
  onClearAll,
  hideChefFilter = false,
}) {
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    filters.priority !== 'all' ||
    (!hideChefFilter && filters.chefId !== 'all') ||
    filters.deadline !== 'all' ||
    filters.status !== 'all';

  return (
    <div className="filter-bar" role="region" aria-label="Filter orders">
      <div className="filter-bar-left">
        <span className="filter-bar-label">
          <SlidersHorizontal size={14} aria-hidden="true" />
          <span>Filters</span>
        </span>

        <select
          className={`filter-select ${filters.priority !== 'all' ? 'is-active' : ''}`}
          value={filters.priority}
          onChange={(e) => onChangeFilter('priority', e.target.value)}
          aria-label="Filter by priority"
        >
          <option value="all">All Priorities</option>
          <option value="HIGH">High Priority</option>
          <option value="MEDIUM">Medium Priority</option>
          <option value="LOW">Low Priority</option>
        </select>

        {!hideChefFilter && (
          <select
            className={`filter-select ${filters.chefId !== 'all' ? 'is-active' : ''}`}
            value={filters.chefId}
            onChange={(e) => onChangeFilter('chefId', e.target.value)}
            aria-label="Filter by chef"
          >
            <option value="all">All Chefs</option>
            {chefs.map((chef) => (
              <option key={chef.id} value={chef.id}>
                Chef {chef.name}
              </option>
            ))}
          </select>
        )}

        <select
          className={`filter-select ${filters.deadline !== 'all' ? 'is-active' : ''}`}
          value={filters.deadline}
          onChange={(e) => onChangeFilter('deadline', e.target.value)}
          aria-label="Filter by deadline"
        >
          <option value="all">Any Deadline</option>
          <option value="overdue">Overdue Only</option>
          <option value="today">Due Today</option>
          <option value="soon">Due in 48 Hours</option>
          <option value="upcoming">Upcoming</option>
        </select>

        <select
          className={`filter-select ${filters.status !== 'all' ? 'is-active' : ''}`}
          value={filters.status}
          onChange={(e) => onChangeFilter('status', e.target.value)}
          aria-label="Filter by status"
        >
          <option value="all">All Statuses</option>
          {ORDER_COLUMNS.map((col) => (
            <option key={col.id} value={col.id}>
              {col.title}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-bar-right">
        <span className="filter-result-count tabular-nums">
          Showing <strong>{filteredCount}</strong> of {totalCount}
        </span>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn-secondary"
            style={{ height: 32, padding: '0 10px', fontSize: 12 }}
            onClick={onClearAll}
          >
            <RotateCcw size={12} aria-hidden="true" />
            <span>Clear Filters</span>
          </button>
        )}
      </div>
    </div>
  );
}
