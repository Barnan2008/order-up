import { useEffect, useRef, useState } from 'react';
import { AlertCircle, UserPlus, Users, X } from 'lucide-react';
import useFocusTrap from '../hooks/useFocusTrap';
import { hasValidationErrors, validateChefForm } from '../utils/validation';

export default function ChefForm({
  mode = 'create',
  initialChef = null,
  existingChefs = [],
  onSubmit,
  onClose,
}) {
  const isEditing = mode === 'edit' && Boolean(initialChef);

  const [values, setValues] = useState(() =>
    isEditing && initialChef
      ? {
          name: initialChef.name || '',
          role: initialChef.role || '',
        }
      : {
          name: '',
          role: '',
        }
  );
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const nameInputRef = useRef(null);
  const modalRef = useRef(null);

  useFocusTrap(modalRef, true);

  useEffect(() => {
    const focusTimer = window.setTimeout(() => {
      nameInputRef.current?.focus();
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

  const validate = (nextValues) =>
    validateChefForm(nextValues, existingChefs, {
      editingChefId: isEditing ? initialChef.id : null,
    });

  const updateField = (field, value) => {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    if (touched[field]) {
      const nextErrors = validate(nextValues);
      setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrors = validate(values);
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (submittingRef.current) return;

    const validationErrors = validate(values);
    setErrors(validationErrors);
    setTouched({ name: true, role: true });

    if (hasValidationErrors(validationErrors)) {
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      onSubmit({
        name: values.name.trim(),
        role: values.role.trim(),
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
      aria-labelledby="chef-form-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal-panel modal-panel-sm" ref={modalRef}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <span className="panel-icon" aria-hidden="true">
              {isEditing ? <Users size={18} /> : <UserPlus size={18} />}
            </span>
            <div>
              <h2 id="chef-form-title" className="modal-title">
                {isEditing ? `Edit Chef ${initialChef.name}` : 'Add New Chef'}
              </h2>
              <p className="modal-subtitle">
                {isEditing
                  ? 'Update name or role. Assigned orders stay linked.'
                  : 'Add a team member to assign kitchen tickets.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close chef form"
            style={{ width: 34, height: 34 }}
          >
            <X size={16} />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="chef-name" className="form-label">
              Chef Name <span className="required-mark">*</span>
            </label>
            <input
              ref={nameInputRef}
              id="chef-name"
              type="text"
              className={`form-control ${errors.name ? 'has-error' : ''}`}
              placeholder="e.g., Priya Nair"
              value={values.name}
              onChange={(e) => updateField('name', e.target.value)}
              onBlur={() => handleBlur('name')}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'chef-name-error' : undefined}
              maxLength={44}
            />
            {errors.name && (
              <span id="chef-name-error" className="form-error" role="alert">
                <AlertCircle size={13} aria-hidden="true" />
                {errors.name}
              </span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="chef-role" className="form-label">
              Role <span className="required-mark">*</span>
            </label>
            <input
              id="chef-role"
              type="text"
              className={`form-control ${errors.role ? 'has-error' : ''}`}
              placeholder="e.g., Backend & API Lead"
              value={values.role}
              onChange={(e) => updateField('role', e.target.value)}
              onBlur={() => handleBlur('role')}
              aria-invalid={Boolean(errors.role)}
              aria-describedby={errors.role ? 'chef-role-error' : undefined}
              maxLength={52}
            />
            {errors.role && (
              <span id="chef-role-error" className="form-error" role="alert">
                <AlertCircle size={13} aria-hidden="true" />
                {errors.role}
              </span>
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
                : 'Add Chef'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
