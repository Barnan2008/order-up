import { memo } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  CloudOff,
  CloudRain,
  GripVertical,
  Loader2,
  Pencil,
  RefreshCw,
  Sun,
  Trash2,
} from 'lucide-react';
import {
  formatEventDateShort,
  RAIN_WARNING_THRESHOLD,
} from '../services/weatherService';
import {
  formatDeadline,
  isDeadlineSoon,
  isOrderOverdue,
} from '../utils/dateUtils';

const STATUS_META = {
  todo: { label: 'To Do', prev: null, next: 'in-progress', nextLabel: 'Start' },
  'in-progress': {
    label: 'In Progress',
    prev: 'todo',
    next: 'served',
    nextLabel: 'Serve',
  },
  served: { label: 'Served', prev: 'in-progress', next: null, nextLabel: null },
};

function OrderCard({
  order,
  chef,
  now,
  weather = null,
  onEdit,
  onDelete,
  onMoveStatus,
  dragHandleProps = null,
  isDragging = false,
  isOverlay = false,
}) {
  const overdue = isOrderOverdue(order, now);
  const dueSoon = !overdue && isDeadlineSoon(order, 24, now);
  const isServed = order.status === 'served';
  const statusMeta = STATUS_META[order.status] || STATUS_META.todo;
  const showWeather = Boolean(order.isOutdoorEvent && order.eventDate && !isServed);
  const eventForecast =
    showWeather && weather?.forecastByDate
      ? weather.forecastByDate[order.eventDate] || null
      : null;
  const eventLabel = showWeather ? formatEventDateShort(order.eventDate) : '';
  const todayIso = (() => {
    const d = new Date(now);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  })();
  const isEventPast = showWeather && order.eventDate < todayIso;
  const hasRainWarning =
    !isEventPast &&
    eventForecast !== null &&
    typeof eventForecast.rainProb === 'number' &&
    eventForecast.rainProb >= RAIN_WARNING_THRESHOLD;

  const deadlineClass = isServed
    ? 'served'
    : overdue
    ? 'overdue'
    : dueSoon
    ? 'soon'
    : '';

  return (
    <article
      className={`order-card priority-${order.priority} ${
        overdue ? 'is-overdue' : ''
      } ${isServed ? 'is-served' : ''} ${isDragging ? 'is-dragging' : ''} ${
        isOverlay ? 'is-overlay' : ''
      }`}
      aria-label={`Order ${order.title}, priority ${order.priority}${
        overdue ? ', overdue' : ''
      }`}
      aria-hidden={isOverlay || undefined}
    >
      <div className="order-card-top">
        <div className="ticket-meta-badges">
          <button
            type="button"
            className="drag-handle"
            aria-label={`Drag order ${order.title}`}
            title="Drag to move between columns"
            tabIndex={isOverlay ? -1 : undefined}
            {...(dragHandleProps || {})}
          >
            <GripVertical size={13} aria-hidden="true" />
          </button>
          <span className="ticket-id tabular-nums">#{order.id}</span>
          <span className={`priority-badge ${order.priority}`}>
            <span className="priority-dot" aria-hidden="true" />
            {order.priority}
          </span>
          {overdue && (
            <span className="overdue-badge">
              <AlertCircle size={10} aria-hidden="true" />
              Overdue
            </span>
          )}
        </div>

        <div className="card-actions">
          <button
            type="button"
            className="card-icon-btn"
            onClick={() => onEdit?.(order)}
            aria-label={`Edit ${order.title}`}
            title="Edit order"
          >
            <Pencil size={13} />
          </button>
          <button
            type="button"
            className="card-icon-btn danger"
            onClick={() => onDelete?.(order)}
            aria-label={`Delete ${order.title}`}
            title="Delete order"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      <div className="order-card-body">
        <h3 className="order-title">{order.title}</h3>
        <p className="order-description">{order.description}</p>
      </div>

      {showWeather && (
        <div
          className={`weather-ticket-strip ${
            isEventPast
              ? ''
              : weather?.error
              ? 'error'
              : hasRainWarning
              ? 'warning'
              : eventForecast && typeof eventForecast.rainProb === 'number'
              ? 'clear'
              : ''
          }`}
          role={
            hasRainWarning || weather?.error
              ? 'alert'
              : weather?.loading
              ? 'status'
              : undefined
          }
          aria-live={weather?.loading ? 'polite' : undefined}
        >
          <span className="weather-ticket-strip-content">
            {isEventPast ? (
              <>
                <Clock size={13} aria-hidden="true" />
                <span>{eventLabel}: event date has passed</span>
              </>
            ) : weather?.loading && !weather?.forecastByDate ? (
              <>
                <Loader2 size={13} className="spin" aria-hidden="true" />
                <span>Checking rain for {eventLabel}&hellip;</span>
              </>
            ) : weather?.error ? (
              <>
                <CloudOff size={13} aria-hidden="true" />
                <span>Weather unavailable</span>
              </>
            ) : !eventForecast || typeof eventForecast.rainProb !== 'number' ? (
              <>
                <Clock size={13} aria-hidden="true" />
                <span>{eventLabel}: forecast not available yet</span>
              </>
            ) : hasRainWarning ? (
              <>
                <CloudRain size={13} aria-hidden="true" />
                <span>
                  {eventLabel}: {eventForecast.rainProb}% rain &mdash; plan indoor backup
                </span>
              </>
            ) : (
              <>
                <Sun size={13} aria-hidden="true" />
                <span>
                  {eventLabel}: {eventForecast.rainProb}% rain chance
                </span>
              </>
            )}
          </span>

          {!isEventPast && weather?.error && weather?.retry && !isOverlay && (
            <button
              type="button"
              className="weather-retry-btn"
              onClick={weather.retry}
              aria-label={`Retry weather forecast for ${order.title}`}
            >
              <RefreshCw size={10} aria-hidden="true" />
              <span>Retry</span>
            </button>
          )}
        </div>
      )}

      <div className="ticket-perforation" aria-hidden="true">
        <span className="ticket-notch left" />
        <hr className="order-ticket-divider" />
        <span className="ticket-notch right" />
      </div>

      <div className="order-card-footer">
        <div
          className="chef-pill"
          title={chef ? `${chef.name} (${chef.role})` : 'Unassigned'}
        >
          <span
            className="chef-avatar"
            style={{ backgroundColor: chef?.color || '#A8A39B' }}
            aria-hidden="true"
          >
            {chef?.initials || '?'}
          </span>
          <span className="chef-name">{chef?.name || 'Unassigned'}</span>
        </div>

        <div className={`deadline-chip tabular-nums ${deadlineClass}`}>
          {isServed ? (
            <CheckCircle2 size={13} aria-hidden="true" />
          ) : (
            <Clock size={13} aria-hidden="true" />
          )}
          <span>{isServed ? 'Served' : formatDeadline(order.deadline, now)}</span>
        </div>
      </div>

      <div className="card-status-row">
        <span className={`status-label-pill ${order.status}`}>
          {statusMeta.label}
        </span>

        <div className="move-controls" aria-label="Change order status">
          {statusMeta.prev && (
            <button
              type="button"
              className="move-btn"
              onClick={() => onMoveStatus?.(order, statusMeta.prev)}
              aria-label={`Move ${order.title} back to ${
                STATUS_META[statusMeta.prev]?.label
              }`}
              title={`Move back to ${STATUS_META[statusMeta.prev]?.label}`}
            >
              <ArrowLeft size={11} />
            </button>
          )}
          {statusMeta.next && (
            <button
              type="button"
              className="move-btn"
              onClick={() => onMoveStatus?.(order, statusMeta.next)}
              aria-label={`Move ${order.title} to ${
                STATUS_META[statusMeta.next]?.label
              }`}
              title={`Move to ${STATUS_META[statusMeta.next]?.label}`}
            >
              <span>{statusMeta.nextLabel}</span>
              <ArrowRight size={11} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default memo(OrderCard);
