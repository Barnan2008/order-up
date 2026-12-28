export function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function formatHeaderDate(date = new Date()) {
  return date.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function isOrderOverdue(order, nowMs = Date.now()) {
  if (!order || order.status === 'served' || !order.deadline) return false;
  const deadline = new Date(order.deadline);
  if (Number.isNaN(deadline.getTime())) return false;
  return deadline.getTime() < nowMs;
}

export function isDeadlineSoon(order, withinHours = 36, nowMs = Date.now()) {
  if (!order || order.status === 'served' || !order.deadline) return false;
  const deadline = new Date(order.deadline);
  if (Number.isNaN(deadline.getTime())) return false;
  const diffMs = deadline.getTime() - nowMs;
  return diffMs >= 0 && diffMs <= withinHours * 60 * 60 * 1000;
}

export function formatDeadline(isoString, nowMs = Date.now()) {
  if (!isoString) return 'No deadline';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Invalid date';

  const now = new Date(nowMs);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((startOfTarget - startOfToday) / (1000 * 60 * 60 * 24));

  const timePart = date.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  });

  if (diffDays === 0) return `Today, ${timePart}`;
  if (diffDays === 1) return `Tomorrow, ${timePart}`;
  if (diffDays === -1) return `Yesterday, ${timePart}`;

  const datePart = date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
  return `${datePart}, ${timePart}`;
}

export function toDateTimeLocalValue(isoString) {
  const date = isoString ? new Date(isoString) : new Date(Date.now() + 24 * 60 * 60 * 1000);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function getMinDateTimeLocal() {
  return toDateTimeLocalValue(new Date(Date.now() + 5 * 60 * 1000).toISOString());
}

