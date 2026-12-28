import { useCallback, useEffect, useMemo, useState } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import { createSampleOrders, INITIAL_CHEFS } from '../data/initialData';
import { isDeadlineSoon, isOrderOverdue } from '../utils/dateUtils';
import {
  computeChefStats,
  computeKitchenInsights,
  computeOrderStats,
  getKitchenStatus,
} from '../utils/orderUtils';
import useLocalStorage from './useLocalStorage';

const STORAGE_KEYS = {
  orders: 'order-up:orders:v1',
  chefs: 'order-up:chefs:v1',
  preferences: 'order-up:preferences:v1',
};

const VALID_STATUSES = new Set(['todo', 'in-progress', 'served']);
const VALID_PRIORITIES = new Set(['HIGH', 'MEDIUM', 'LOW']);
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const CHEF_AVATAR_COLORS = [
  '#FF9E64',
  '#FFC857',
  '#7DD3FC',
  '#86EFAC',
  '#C4B5FD',
  '#FDA4AF',
  '#5EEAD4',
  '#FCD34D',
];

function generateChefInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function generateChefId(name, existingChefs) {
  const existingIds = new Set(existingChefs.map((c) => c.id));
  const slug = String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'member';
  const baseId = `chef-${slug}`;
  if (!existingIds.has(baseId)) return baseId;
  let counter = 2;
  while (existingIds.has(`${baseId}-${counter}`)) {
    counter += 1;
  }
  return `${baseId}-${counter}`;
}

function sanitizeOrders(value) {
  if (!Array.isArray(value)) return [];

  const seenIds = new Set();
  const cleanOrders = [];

  value.forEach((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return;

    const id = typeof item.id === 'string' ? item.id.trim() : '';
    const title = typeof item.title === 'string' ? item.title.trim() : '';
    if (!id || !title || seenIds.has(id)) return;
    seenIds.add(id);

    const status = VALID_STATUSES.has(item.status) ? item.status : 'todo';
    const priority = VALID_PRIORITIES.has(item.priority) ? item.priority : 'MEDIUM';
    const chefId = typeof item.chefId === 'string' ? item.chefId : '';
    const description = typeof item.description === 'string' ? item.description : '';

    let deadline = null;
    if (typeof item.deadline === 'string' && item.deadline.trim()) {
      const parsed = new Date(item.deadline);
      if (!Number.isNaN(parsed.getTime())) {
        deadline = parsed.toISOString();
      }
    }

    const isOutdoorEvent = item.isOutdoorEvent === true;
    const eventDate =
      isOutdoorEvent &&
      typeof item.eventDate === 'string' &&
      ISO_DATE_RE.test(item.eventDate)
        ? item.eventDate
        : null;

    cleanOrders.push({
      id,
      title,
      description,
      chefId,
      deadline,
      priority,
      status,
      isOutdoorEvent,
      eventDate,
    });
  });

  return cleanOrders;
}

function sanitizeChefs(value) {
  if (!Array.isArray(value)) return [];

  const seenIds = new Set();
  const cleanChefs = [];

  value.forEach((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return;
    const id = typeof item.id === 'string' ? item.id.trim() : '';
    const name = typeof item.name === 'string' ? item.name.trim() : '';
    if (!id || !name || seenIds.has(id)) return;
    seenIds.add(id);

    const fallbackInitials = name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');

    cleanChefs.push({
      id,
      name,
      role: typeof item.role === 'string' && item.role.trim() ? item.role : 'Chef',
      initials:
        typeof item.initials === 'string' && item.initials.trim()
          ? item.initials
          : fallbackInitials || '?',
      color: typeof item.color === 'string' && item.color.trim() ? item.color : '#A8A39B',
    });
  });

  return cleanChefs;
}

function isValidPreferences(value) {
  return value && typeof value === 'object' && !Array.isArray(value);
}

function getNextOrderNumber(existingOrders, storedNext = 101) {
  let maxNum = Math.max(100, Number.isInteger(storedNext) ? storedNext - 1 : 100);
  existingOrders.forEach((order) => {
    const match = /^ORD-(\d+)$/.exec(order.id);
    if (match) {
      const num = Number.parseInt(match[1], 10);
      if (num > maxNum) maxNum = num;
    }
  });
  return maxNum + 1;
}

export default function useOrders() {
  const [orders, setOrders] = useLocalStorage(
    STORAGE_KEYS.orders,
    [],
    { sanitize: sanitizeOrders }
  );

  const [chefs, setChefs] = useLocalStorage(
    STORAGE_KEYS.chefs,
    [],
    { sanitize: sanitizeChefs }
  );

  const [preferences, setPreferences] = useLocalStorage(
    STORAGE_KEYS.preferences,
    {
      currentChefId: null,
      sidebarCollapsed: false,
      nextOrderNumber: 101,
    },
    { validate: isValidPreferences }
  );

  // Tick once per minute (and immediately when returning to the tab) so
  // overdue, due-soon, stats, alerts, and memoised cards stay live.
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setNow(Date.now());
    }, 60_000);

    const handleVisibility = () => {
      if (!document.hidden) {
        setNow(Date.now());
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const chefsById = useMemo(
    () =>
      chefs.reduce((acc, chef) => {
        acc[chef.id] = chef;
        return acc;
      }, {}),
    [chefs]
  );

  const currentChef =
    (preferences.currentChefId && chefsById[preferences.currentChefId]) ||
    chefs[0] ||
    null;

  const stats = useMemo(() => computeOrderStats(orders, now), [orders, now]);
  const kitchenStatus = useMemo(() => getKitchenStatus(orders, now), [orders, now]);
  const chefStats = useMemo(
    () => computeChefStats(chefs, orders),
    [chefs, orders]
  );
  const insights = useMemo(
    () => computeKitchenInsights(orders, chefs, now),
    [orders, chefs, now]
  );

  const alerts = useMemo(() => {
    const urgent = [];
    orders.forEach((order) => {
      if (isOrderOverdue(order, now)) {
        urgent.push({
          id: `overdue-${order.id}`,
          title: order.title,
          label: 'Overdue ticket',
          deadline: order.deadline,
          type: 'danger',
        });
      } else if (order.priority === 'HIGH' && isDeadlineSoon(order, 24, now)) {
        urgent.push({
          id: `soon-${order.id}`,
          title: order.title,
          label: 'High priority due soon',
          deadline: order.deadline,
          type: 'warning',
        });
      }
    });
    return urgent;
  }, [orders, now]);

  const createOrder = useCallback(
    (payload) => {
      const nextNum = getNextOrderNumber(orders, preferences.nextOrderNumber);
      const newOrder = { id: `ORD-${nextNum}`, ...payload };
      setOrders((prev) => [newOrder, ...prev]);
      setPreferences((prev) => ({
        ...prev,
        nextOrderNumber: Math.max(
          nextNum + 1,
          Number.isInteger(prev.nextOrderNumber) ? prev.nextOrderNumber : 101
        ),
      }));
    },
    [orders, preferences.nextOrderNumber, setOrders, setPreferences]
  );

  const createOrdersBatch = useCallback(
    (payloads) => {
      if (!Array.isArray(payloads) || payloads.length === 0) return 0;
      let nextNum = getNextOrderNumber(orders, preferences.nextOrderNumber);
      const created = payloads.map((payload) => {
        const order = { id: `ORD-${nextNum}`, ...payload };
        nextNum += 1;
        return order;
      });
      setOrders((prev) => [...created, ...prev]);
      setPreferences((prev) => ({
        ...prev,
        nextOrderNumber: Math.max(
          nextNum,
          Number.isInteger(prev.nextOrderNumber) ? prev.nextOrderNumber : 101
        ),
      }));
      return created.length;
    },
    [orders, preferences.nextOrderNumber, setOrders, setPreferences]
  );

  const updateOrder = useCallback(
    (orderId, payload) => {
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, ...payload } : order
        )
      );
    },
    [setOrders]
  );

  const deleteOrder = useCallback(
    (orderId) => {
      setOrders((prev) => prev.filter((order) => order.id !== orderId));
    },
    [setOrders]
  );

  const moveOrder = useCallback(
    (draggedOrder, targetStatus, overOrderId = null) => {
      if (!draggedOrder || !targetStatus) return false;
      const changedStatus = draggedOrder.status !== targetStatus;

      setOrders((prev) => {
        const activeIndex = prev.findIndex((o) => o.id === draggedOrder.id);
        if (activeIndex === -1) return prev;

        if (!changedStatus && overOrderId) {
          const overIndex = prev.findIndex((o) => o.id === overOrderId);
          if (overIndex === -1 || activeIndex === overIndex) return prev;
          return arrayMove(prev, activeIndex, overIndex);
        }

        const updatedOrder = { ...prev[activeIndex], status: targetStatus };
        const withoutActive = prev.filter((o) => o.id !== draggedOrder.id);

        if (overOrderId) {
          const targetIndex = withoutActive.findIndex(
            (o) => o.id === overOrderId
          );
          if (targetIndex !== -1) {
            return [
              ...withoutActive.slice(0, targetIndex),
              updatedOrder,
              ...withoutActive.slice(targetIndex),
            ];
          }
        }

        return [updatedOrder, ...withoutActive];
      });

      return changedStatus;
    },
    [setOrders]
  );

  const setCurrentChefId = useCallback(
    (chefId) => {
      setPreferences((prev) => ({ ...prev, currentChefId: chefId }));
    },
    [setPreferences]
  );

  const toggleSidebarCollapsed = useCallback(() => {
    setPreferences((prev) => ({
      ...prev,
      sidebarCollapsed: !prev.sidebarCollapsed,
    }));
  }, [setPreferences]);

  const createChef = useCallback(
    ({ name, role }) => {
      const cleanName = name.trim();
      const cleanRole = role.trim();
      const newChefId = generateChefId(cleanName, chefs);
      const color = CHEF_AVATAR_COLORS[chefs.length % CHEF_AVATAR_COLORS.length];
      const newChef = {
        id: newChefId,
        name: cleanName,
        role: cleanRole,
        initials: generateChefInitials(cleanName),
        color,
      };
      setChefs((prev) => [...prev, newChef]);
      setPreferences((prev) => {
        if (prev.currentChefId) return prev;
        return { ...prev, currentChefId: newChefId };
      });
    },
    [chefs, setChefs, setPreferences]
  );

  const updateChef = useCallback(
    (chefId, { name, role }) => {
      setChefs((prev) =>
        prev.map((chef) => {
          if (chef.id !== chefId) return chef;
          const cleanName = name.trim();
          const cleanRole = role.trim();
          return {
            ...chef,
            name: cleanName,
            role: cleanRole,
            initials: generateChefInitials(cleanName),
          };
        })
      );
    },
    [setChefs]
  );

  const deleteChef = useCallback(
    (chefId, reassignToChefId = null) => {
      const assignedCount = orders.filter((o) => o.chefId === chefId).length;
      const remainingChefs = chefs.filter((c) => c.id !== chefId);

      if (assignedCount > 0) {
        const isValidTarget =
          Boolean(reassignToChefId) &&
          reassignToChefId !== chefId &&
          remainingChefs.some((c) => c.id === reassignToChefId);

        if (!isValidTarget) {
          return {
            ok: false,
            reason:
              remainingChefs.length === 0
                ? 'Cannot delete the only chef while orders are assigned.'
                : 'Please choose another chef to reassign orders to.',
          };
        }

        setOrders((prev) =>
          prev.map((order) =>
            order.chefId === chefId
              ? { ...order, chefId: reassignToChefId }
              : order
          )
        );
      }

      setChefs(remainingChefs);
      setPreferences((prev) => {
        if (prev.currentChefId !== chefId) return prev;
        const nextChefId =
          reassignToChefId && remainingChefs.some((c) => c.id === reassignToChefId)
            ? reassignToChefId
            : remainingChefs[0]?.id || null;
        return { ...prev, currentChefId: nextChefId };
      });

      return { ok: true, reassignedCount: assignedCount };
    },
    [orders, chefs, setOrders, setChefs, setPreferences]
  );

  const loadSampleData = useCallback(() => {
    const sampleOrders = createSampleOrders();
    setChefs(INITIAL_CHEFS);
    setOrders(sampleOrders);
    setPreferences((prev) => ({
      ...prev,
      currentChefId: INITIAL_CHEFS[0].id,
      nextOrderNumber: getNextOrderNumber(sampleOrders),
    }));
  }, [setChefs, setOrders, setPreferences]);

  const clearAllData = useCallback(() => {
    setOrders([]);
    setChefs([]);
    setPreferences((prev) => ({
      ...prev,
      currentChefId: null,
      nextOrderNumber: 101,
    }));
  }, [setOrders, setChefs, setPreferences]);

  return {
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
  };
}
