import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';

const TOAST_ICONS = {
  success: CheckCircle2,
  warning: AlertTriangle,
  info: Info,
};

export default function Toast({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container" role="status" aria-live="polite">
      {toasts.map((toast) => {
        const Icon = TOAST_ICONS[toast.type] || Info;
        return (
          <div key={toast.id} className={`toast ${toast.type || 'info'}`}>
            <span className="toast-icon" aria-hidden="true">
              <Icon size={17} strokeWidth={2.3} />
            </span>
            <span className="toast-message">{toast.message}</span>
            <button
              type="button"
              className="toast-close"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
            >
              <X size={15} />
            </button>
            <span className="toast-progress" aria-hidden="true" />
          </div>
        );
      })}
    </div>
  );
}
