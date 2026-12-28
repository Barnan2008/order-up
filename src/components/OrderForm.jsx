import { useEffect, useRef, useState } from 'react';
import { AlertCircle, ChefHat, X } from 'lucide-react';
import { ORDER_COLUMNS } from '../data/initialData';
import useFocusTrap from '../hooks/useFocusTrap';
import { getMinDateTimeLocal, toDateTimeLocalValue } from '../utils/dateUtils';
import { hasValidationErrors, validateOrderForm } from '../utils/validation';

const PRIORITY_OPTIONS = [
  { value: 'HIGH', label: 'High Priority' },
  { value: 'MEDIUM', label: 'Medium Priority' },
  { value: 'LOW', label: 'Low Priority' },
];

export default function OrderForm({
  mode = 'create',
  initialOrder = null,
  defaultStatus = 'todo',
  defaultChefId = '',
  chefs,
  onSubmit,
  onClose,
  onOpenAddChef,
}) {
  const isEditing = mode === 'edit' && Boolean(initialOrder);
  const hasNoChefs = chefs.length === 0;

  const [values, setValues] = useState(() =>
    isEditing && initialOrder
      ? {
          title: initialOrder.title || '',
          description: initialOrder.description || '',
          chefId: initialOrder.chefId || chefs[0]?.id || '',
          deadline: toDateTimeLocalValue(initialOrder.deadline),
          priority: initialOrder.priority || 'MEDIUM',
          status: initialOrder.status || 'todo',
          isOutdoorEvent: Boolean(initialOrder.isOutdoorEvent),
          eventDate: initialOrder.eventDate || '',
        }
      : {
          title: '',
          description: '',
          chefId: defaultChefId || chefs[0]?.id || '',
          deadline: toDateTimeLocalValue(),
          priority: 'MEDIUM',
          status: defaultStatus || 'todo',
          isOutdoorEvent: false,
          eventDate: '',
        }
  );
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const titleInputRef = useRef(null);
  const modalRef = useRef(null);

  useFocusTrap(modalRef, true);

  useEffect(() => {
    const focusTimer = window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 50);
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const updateField = (field, value) => {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    if (touched[field]) {
      const nextErrors = validateOrderForm(nextValues, { isEditing });
      setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrors = validateOrderForm(values, { isEditing });
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (submittingRef.current) return;

    const validationErrors = validateOrderForm(values, { isEditing });
    setErrors(validationErrors);
    setTouched({
      title: true,
      description: true,
      chefId: true,
      deadline: true,
      priority: true,
      status: true,
      eventDate: true,
    });

    if (hasValidationErrors(validationErrors)) {
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const parsedDate = new Date(values.deadline);
      onSubmit({
        title: values.title.trim(),
        description: values.description.trim(),
        chefId: values.chefId,
        deadline: parsedDate.toISOString(),
        priority: values.priority,
        status: values.status,
        isOutdoorEvent: Boolean(values.isOutdoorEvent),
        eventDate: values.isOutdoorEvent ? values.eventDate : null,
      });
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-form-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" ref={modalRef}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <span className="panel-icon" aria-hidden="true">
              <ChefHat size={18} />
            </span>
            <div>
              <h2 id="order-form-title" className="modal-title">
                {isEditing ? `Edit Order #${initialOrder.id}` : 'Create New Order'}
              </h2>
              <p className="modal-subtitle">
                {isEditing
                  ? 'Update the kitchen ticket details below.'
                  : 'Fire a new ticket straight to the kitchen board.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close order form"
            style={{ width: 34, height: 34 }}
          >
            <X size={16} />
          </button>
        </div>

        {hasNoChefs ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: 12,
              padding: '20px 12px 8px',
            }}
          >
            <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', maxWidth: 360, lineHeight: 1.55 }}>
              You need at least one chef in your kitchen before you can assign and
              create an order.
            </p>
            <div className="modal-actions" style={{ width: '100%', justifyContent: 'center' }}>
              <button type="button" className="btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary modal-submit-btn"
                onClick={() => {
                  onClose();
                  onOpenAddChef?.();
                }}
              >
                Add First Chef
              </button>
            </div>
          </div>
        ) : (
        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="order-title" className="form-label">
              Order Title <span className="required-mark">*</span>
            </label>
            <input
              ref={titleInputRef}
              id="order-title"
              type="text"
              className={`form-control ${errors.title ? 'has-error' : ''}`}
              placeholder="e.g., Design Main Stage Backdrop"
              value={values.title}
              onChange={(e) => updateField('title', e.target.value)}
              onBlur={() => handleBlur('title')}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'order-title-error' : undefined}
              maxLength={100}
            />
            {errors.title && (
              <span id="order-title-error" className="form-error" role="alert">
                <AlertCircle size={13} aria-hidden="true" />
                {errors.title}
              </span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="order-description" className="form-label">
              Description
            </label>
            <textarea
              id="order-description"
              className={`form-control form-textarea ${
                errors.description ? 'has-error' : ''
              }`}
              placeholder="Add short instructions, deliverables, or links..."
              rows={3}
              value={values.description}
              onChange={(e) => updateField('description', e.target.value)}
              onBlur={() => handleBlur('description')}
              aria-invalid={Boolean(errors.description)}
              maxLength={420}
            />
            {errors.description && (
              <span className="form-error" role="alert">
                <AlertCircle size={13} aria-hidden="true" />
                {errors.description}
              </span>
            )}
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label htmlFor="order-chef" className="form-label">
                Assigned Chef <span className="required-mark">*</span>
              </label>
              <select
                id="order-chef"
                className={`form-control ${errors.chefId ? 'has-error' : ''}`}
                value={values.chefId}
                onChange={(e) => updateField('chefId', e.target.value)}
                onBlur={() => handleBlur('chefId')}
                aria-invalid={Boolean(errors.chefId)}
              >
                <option value="">Select a chef...</option>
                {chefs.map((chef) => (
                  <option key={chef.id} value={chef.id}>
                    {chef.name} — {chef.role}
                  </option>
                ))}
              </select>
              {errors.chefId && (
                <span className="form-error" role="alert">
                  <AlertCircle size={13} aria-hidden="true" />
                  {errors.chefId}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="order-deadline" className="form-label">
                Deadline <span className="required-mark">*</span>
              </label>
              <input
                id="order-deadline"
                type="datetime-local"
                className={`form-control ${errors.deadline ? 'has-error' : ''}`}
                value={values.deadline}
                min={isEditing ? undefined : getMinDateTimeLocal()}
                onChange={(e) => updateField('deadline', e.target.value)}
                onBlur={() => handleBlur('deadline')}
                aria-invalid={Boolean(errors.deadline)}
              />
              {errors.deadline && (
                <span className="form-error" role="alert">
                  <AlertCircle size={13} aria-hidden="true" />
                  {errors.deadline}
                </span>
              )}
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label htmlFor="order-priority" className="form-label">
                Priority <span className="required-mark">*</span>
              </label>
              <select
                id="order-priority"
                className={`form-control ${errors.priority ? 'has-error' : ''}`}
                value={values.priority}
                onChange={(e) => updateField('priority', e.target.value)}
                onBlur={() => handleBlur('priority')}
              >
                {PRIORITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {errors.priority && (
                <span className="form-error" role="alert">
                  <AlertCircle size={13} aria-hidden="true" />
                  {errors.priority}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="order-status" className="form-label">
                {isEditing ? 'Status' : 'Initial Status'}
              </label>
              <select
                id="order-status"
                className={`form-control ${errors.status ? 'has-error' : ''}`}
                value={values.status}
                onChange={(e) => updateField('status', e.target.value)}
                onBlur={() => handleBlur('status')}
              >
                {ORDER_COLUMNS.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.title}
                  </option>
                ))}
              </select>
              {errors.status && (
                <span className="form-error" role="alert">
                  <AlertCircle size={13} aria-hidden="true" />
                  {errors.status}
                </span>
              )}
            </div>
          </div>

          <div className="outdoor-section">
            <label htmlFor="order-outdoor" className="outdoor-checkbox-label">
              <input
                id="order-outdoor"
                type="checkbox"
                className="outdoor-checkbox"
                checked={values.isOutdoorEvent}
                onChange={(e) => {
                  const checked = e.target.checked;
                  const nextValues = {
                    ...values,
                    isOutdoorEvent: checked,
                    eventDate: checked ? values.eventDate : '',
                  };
                  setValues(nextValues);
                  if (!checked) {
                    setErrors((prev) => ({ ...prev, eventDate: undefined }));
                  }
                }}
              />
              <span>Outdoor event (check rain forecast for VIT Vellore)</span>
            </label>

            {values.isOutdoorEvent && (
              <div className="form-field">
                <label htmlFor="order-event-date" className="form-label">
                  Event Date <span className="required-mark">*</span>
                </label>
                <input
                  id="order-event-date"
                  type="date"
                  className={`form-control ${
                    errors.eventDate ? 'has-error' : ''
                  }`}
                  value={values.eventDate}
                  onChange={(e) => updateField('eventDate', e.target.value)}
                  onBlur={() => handleBlur('eventDate')}
                  aria-invalid={Boolean(errors.eventDate)}
                  aria-describedby={
                    errors.eventDate ? 'order-event-date-error' : 'order-event-date-help'
                  }
                />
                <span id="order-event-date-help" className="outdoor-helper-text">
                  Separate from the task deadline. Rain warning triggers at 50% or higher.
                </span>
                {errors.eventDate && (
                  <span
                    id="order-event-date-error"
                    className="form-error"
                    role="alert"
                  >
                    <AlertCircle size={13} aria-hidden="true" />
                    {errors.eventDate}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary modal-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? 'Saving...'
                : isEditing
                ? 'Save Changes'
                : 'Fire Order'}
            </button>
          </div>
        </form>
        )}
      </div>
    </div>
  );
}
