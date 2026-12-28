import { useCallback, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { ChefHat, MessageSquareText, Plus, RotateCcw, SearchX, Sparkles } from 'lucide-react';
import { ORDER_COLUMNS } from '../data/initialData';
import OrderCard from './OrderCard';
import OrderColumn from './OrderColumn';

const COLUMN_IDS = new Set(ORDER_COLUMNS.map((c) => c.id));

export default function OrderBoard({
  orders,
  chefsById,
  hasChefs = true,
  isMainBoard = false,
  now,
  weather = null,
  onAddOrder,
  onAddChef,
  onOpenChatImport,
  onLoadSampleData,
  onEditOrder,
  onDeleteOrder,
  onMoveStatus,
  activeChefFilterName,
  onClearChefFilter,
  hasActiveFilters = false,
  onClearAllFilters,
}) {
  const [activeOrderId, setActiveOrderId] = useState(null);

  // Use MouseSensor instead of PointerSensor so touch devices obey TouchSensor's hold delay
  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const ordersByStatus = useMemo(() => {
    const grouped = { todo: [], 'in-progress': [], served: [] };
    orders.forEach((order) => {
      if (grouped[order.status]) {
        grouped[order.status].push(order);
      }
    });
    return grouped;
  }, [orders]);

  const handleQuickMove = useCallback(
    (order, nextStatus) => {
      onMoveStatus(order, nextStatus, null);
    },
    [onMoveStatus]
  );

  const activeOrder = activeOrderId
    ? orders.find((order) => order.id === activeOrderId) || null
    : null;

  const handleDragStart = (event) => {
    setActiveOrderId(String(event.active.id));
  };

  const handleDragCancel = () => {
    setActiveOrderId(null);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveOrderId(null);

    if (!over) return;

    const draggedId = String(active.id);
    const overId = String(over.id);

    const draggedOrder = orders.find((o) => o.id === draggedId);
    if (!draggedOrder) return;

    let targetStatus = null;
    let targetOverOrderId = null;

    if (COLUMN_IDS.has(overId)) {
      targetStatus = overId;
    } else {
      const overOrder = orders.find((o) => o.id === overId);
      if (overOrder) {
        targetStatus = overOrder.status;
        targetOverOrderId = overOrder.id;
      }
    }

    if (!targetStatus) return;
    if (draggedId === overId && draggedOrder.status === targetStatus) return;

    onMoveStatus(draggedOrder, targetStatus, targetOverOrderId);
  };

  return (
    <section aria-label="Order management board">
      <div className="section-header">
        <div className="section-title-group">
          <h2 className="section-title">Kitchen Order Board</h2>
          <span className="section-subtitle">
            {orders.length} {orders.length === 1 ? 'ticket' : 'tickets'} visible
            &middot; Drag tickets or use quick buttons
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <div className="priority-legend" aria-label="Priority legend">
            <span className="legend-item">
              <span className="legend-dot high" aria-hidden="true" />
              High
            </span>
            <span className="legend-item">
              <span className="legend-dot medium" aria-hidden="true" />
              Medium
            </span>
            <span className="legend-item">
              <span className="legend-dot low" aria-hidden="true" />
              Low
            </span>
          </div>

          {onOpenChatImport && (
            <button
              type="button"
              className="chat-import-btn"
              onClick={onOpenChatImport}
            >
              <span className="chat-import-icon-wrap" aria-hidden="true">
                <MessageSquareText size={15} strokeWidth={2.2} />
                <Sparkles size={10} className="chat-import-sparkle" />
              </span>
              <span>Create Orders from Chat</span>
            </button>
          )}
        </div>
      </div>

      {activeChefFilterName && (
        <div className="filter-banner" style={{ marginBottom: 14 }}>
          <span>
            Showing orders assigned to <strong>{activeChefFilterName}</strong>
          </span>
          <button
            type="button"
            className="btn-secondary"
            style={{ height: 30, padding: '0 10px', fontSize: 12 }}
            onClick={onClearChefFilter}
          >
            Clear filter
          </button>
        </div>
      )}

      {orders.length === 0 && hasActiveFilters ? (
        <div className="search-empty-state" role="status">
          <span className="empty-column-icon" aria-hidden="true">
            <SearchX size={20} />
          </span>
          <h3>No matching orders found</h3>
          <p>
            Try adjusting your search keywords or clearing one or more active
            filters.
          </p>
          {onClearAllFilters && (
            <button
              type="button"
              className="btn-secondary"
              onClick={onClearAllFilters}
            >
              Clear All Filters
            </button>
          )}
        </div>
      ) : orders.length === 0 && isMainBoard ? (
        <div className="search-empty-state" role="status">
          <span className="empty-column-icon" aria-hidden="true">
            <ChefHat size={21} />
          </span>
          <h3>
            {hasChefs
              ? 'Your kitchen board is empty'
              : 'Welcome to ORDER UP'}
          </h3>
          <p>
            {hasChefs
              ? 'Fire your first order ticket or load sample data to explore the full board.'
              : 'Add a chef first so you can assign orders, or load sample data to explore right away.'}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 4 }}>
            {hasChefs ? (
              <button
                type="button"
                className="btn-primary"
                onClick={() => onAddOrder('todo')}
              >
                <Plus size={15} strokeWidth={2.5} aria-hidden="true" />
                <span>Add First Order</span>
              </button>
            ) : (
              onAddChef && (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={onAddChef}
                >
                  <Plus size={15} strokeWidth={2.5} aria-hidden="true" />
                  <span>Add First Chef</span>
                </button>
              )
            )}
            {onLoadSampleData && (
              <button
                type="button"
                className="btn-secondary"
                onClick={onLoadSampleData}
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>Load Sample Data</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <div className="board-grid">
            {ORDER_COLUMNS.map((column) => (
              <OrderColumn
                key={column.id}
                column={column}
                orders={ordersByStatus[column.id]}
                chefsById={chefsById}
                now={now}
                weather={weather}
                onAddOrder={onAddOrder}
                onEditOrder={onEditOrder}
                onDeleteOrder={onDeleteOrder}
                onMoveStatus={handleQuickMove}
              />
            ))}
          </div>

          {typeof document !== 'undefined' &&
            createPortal(
              <DragOverlay dropAnimation={{ duration: 180, easing: 'ease' }}>
                {activeOrder ? (
                  <OrderCard
                    order={activeOrder}
                    chef={chefsById[activeOrder.chefId]}
                    now={now}
                    weather={weather}
                    isOverlay
                  />
                ) : null}
              </DragOverlay>,
              document.body
            )}
        </DndContext>
      )}
    </section>
  );
}
