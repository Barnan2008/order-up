import { memo, useMemo } from 'react';
import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ClipboardCheck, Flame, Plus, UtensilsCrossed } from 'lucide-react';
import OrderCard from './OrderCard';

const EMPTY_STATE_CONFIG = {
  todo: {
    icon: ClipboardCheck,
    title: 'Queue is clear',
    desc: 'All waiting tickets have been picked up.',
  },
  'in-progress': {
    icon: Flame,
    title: 'Burners are open',
    desc: 'Drag a ticket here to start prepping.',
  },
  served: {
    icon: UtensilsCrossed,
    title: 'Nothing served yet',
    desc: 'Completed tickets will land on this pass.',
  },
};

function SortableOrderCard({ order, chef, now, weather, onEdit, onDelete, onMoveStatus }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: order.id,
    data: { type: 'order', status: order.status },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <OrderCard
        order={order}
        chef={chef}
        now={now}
        weather={weather}
        onEdit={onEdit}
        onDelete={onDelete}
        onMoveStatus={onMoveStatus}
        isDragging={isDragging}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  );
}

function OrderColumn({
  column,
  orders,
  chefsById,
  now,
  weather = null,
  onAddOrder,
  onEditOrder,
  onDeleteOrder,
  onMoveStatus,
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { type: 'column', status: column.id },
  });

  const orderIds = useMemo(() => orders.map((order) => order.id), [orders]);

  const emptyMeta = EMPTY_STATE_CONFIG[column.id] || EMPTY_STATE_CONFIG.todo;
  const EmptyIcon = emptyMeta.icon;

  return (
    <section
      ref={setNodeRef}
      className={`order-column column-${column.id} ${isOver ? 'is-over' : ''}`}
      aria-label={`${column.title} column (${orders.length} orders)`}
    >
      <div className="column-header">
        <div>
          <div className="column-title-row">
            <span
              className={`column-indicator ${column.id}`}
              aria-hidden="true"
            />
            <h3 className="column-title">{column.title}</h3>
            <span className="column-count tabular-nums">{orders.length}</span>
          </div>
          <p className="column-subtitle">{column.subtitle}</p>
        </div>

        <button
          type="button"
          className="column-add-btn"
          onClick={() => onAddOrder(column.id)}
          aria-label={`Add order to ${column.title}`}
          title={`Add order to ${column.title}`}
        >
          <Plus size={15} />
        </button>
      </div>

      <SortableContext
        items={orderIds}
        strategy={verticalListSortingStrategy}
      >
        <div className="column-cards">
          {orders.length === 0 ? (
            <div className="empty-column">
              <span className="empty-column-icon" aria-hidden="true">
                <EmptyIcon size={19} strokeWidth={1.9} />
              </span>
              <p className="empty-column-title">{emptyMeta.title}</p>
              <p className="empty-column-desc">{emptyMeta.desc}</p>
              <button
                type="button"
                className="empty-column-cta"
                onClick={() => onAddOrder(column.id)}
              >
                <Plus size={12} aria-hidden="true" />
                <span>Add ticket</span>
              </button>
            </div>
          ) : (
            orders.map((order) => (
              <SortableOrderCard
                key={order.id}
                order={order}
                chef={chefsById[order.chefId]}
                now={now}
                weather={weather}
                onEdit={onEditOrder}
                onDelete={onDeleteOrder}
                onMoveStatus={onMoveStatus}
              />
            ))
          )}
        </div>
      </SortableContext>
    </section>
  );
}

export default memo(OrderColumn);
