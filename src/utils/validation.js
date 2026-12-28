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

export function validateChefForm(
  values,
  existingChefs = [],
  { editingChefId = null } = {}
) {
  const errors = {};

  const trimmedName = (values.name || '').trim();
  if (!trimmedName) {
    errors.name = 'Chef name is required.';
  } else if (trimmedName.length < 2) {
    errors.name = 'Chef name must be at least 2 characters.';
  } else if (trimmedName.length > 40) {
    errors.name = 'Chef name must be 40 characters or fewer.';
  } else {
    const lowerName = trimmedName.toLowerCase();
    const isDuplicate = existingChefs.some(
      (chef) =>
        chef.id !== editingChefId &&
        String(chef.name || '').trim().toLowerCase() === lowerName
    );
    if (isDuplicate) {
      errors.name = 'A chef with this name already exists.';
    }
  }

  const trimmedRole = (values.role || '').trim();
  if (!trimmedRole) {
    errors.role = 'Role is required.';
  } else if (trimmedRole.length < 2) {
    errors.role = 'Role must be at least 2 characters.';
  } else if (trimmedRole.length > 48) {
    errors.role = 'Role must be 48 characters or fewer.';
  }

  return errors;
}
