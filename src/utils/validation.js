export function validateOrderForm(values, { isEditing = false } = {}) {
  const errors = {};

  const trimmedTitle = (values.title || '').trim();
  if (!trimmedTitle) {
    errors.title = 'Order title is required.';
  } else if (trimmedTitle.length < 3) {
    errors.title = 'Order title must be at least 3 characters.';
  } else if (trimmedTitle.length > 90) {
    errors.title = 'Order title must be 90 characters or fewer.';
  }

  if (values.description && values.description.trim().length > 400) {
    errors.description = 'Description must be 400 characters or fewer.';
  }

  if (!values.chefId || !String(values.chefId).trim()) {
    errors.chefId = 'Please assign a chef to this order.';
  }

  if (!values.priority || !['HIGH', 'MEDIUM', 'LOW'].includes(values.priority)) {
    errors.priority = 'Please select a valid priority level.';
  }

  if (!values.status || !['todo', 'in-progress', 'served'].includes(values.status)) {
    errors.status = 'Please select a valid order status.';
  }

  if (!values.deadline || !String(values.deadline).trim()) {
    errors.deadline = 'Deadline is required.';
  } else {
    const parsed = new Date(values.deadline);
    if (Number.isNaN(parsed.getTime())) {
      errors.deadline = 'Please enter a valid date and time.';
    } else if (!isEditing && parsed.getTime() <= Date.now()) {
      errors.deadline = 'Deadline for a new order must be in the future.';
    }
  }

  if (values.isOutdoorEvent) {
    if (!values.eventDate || !String(values.eventDate).trim()) {
      errors.eventDate = 'Event date is required for outdoor events.';
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(values.eventDate)) {
      errors.eventDate = 'Please select a valid event date.';
    }
  }

  return errors;
}

export function hasValidationErrors(errors) {
  return Object.keys(errors).length > 0;
}
