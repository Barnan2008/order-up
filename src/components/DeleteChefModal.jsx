import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Trash2, UserPlus, X } from 'lucide-react';
import useFocusTrap from '../hooks/useFocusTrap';
import CustomSelect from './CustomSelect';

export default function DeleteChefModal({
  chef,
  orderCount,
  servedCount,
  otherChefs,
  onConfirmDelete,
  onCancel,
  onAddAnotherChef,
}) {
  const [reassignToId, setReassignToId] = useState('');
  const [error, setError] = useState('');
  const modalRef = useRef(null);

  useFocusTrap(modalRef, Boolean(chef));

  useEffect(() => {
    if (!chef) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [chef, onCancel]);

  const otherChefOptions = useMemo(
    () => [
      { value: '', label: 'Select a chef...' },
      ...otherChefs.map((c) => ({
        value: c.id,
        label: `${c.name} — ${c.role}`,
      })),
    ],
    [otherChefs]
  );

  if (!chef) return null;

  const hasOrders = orderCount > 0;
  const isBlocked = hasOrders && otherChefs.length === 0;
  const activeCount = Math.max(0, orderCount - servedCount);

  const handleConfirm = () => {
    if (isBlocked) return;
    if (hasOrders && !reassignToId) {
      setError('Please choose another chef to reassign these orders to.');
      return;
    }
    onConfirmDelete(chef.id, hasOrders ? reassignToId : null);
  };

  return (
    <div
      className="modal-backdrop"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-chef-title"
      aria-describedby="delete-chef-desc"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div className="modal-panel modal-panel-sm" ref={modalRef}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <span className="panel-icon danger" aria-hidden="true">
              <Trash2 size={17} />
            </span>
            <div>
              <h2 id="delete-chef-title" className="modal-title">
                {isBlocked ? 'Cannot Delete Chef' : `Delete Chef ${chef.name}?`}
              </h2>
            </div>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onCancel}
            aria-label="Close delete chef dialog"
            style={{ width: 32, height: 32 }}
          >
            <X size={15} />
          </button>
        </div>

        {isBlocked ? (
          <>
            <p id="delete-chef-desc" className="confirm-modal-message">
              <strong>{chef.name}</strong> is the only chef in your kitchen and still
              has{' '}
              <strong>
                {orderCount} {orderCount === 1 ? 'order' : 'orders'}
              </strong>{' '}
              assigned
              {servedCount > 0
                ? ` (${activeCount} active, ${servedCount} served)`
                : ''}
              . Add another chef first so you can reassign those orders before
              deleting.
            </p>
            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={onCancel}>
                Close
              </button>
              <button
                type="button"
                className="btn-primary modal-submit-btn"
                onClick={() => {
                  onCancel();
                  onAddAnotherChef?.();
                }}
              >
                <UserPlus size={14} aria-hidden="true" />
                <span>Add Another Chef</span>
              </button>
            </div>
          </>
        ) : hasOrders ? (
          <>
            <p id="delete-chef-desc" className="confirm-modal-message">
              <strong>{chef.name}</strong> currently has{' '}
              <strong>
                {orderCount} {orderCount === 1 ? 'order' : 'orders'}
              </strong>{' '}
              assigned
              {servedCount > 0
                ? ` (${activeCount} active, ${servedCount} served)`
                : ''}
              . Choose another chef to receive all of them (including served orders)
              before deleting.
            </p>

            <div className="form-field">
              <label className="form-label">
                Reassign orders to <span className="required-mark">*</span>
              </label>
              <CustomSelect
                value={reassignToId}
                options={otherChefOptions}
                onChange={(val) => {
                  setReassignToId(val);
                  if (error) setError('');
                }}
                ariaLabel="Choose chef to reassign orders to"
                isActive={Boolean(reassignToId)}
              />
              {error && (
                <span className="form-error" role="alert">
                  <AlertCircle size={13} aria-hidden="true" />
                  {error}
                </span>
              )}
            </div>

            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={onCancel}>
                Cancel
              </button>
              <button
                type="button"
                className="btn-danger"
                onClick={handleConfirm}
              >
                <Trash2 size={14} aria-hidden="true" />
                <span>Reassign &amp; Delete</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <p id="delete-chef-desc" className="confirm-modal-message">
              Are you sure you want to remove <strong>{chef.name}</strong> from your
              kitchen? No orders are currently assigned to them.
            </p>
            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={onCancel}>
                Cancel
              </button>
              <button
                type="button"
                className="btn-danger"
                onClick={handleConfirm}
                autoFocus
              >
                <Trash2 size={14} aria-hidden="true" />
                <span>Delete Chef</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
