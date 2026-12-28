import { isDeadlineSoon, isOrderOverdue } from './dateUtils';

export function computeOrderStats(orders, nowMs = Date.now()) {
  const total = orders.length;
  const todo = orders.filter((o) => o.status === 'todo').length;
  const inProgress = orders.filter((o) => o.status === 'in-progress').length;
  const served = orders.filter((o) => o.status === 'served').length;
  const overdue = orders.filter((o) => isOrderOverdue(o, nowMs)).length;
  const completionRate = total > 0 ? Math.round((served / total) * 100) : 0;

  return { total, todo, inProgress, served, overdue, completionRate };
}

export function getKitchenStatus(orders, nowMs = Date.now()) {
  const overdueCount = orders.filter((o) => isOrderOverdue(o, nowMs)).length;
  const dueSoonHigh = orders.filter(
    (o) => o.priority === 'HIGH' && isDeadlineSoon(o, 24, nowMs)
  ).length;

  if (overdueCount > 0) {
    return {
      tone: 'critical',
      label: 'Critical Deadlines Approaching',
      detail: `${overdueCount} overdue ${overdueCount === 1 ? 'order' : 'orders'}`,
    };
  }

  if (dueSoonHigh > 0) {
    return {
      tone: 'attention',
      label: 'Orders Need Attention',
      detail: `${dueSoonHigh} high-priority due soon`,
    };
  }

  return {
    tone: 'smooth',
    label: 'Kitchen Running Smoothly',
    detail: 'All active tickets on track',
  };
}

export function getWorkloadLevel(activeCount) {
  if (activeCount >= 3) return 'Overloaded';
  if (activeCount === 2) return 'Busy';
  return 'Balanced';
}

export function computeChefStats(chefs, orders) {
  return chefs.map((chef) => {
    const assigned = orders.filter((o) => o.chefId === chef.id);
    const todo = assigned.filter((o) => o.status === 'todo').length;
    const inProgress = assigned.filter((o) => o.status === 'in-progress').length;
    const served = assigned.filter((o) => o.status === 'served').length;
    const active = todo + inProgress;
    const workload = getWorkloadLevel(active);
    const completionPct =
      assigned.length > 0 ? Math.round((served / assigned.length) * 100) : 0;
    const loadPct = Math.min(100, Math.round((active / 4) * 100));

    return {
      ...chef,
      total: assigned.length,
      todo,
      inProgress,
      served,
      active,
      workload,
      completionPct,
      loadPct,
    };
  });
}

export function computeKitchenInsights(orders, chefs, nowMs = Date.now()) {
  const insights = [];
  const stats = computeOrderStats(orders, nowMs);
  const highPriorityWaiting = orders.filter(
    (o) => o.priority === 'HIGH' && o.status === 'todo'
  ).length;
  const dueSoonCount = orders.filter((o) => isDeadlineSoon(o, 36, nowMs)).length;
  const chefStats = computeChefStats(chefs, orders);
  const maxActive = chefStats.reduce(
    (max, chef) => Math.max(max, chef.active),
    0
  );
  const busiestChefs =
    maxActive > 0 ? chefStats.filter((chef) => chef.active === maxActive) : [];

  if (stats.overdue > 0) {
    insights.push({
      id: 'overdue',
      tone: 'danger',
      text: `${stats.overdue} ${stats.overdue === 1 ? 'order is past deadline and needs' : 'orders are past deadline and need'} immediate attention.`,
      subtext: 'Reassign or prioritize to clear the pass.',
    });
  } else {
    insights.push({
      id: 'no-overdue',
      tone: 'success',
      text: 'Zero overdue tickets on the board right now.',
      subtext: 'The kitchen is keeping pace with deadlines.',
    });
  }

  if (highPriorityWaiting > 0) {
    insights.push({
      id: 'high-waiting',
      tone: 'warning',
      text: `${highPriorityWaiting} high-priority ${highPriorityWaiting === 1 ? 'order is' : 'orders are'} still waiting.`,
      subtext: 'Move urgent tickets to In Progress early.',
    });
  }

  if (busiestChefs.length === 1) {
    const busiest = busiestChefs[0];
    insights.push({
      id: 'busiest',
      tone: 'orange',
      text: `${busiest.name} has the highest active workload (${busiest.active} active).`,
      subtext: `Current status: ${busiest.workload}.`,
    });
  } else if (busiestChefs.length > 1) {
    const names = busiestChefs.map((c) => c.name);
    const joinedNames =
      names.length === 2
        ? `${names[0]} and ${names[1]}`
        : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
    insights.push({
      id: 'busiest',
      tone: 'orange',
      text: `${joinedNames} are tied for highest workload (${maxActive} active each).`,
      subtext: `Current status: ${busiestChefs[0].workload}.`,
    });
  }

  insights.push({
    id: 'completion',
    tone: stats.completionRate >= 50 ? 'success' : 'warning',
    text: `Your kitchen has served ${stats.completionRate}% of all orders.`,
    subtext: `${stats.served} served out of ${stats.total} total tickets.`,
  });

  if (insights.length < 4 && dueSoonCount > 0) {
    insights.push({
      id: 'due-soon',
      tone: 'warning',
      text: `${dueSoonCount} ${dueSoonCount === 1 ? 'order is' : 'orders are'} approaching deadline within 36 hours.`,
      subtext: 'Check the queue before closing shift.',
    });
  }

  return insights.slice(0, 4);
}

export function matchesDeadlineFilter(order, deadlineFilter, nowMs = Date.now()) {
  if (!deadlineFilter || deadlineFilter === 'all') return true;
  if (!order.deadline) return false;

  const deadlineDate = new Date(order.deadline);
  if (Number.isNaN(deadlineDate.getTime())) return false;

  const now = new Date(nowMs);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(startOfToday.getTime() + 24 * 60 * 60 * 1000);

  if (deadlineFilter === 'overdue') {
    return isOrderOverdue(order, nowMs);
  }
  if (deadlineFilter === 'today') {
    return deadlineDate >= startOfToday && deadlineDate < endOfToday;
  }
  if (deadlineFilter === 'soon') {
    return isDeadlineSoon(order, 48, nowMs);
  }
  if (deadlineFilter === 'upcoming') {
    return deadlineDate >= endOfToday && order.status !== 'served';
  }

  return true;
}

export function filterOrders(
  orders,
  { searchQuery = '', priority = 'all', chefId = 'all', deadline = 'all', status = 'all' },
  chefsById = {},
  nowMs = Date.now()
) {
  const query = searchQuery.trim().toLowerCase();

  return orders.filter((order) => {
    if (priority !== 'all' && order.priority !== priority) return false;
    if (chefId !== 'all' && order.chefId !== chefId) return false;
    if (status !== 'all' && order.status !== status) return false;
    if (!matchesDeadlineFilter(order, deadline, nowMs)) return false;

    if (query) {
      const chefName = String(chefsById[order.chefId]?.name ?? '').toLowerCase();
      const title = String(order.title ?? '').toLowerCase();
      const description = String(order.description ?? '').toLowerCase();
      const id = String(order.id ?? '').toLowerCase();
      const matchesText =
        title.includes(query) ||
        description.includes(query) ||
        id.includes(query) ||
        chefName.includes(query);
      if (!matchesText) return false;
    }

    return true;
  });
}
