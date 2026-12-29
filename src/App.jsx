import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AllOrdersView from './components/AllOrdersView';
import ChatToOrdersModal from './components/ChatToOrdersModal';
import ChefForm from './components/ChefForm';
import ChefSummary from './components/ChefSummary';
import ConfirmModal from './components/ConfirmModal';
import DeleteChefModal from './components/DeleteChefModal';
import FilterBar from './components/FilterBar';
import Header from './components/Header';
import KitchenInsights from './components/KitchenInsights';
import OrderBoard from './components/OrderBoard';
import OrderForm from './components/OrderForm';
import SettingsView from './components/SettingsView';
import Sidebar from './components/Sidebar';
import SummaryCards from './components/SummaryCards';
import Toast from './components/Toast';
import WelcomeScreen from './components/WelcomeScreen';
import useOrders from './hooks/useOrders';
import useWeather from './hooks/useWeather';
import { filterOrders } from './utils/orderUtils';

const WELCOME_STORAGE_KEY = 'order-up:welcome-seen:v1';

function hasSeenWelcome() {
  try {
    return window.localStorage?.getItem(WELCOME_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function markWelcomeSeen() {
  try {
    window.localStorage?.setItem(WELCOME_STORAGE_KEY, 'true');
  } catch {
    // Ignore when localStorage is unavailable or blocked
  }
}

const DEFAULT_FILTERS = {
  priority: 'all',
  chefId: 'all',
  deadline: 'all',
  status: 'all',
};

const STATUS_LABELS = {
  todo: 'To Do',
  'in-progress': 'In Progress',
  served: 'Served',
};

export default function App() {
  const {
    now,
    orders,
    chefs,
    chefsById,
    currentChef,
    preferences,
    stats,
    kitchenStatus,
    chefStats,
    insights,
    alerts,
    createOrder,
    createOrdersBatch,
    updateOrder,
    deleteOrder,
    moveOrder,
    createChef,
    updateChef,
    deleteChef,
    setCurrentChefId,
    toggleSidebarCollapsed,
    loadSampleData,
    clearAllData,
  } = useOrders();

  const [activeView, setActiveView] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [toasts, setToasts] = useState([]);
  const toastCounter = useRef(0);
  const toastTimersRef = useRef(new Map());
  const restoredNoticeShownRef = useRef(false);

  const [orderModal, setOrderModal] = useState({
    isOpen: false,
    mode: 'create',
    initialOrder: null,
    defaultStatus: 'todo',
    defaultChefId: '',
  });

  const [orderToDelete, setOrderToDelete] = useState(null);
  const [confirmLoadSampleOpen, setConfirmLoadSampleOpen] = useState(false);
  const [confirmClearAllOpen, setConfirmClearAllOpen] = useState(false);

  const [chefModal, setChefModal] = useState({
    isOpen: false,
    mode: 'create',
    initialChef: null,
  });
  const [chefToDelete, setChefToDelete] = useState(null);
  const [chatImportOpen, setChatImportOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState(
    () => (orders.length === 0 && chefs.length === 0) || !hasSeenWelcome()
  );

  const handleEnterDashboard = useCallback(() => {
    markWelcomeSeen();
    setShowWelcome(false);
    setActiveView('dashboard');
  }, []);

  const hasOutdoorOrders = useMemo(
    () =>
      orders.some(
        (order) =>
          Boolean(order.isOutdoorEvent && order.eventDate && order.status !== 'served')
      ),
    [orders]
  );

  const weather = useWeather({ enabled: hasOutdoorOrders });

  // Clean up any pending toast timers on unmount to prevent memory leaks
  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const showToast = useCallback((message, type = 'info') => {
    toastCounter.current += 1;
    const id = toastCounter.current;
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    const timerId = window.setTimeout(() => {
      toastTimersRef.current.delete(id);
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
    toastTimersRef.current.set(id, timerId);
  }, []);

  const dismissToast = useCallback((id) => {
    const timerId = toastTimersRef.current.get(id);
    if (timerId !== undefined) {
      window.clearTimeout(timerId);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    if (restoredNoticeShownRef.current) return undefined;

    const hasSavedData = orders.length > 0 || chefs.length > 0;
    if (showWelcome || !hasSavedData) {
      restoredNoticeShownRef.current = true;
      return undefined;
    }

    const parts = [];
    if (orders.length > 0) {
      parts.push(`${orders.length} ${orders.length === 1 ? 'order' : 'orders'}`);
    }
    if (chefs.length > 0) {
      parts.push(`${chefs.length} ${chefs.length === 1 ? 'chef' : 'chefs'}`);
    }

    // Delay briefly so React StrictMode's simulated unmount doesn't cancel the dismiss timer
    const timerId = window.setTimeout(() => {
      restoredNoticeShownRef.current = true;
      showToast(`Welcome back! Restored ${parts.join(' and ')}.`, 'success');
    }, 80);

    return () => window.clearTimeout(timerId);
  }, [showWelcome, orders.length, chefs.length, showToast]);

  const updateFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const clearAllFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setSearchQuery('');
  }, []);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    filters.priority !== 'all' ||
    filters.chefId !== 'all' ||
    filters.deadline !== 'all' ||
    filters.status !== 'all';

  const hasMyOrdersActiveFilters =
    Boolean(searchQuery.trim()) ||
    filters.priority !== 'all' ||
    filters.deadline !== 'all' ||
    filters.status !== 'all';

  const visibleBoardOrders = useMemo(
    () => filterOrders(orders, { ...filters, searchQuery }, chefsById, now),
    [orders, filters, searchQuery, chefsById, now]
  );

  const currentChefId = currentChef?.id || null;

  const myOrders = useMemo(
    () =>
      currentChefId
        ? filterOrders(
            orders,
            { ...filters, chefId: currentChefId, searchQuery },
            chefsById,
            now
          )
        : [],
    [orders, filters, currentChefId, searchQuery, chefsById, now]
  );

  const myTotalCount = useMemo(
    () =>
      currentChefId
        ? orders.filter((o) => o.chefId === currentChefId).length
        : 0,
    [orders, currentChefId]
  );

  const navCounts = useMemo(
    () => ({
      all: orders.length,
      mine: myTotalCount,
      chefs: chefs.length,
    }),
    [orders.length, myTotalCount, chefs.length]
  );

  const openCreateModal = useCallback(
    (status = 'todo', chefId = '') => {
      setOrderModal({
        isOpen: true,
        mode: 'create',
        initialOrder: null,
        defaultStatus: status,
        defaultChefId: chefId || currentChefId || '',
      });
    },
    [currentChefId]
  );

  const openEditModal = useCallback((order) => {
    setOrderModal({
      isOpen: true,
      mode: 'edit',
      initialOrder: order,
      defaultStatus: order.status,
      defaultChefId: order.chefId,
    });
  }, []);

  const closeOrderModal = useCallback(() => {
    setOrderModal((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const openCreateChefModal = useCallback(() => {
    setChefModal({ isOpen: true, mode: 'create', initialChef: null });
  }, []);

  const openEditChefModal = useCallback((chef) => {
    setChefModal({ isOpen: true, mode: 'edit', initialChef: chef });
  }, []);

  const closeChefModal = useCallback(() => {
    setChefModal((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const handleChefSubmit = useCallback(
    (payload) => {
      if (chefModal.mode === 'edit' && chefModal.initialChef) {
        updateChef(chefModal.initialChef.id, payload);
        closeChefModal();
        showToast(`Updated Chef ${payload.name}.`, 'success');
      } else {
        createChef(payload);
        closeChefModal();
        showToast(`Added Chef ${payload.name} to the kitchen.`, 'success');
      }
    },
    [chefModal, updateChef, createChef, closeChefModal, showToast]
  );

  const handleOrderSubmit = useCallback(
    (payload) => {
      if (orderModal.mode === 'edit' && orderModal.initialOrder) {
        const targetId = orderModal.initialOrder.id;
        updateOrder(targetId, payload);
        closeOrderModal();
        showToast(`Order #${targetId} updated.`, 'success');
      } else {
        createOrder(payload);
        closeOrderModal();
        showToast('Order created and saved locally.', 'success');
      }
    },
    [orderModal, updateOrder, createOrder, closeOrderModal, showToast]
  );

  const handleAddOrdersFromChat = useCallback(
    (payloads) => {
      const count = createOrdersBatch(payloads);
      if (count > 0) {
        showToast(
          `Added ${count} ${count === 1 ? 'order' : 'orders'} from chat.`,
          'success'
        );
      }
    },
    [createOrdersBatch, showToast]
  );

  const handleConfirmDeleteChef = useCallback(
    (chefId, reassignToId) => {
      const targetChef = chefsById[chefId];
      const result = deleteChef(chefId, reassignToId);
      if (!result.ok) {
        showToast(result.reason, 'warning');
        return;
      }

      if (filters.chefId === chefId) {
        updateFilter('chefId', 'all');
      }

      setChefToDelete(null);

      if (result.reassignedCount > 0 && reassignToId) {
        const nextName = chefsById[reassignToId]?.name || 'another chef';
        showToast(
          `Deleted Chef ${targetChef?.name || ''} and reassigned ${result.reassignedCount} ${
            result.reassignedCount === 1 ? 'order' : 'orders'
          } to ${nextName}.`,
          'success'
        );
      } else {
        showToast(`Deleted Chef ${targetChef?.name || ''}.`, 'warning');
      }
    },
    [chefsById, deleteChef, filters.chefId, updateFilter, showToast]
  );

  const handleConfirmDelete = useCallback(() => {
    if (!orderToDelete) return;
    const deletedTitle = orderToDelete.title;
    deleteOrder(orderToDelete.id);
    setOrderToDelete(null);
    showToast(`Deleted "${deletedTitle}".`, 'warning');
  }, [orderToDelete, deleteOrder, showToast]);

  const handleMoveStatus = useCallback(
    (draggedOrder, targetStatus, overOrderId = null) => {
      const changedStatus = moveOrder(draggedOrder, targetStatus, overOrderId);
      if (changedStatus) {
        if (targetStatus === 'served') {
          showToast(`Order #${draggedOrder.id} marked as served!`, 'success');
        } else {
          showToast(
            `Moved #${draggedOrder.id} to ${STATUS_LABELS[targetStatus]}.`,
            'info'
          );
        }
      }
    },
    [moveOrder, showToast]
  );

  const performLoadSampleData = useCallback(() => {
    loadSampleData();
    setFilters(DEFAULT_FILTERS);
    setSearchQuery('');
    setConfirmLoadSampleOpen(false);
    showToast('Loaded sample chefs and orders.', 'success');
  }, [loadSampleData, showToast]);

  const handleRequestLoadSample = useCallback(() => {
    if (orders.length > 0 || chefs.length > 0) {
      setConfirmLoadSampleOpen(true);
    } else {
      performLoadSampleData();
    }
  }, [orders.length, chefs.length, performLoadSampleData]);

  const handleConfirmClearAll = useCallback(() => {
    clearAllData();
    setFilters(DEFAULT_FILTERS);
    setSearchQuery('');
    setConfirmClearAllOpen(false);
    showToast('Cleared all orders and chefs.', 'warning');
  }, [clearAllData, showToast]);

  const handleFilterByChef = useCallback(
    (chefId) => {
      updateFilter('chefId', chefId || 'all');
      if (chefId) {
        setActiveView('dashboard');
        showToast(
          `Filtered board to ${chefsById[chefId]?.name || 'chef'}'s orders.`,
          'success'
        );
      }
    },
    [chefsById, updateFilter, showToast]
  );

  const handleStatClick = useCallback(
    (cardId) => {
      if (cardId === 'all') {
        setActiveView('all-orders');
      } else {
        updateFilter('status', cardId);
        setActiveView('dashboard');
      }
    },
    [updateFilter]
  );

  const activeChefFilterName =
    filters.chefId !== 'all' ? chefsById[filters.chefId]?.name : null;

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        collapsed={preferences.sidebarCollapsed}
        onToggleCollapse={toggleSidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        counts={navCounts}
        overdueCount={stats.overdue}
      />

      <div
        className={`main-wrapper ${
          preferences.sidebarCollapsed ? 'sidebar-collapsed' : ''
        }`}
      >
        <Header
          activeView={activeView}
          currentChef={currentChef}
          now={now}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNewOrder={() => openCreateModal('todo')}
          alerts={alerts}
        />

        <main className="main-content">
          {activeView === 'dashboard' && (
            <div className="animate-in dashboard-flow">
              <div className="dashboard-summary">
                <SummaryCards
                  stats={stats}
                  kitchenStatus={kitchenStatus}
                  onCardClick={handleStatClick}
                />
              </div>

              <div className="dashboard-insights">
                <KitchenInsights insights={insights} />
              </div>

              <div className="dashboard-filters">
                <FilterBar
                  filters={filters}
                  chefs={chefs}
                  searchQuery={searchQuery}
                  totalCount={orders.length}
                  filteredCount={visibleBoardOrders.length}
                  onChangeFilter={updateFilter}
                  onClearAll={clearAllFilters}
                />
              </div>

              <div className="dashboard-board">
                <OrderBoard
                  orders={visibleBoardOrders}
                  chefsById={chefsById}
                  hasChefs={chefs.length > 0}
                  isMainBoard
                  now={now}
                  weather={weather}
                  activeChefFilterName={activeChefFilterName}
                  onClearChefFilter={() => updateFilter('chefId', 'all')}
                  hasActiveFilters={hasActiveFilters}
                  onClearAllFilters={clearAllFilters}
                  onAddOrder={(status) =>
                    openCreateModal(
                      status,
                      filters.chefId !== 'all' ? filters.chefId : currentChefId || ''
                    )
                  }
                  onAddChef={openCreateChefModal}
                  onOpenChatImport={() => setChatImportOpen(true)}
                  onLoadSampleData={handleRequestLoadSample}
                  onEditOrder={openEditModal}
                  onDeleteOrder={setOrderToDelete}
                  onMoveStatus={handleMoveStatus}
                />
              </div>
            </div>
          )}

          {activeView === 'all-orders' && (
            <div
              className="animate-in"
              style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
            >
              <FilterBar
                filters={filters}
                chefs={chefs}
                searchQuery={searchQuery}
                totalCount={orders.length}
                filteredCount={visibleBoardOrders.length}
                onChangeFilter={updateFilter}
                onClearAll={clearAllFilters}
              />
              <AllOrdersView
                orders={visibleBoardOrders}
                chefsById={chefsById}
                hasChefs={chefs.length > 0}
                now={now}
                hasSearch={hasActiveFilters}
                onResetSearch={clearAllFilters}
                onEditOrder={openEditModal}
                onDeleteOrder={setOrderToDelete}
                onAddOrder={() => openCreateModal('todo')}
                onAddChef={openCreateChefModal}
                onLoadSampleData={handleRequestLoadSample}
              />
            </div>
          )}

          {activeView === 'my-orders' && (
            <div
              className="animate-in"
              style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
            >
              {currentChef ? (
                <>
                  <FilterBar
                    filters={filters}
                    chefs={chefs}
                    searchQuery={searchQuery}
                    totalCount={myTotalCount}
                    filteredCount={myOrders.length}
                    onChangeFilter={updateFilter}
                    onClearAll={clearAllFilters}
                    hideChefFilter
                  />
                  <OrderBoard
                    orders={myOrders}
                    chefsById={chefsById}
                    hasChefs={chefs.length > 0}
                    now={now}
                    weather={weather}
                    activeChefFilterName={`${currentChef.name} (My Orders)`}
                    onClearChefFilter={() => setActiveView('dashboard')}
                    hasActiveFilters={hasMyOrdersActiveFilters}
                    onClearAllFilters={clearAllFilters}
                    onAddOrder={(status) => openCreateModal(status, currentChef.id)}
                    onEditOrder={openEditModal}
                    onDeleteOrder={setOrderToDelete}
                    onMoveStatus={handleMoveStatus}
                  />
                </>
              ) : (
                <div className="search-empty-state" role="status">
                  <h3>No active chef yet</h3>
                  <p>
                    Add a chef first to see orders assigned to you under My Orders.
                  </p>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={openCreateChefModal}
                  >
                    Add First Chef
                  </button>
                </div>
              )}
            </div>
          )}

          {activeView === 'chefs' && (
            <div className="animate-in">
              <ChefSummary
                chefStats={chefStats}
                selectedChefId={filters.chefId !== 'all' ? filters.chefId : null}
                onFilterByChef={handleFilterByChef}
                onAddChef={openCreateChefModal}
                onEditChef={openEditChefModal}
                onDeleteChef={setChefToDelete}
              />
            </div>
          )}

          {activeView === 'settings' && (
            <div className="animate-in">
              <SettingsView
                chefs={chefs}
                currentChefId={currentChefId}
                orderCount={orders.length}
                onChangeChef={(id) => {
                  setCurrentChefId(id);
                  showToast(
                    `Switched active chef to ${chefsById[id]?.name}.`,
                    'success'
                  );
                }}
                onAddChef={openCreateChefModal}
                onLoadSampleData={handleRequestLoadSample}
                onClearAllData={() => setConfirmClearAllOpen(true)}
                onViewWelcome={() => setShowWelcome(true)}
              />
            </div>
          )}
        </main>
      </div>

      {orderModal.isOpen && (
        <OrderForm
          key={`${orderModal.mode}-${
            orderModal.initialOrder?.id || orderModal.defaultStatus
          }`}
          mode={orderModal.mode}
          initialOrder={orderModal.initialOrder}
          defaultStatus={orderModal.defaultStatus}
          defaultChefId={orderModal.defaultChefId}
          chefs={chefs}
          onSubmit={handleOrderSubmit}
          onClose={closeOrderModal}
          onOpenAddChef={openCreateChefModal}
        />
      )}

      {chefModal.isOpen && (
        <ChefForm
          key={`${chefModal.mode}-${chefModal.initialChef?.id || 'new'}`}
          mode={chefModal.mode}
          initialChef={chefModal.initialChef}
          existingChefs={chefs}
          onSubmit={handleChefSubmit}
          onClose={closeChefModal}
        />
      )}

      {chatImportOpen && (
        <ChatToOrdersModal
          chefs={chefs}
          existingOrders={orders}
          now={now}
          onAddOrders={handleAddOrdersFromChat}
          onClose={() => setChatImportOpen(false)}
        />
      )}

      {chefToDelete && (
        <DeleteChefModal
          key={chefToDelete.id}
          chef={chefToDelete}
          orderCount={
            orders.filter((o) => o.chefId === chefToDelete.id).length
          }
          servedCount={
            orders.filter(
              (o) => o.chefId === chefToDelete.id && o.status === 'served'
            ).length
          }
          otherChefs={chefs.filter((c) => c.id !== chefToDelete.id)}
          onConfirmDelete={handleConfirmDeleteChef}
          onCancel={() => setChefToDelete(null)}
          onAddAnotherChef={openCreateChefModal}
        />
      )}

      <ConfirmModal
        isOpen={Boolean(orderToDelete)}
        title="Delete Order?"
        message={
          orderToDelete
            ? `Are you sure you want to remove "${orderToDelete.title}" (#${orderToDelete.id}) from the kitchen board? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Order"
        onConfirm={handleConfirmDelete}
        onCancel={() => setOrderToDelete(null)}
      />

      <ConfirmModal
        isOpen={confirmLoadSampleOpen}
        title="Load Sample Data?"
        message="This will replace your current saved orders and chefs with the sample kitchen dataset (with deadlines set relative to right now)."
        confirmLabel="Load Sample Data"
        variant="primary"
        onConfirm={performLoadSampleData}
        onCancel={() => setConfirmLoadSampleOpen(false)}
      />

      <ConfirmModal
        isOpen={confirmClearAllOpen}
        title="Clear All Data?"
        message="This will permanently delete all saved orders and chefs from this browser and return ORDER UP to a clean start."
        confirmLabel="Clear All Data"
        onConfirm={handleConfirmClearAll}
        onCancel={() => setConfirmClearAllOpen(false)}
      />

      <Toast toasts={toasts} onDismiss={dismissToast} />

      {showWelcome && <WelcomeScreen onEnter={handleEnterDashboard} />}
    </div>
  );
}
