import { useEffect, useRef } from 'react';
import { RotateCcw, Trash2, X } from 'lucide-react';
import useFocusTrap from '../hooks/useFocusTrap';

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Delete Order',
  variant = 'danger',
  onConfirm,
  onCancel,
}) {
  const modalRef = useRef(null);
  useFocusTrap(modalRef, isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const isPrimary = variant === 'primary';
  const Icon = isPrimary ? RotateCcw : Trash2;

  return (
    <div
      className="modal-backdrop"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      aria-describedby="confirm-modal-desc"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div className="modal-panel modal-panel-sm" ref={modalRef}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <span
              className={`panel-icon ${isPrimary ? 'gold' : 'danger'}`}
              aria-hidden="true"
            >
              <Icon size={17} />
            </span>
            <div>
              <h2 id="confirm-modal-title" className="modal-title">
                {title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            style={{ width: 32, height: 32 }}
          >
            <X size={15} />
          </button>
        </div>

        <p id="confirm-modal-desc" className="confirm-modal-message">
          {message}
        </p>

        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className={isPrimary ? 'btn-primary modal-submit-btn' : 'btn-danger'}
            onClick={onConfirm}
            autoFocus
          >
            <Icon size={14} aria-hidden="true" />
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
