import { useMemo } from 'react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { ORDER_COLUMNS } from '../data/initialData';
import CustomSelect from './CustomSelect';

const PRIORITY_OPTIONS = [
  { value: 'all', label: 'All Priorities' },
  { value: 'HIGH', label: 'High Priority' },
  { value: 'MEDIUM', label: 'Medium Priority' },
  { value: 'LOW', label: 'Low Priority' },
];

const DEADLINE_OPTIONS = [
  { value: 'all', label: 'Any Deadline' },
  { value: 'overdue', label: 'Overdue Only' },
  { value: 'today', label: 'Due Today' },
  { value: 'soon', label: 'Due in 48 Hours' },
  { value: 'upcoming', label: 'Upcoming' },
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  ...ORDER_COLUMNS.map((col) => ({ value: col.id, label: col.title })),
];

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
  const chefOptions = useMemo(
    () => [
      { value: 'all', label: 'All Chefs' },
      ...chefs.map((chef) => ({ value: chef.id, label: `Chef ${chef.name}` })),
    ],
    [chefs]
  );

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

        <CustomSelect
          value={filters.priority}
          options={PRIORITY_OPTIONS}
          onChange={(val) => onChangeFilter('priority', val)}
          ariaLabel="Filter by priority"
          isActive={filters.priority !== 'all'}
        />

        {!hideChefFilter && (
          <CustomSelect
            value={filters.chefId}
            options={chefOptions}
            onChange={(val) => onChangeFilter('chefId', val)}
            ariaLabel="Filter by chef"
            isActive={filters.chefId !== 'all'}
          />
        )}

        <CustomSelect
          value={filters.deadline}
          options={DEADLINE_OPTIONS}
          onChange={(val) => onChangeFilter('deadline', val)}
          ariaLabel="Filter by deadline"
          isActive={filters.deadline !== 'all'}
        />

        <CustomSelect
          value={filters.status}
          options={STATUS_OPTIONS}
          onChange={(val) => onChangeFilter('status', val)}
          ariaLabel="Filter by status"
          isActive={filters.status !== 'all'}
        />
      </div>

      <div className="filter-bar-right">
        <span className="filter-result-count tabular-nums">
          Showing <strong>{filteredCount}</strong> of {totalCount}
        </span>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn-secondary"
            style={{ height: 34, padding: '0 11px', fontSize: 12 }}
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
