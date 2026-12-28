import { AlertCircle, CheckCircle2, Clock, Pencil, Trash2 } from 'lucide-react';
import { formatDeadline, isOrderOverdue } from '../utils/dateUtils';

const STATUS_LABELS = {
  todo: 'To Do',
  'in-progress': 'In Progress',
  served: 'Served',
};

export default function AllOrdersView({
  orders,
  chefsById,
  now,
  onResetSearch,
  hasSearch,
  onEditOrder,
  onDeleteOrder,
}) {
  return (
    <section aria-label="All orders list">
      <div className="section-header">
        <div className="section-title-group">
          <h2 className="section-title">All Orders Ledger</h2>
          <span className="section-subtitle">
            {orders.length} {orders.length === 1 ? 'ticket' : 'tickets'} found
          </span>
        </div>
        {hasSearch && (
          <button type="button" className="btn-secondary" onClick={onResetSearch}>
            Clear Filters
          </button>
        )}
      </div>

      <div className="orders-table-wrap">
        <table className="orders-table">
          <thead>
            <tr>
              <th>Ticket</th>
              <th>Order Title</th>
              <th>Chef</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Deadline</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}
                >
                  {hasSearch
                    ? 'No orders match your current search or filters.'
                    : 'No orders in your kitchen yet.'}
                </td>
              </tr>
            ) : (
              orders.map((order) => {
                const chef = chefsById[order.chefId];
                const overdue = isOrderOverdue(order, now);
                const isServed = order.status === 'served';

                return (
                  <tr key={order.id}>
                    <td className="ticket-id tabular-nums">#{order.id}</td>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {order.title}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: 'var(--text-muted)',
                          maxWidth: 320,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {order.description}
                      </div>
                    </td>
                    <td>
                      <div className="chef-pill">
                        <span
                          className="chef-avatar"
                          style={{ backgroundColor: chef?.color || '#A8A39B' }}
                          aria-hidden="true"
                        >
                          {chef?.initials || '?'}
                        </span>
                        <span className="chef-name">{chef?.name || 'Unassigned'}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`priority-badge ${order.priority}`}>
                        {order.priority}
                      </span>
                    </td>
                    <td>
                      <span className={`status-label-pill ${order.status}`}>
                        {STATUS_LABELS[order.status]}
                      </span>
                    </td>
                    <td>
                      <div
                        className={`deadline-chip tabular-nums ${
                          isServed ? 'served' : overdue ? 'overdue' : ''
                        }`}
                      >
                        {isServed ? (
                          <CheckCircle2 size={13} aria-hidden="true" />
                        ) : overdue ? (
                          <AlertCircle size={13} aria-hidden="true" />
                        ) : (
                          <Clock size={13} aria-hidden="true" />
                        )}
                        <span>
                          {isServed ? 'Served' : formatDeadline(order.deadline, now)}
                        </span>
                        {overdue && (
                          <span className="overdue-badge" style={{ marginLeft: 4 }}>
                            Overdue
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div
                        className="card-actions"
                        style={{ justifyContent: 'flex-end' }}
                      >
                        <button
                          type="button"
                          className="card-icon-btn"
                          onClick={() => onEditOrder(order)}
                          aria-label={`Edit ${order.title}`}
                          title="Edit order"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          className="card-icon-btn danger"
                          onClick={() => onDeleteOrder(order)}
                          aria-label={`Delete ${order.title}`}
                          title="Delete order"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
