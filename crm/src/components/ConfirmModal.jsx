import { AlertTriangle, X } from 'lucide-react';

export function ConfirmModal({ open, title, message, confirmLabel = 'Delete', onCancel, onConfirm }) {
  if (!open) return null;

  return (
    <div className="backdrop" onClick={onCancel} role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="modal small" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                background: 'var(--red-soft)',
                color: 'var(--red)',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              <AlertTriangle size={17} />
            </div>
            <h2 id="confirm-title" className="modal-title">{title}</h2>
          </div>
          <button type="button" className="btn-icon" onClick={onCancel} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">
          <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)', lineHeight: 1.55 }}>{message}</p>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
