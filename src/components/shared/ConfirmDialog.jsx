import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Are you sure?",
  description = "This action cannot be undone. Please confirm to proceed.",
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "primary", // "primary" | "danger"
  typeToConfirmText, // String to type for confirmation
}) => {
  const [typedValue, setTypedValue] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (typeToConfirmText && typedValue !== typeToConfirmText) {
      setError(true);
      return;
    }
    onConfirm();
    handleClose();
  };

  const handleClose = () => {
    setTypedValue("");
    setError(false);
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex h-dvh items-start justify-center overflow-y-auto overscroll-contain p-4 py-6 sm:items-center">
      {/* Backdrop */}
      <div 
        onClick={handleClose}
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm animate-fade-in" 
      />

      {/* Modal Dialog */}
      <div className="relative z-10 max-h-full w-full max-w-md overflow-y-auto rounded-radius border border-border bg-white p-6 shadow-hover animate-modal-in space-y-4">
        
        {/* Top Header Row */}
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-2.5">
            {variant === 'danger' && (
              <div className="p-2 bg-red-50 text-danger rounded-full">
                <AlertTriangle size={18} />
              </div>
            )}
            <h3 className="text-base font-heading text-text-primary">{title}</h3>
          </div>
          <button 
            onClick={handleClose}
            className="text-text-muted hover:text-text-primary transition-colors focus:outline-none"
          >
            <X size={18} />
          </button>
        </div>

        {/* Description Body */}
        <p className="text-sm text-text-secondary leading-relaxed">{description}</p>

        {/* Type to Confirm Row */}
        {typeToConfirmText && (
          <div className="space-y-2">
            <label className="text-xs font-semibold text-text-secondary">
              Type <span className="font-mono text-text-primary px-1.5 py-0.5 bg-slate-100 rounded border font-bold">{typeToConfirmText}</span> to confirm:
            </label>
            <input
              type="text"
              value={typedValue}
              onChange={(e) => {
                setTypedValue(e.target.value);
                if (error) setError(false);
              }}
              placeholder="Type exact name here..."
              className={cn(
                "w-full text-sm px-3 py-2 bg-white border rounded-radius-sm focus:outline-none focus:ring-1 transition-all",
                error ? "border-danger focus:ring-danger" : "border-border focus:ring-primary focus:border-primary"
              )}
            />
            {error && (
              <p className="text-xs text-danger font-medium">Text entered does not match confirmation text.</p>
            )}
          </div>
        )}

        {/* Action Buttons Row */}
        <div className="flex items-center justify-end space-x-3 pt-2">
          <button
            onClick={handleClose}
            className="btn-secondary py-2 text-xs"
          >
            {cancelText}
          </button>
          
          <button
            onClick={handleConfirm}
            disabled={typeToConfirmText && typedValue !== typeToConfirmText}
            className={cn(
              "px-4 py-2 rounded-radius-sm text-xs font-semibold text-white transition-all focus:outline-none active:scale-95 disabled:opacity-40 disabled:pointer-events-none",
              variant === 'danger' ? "bg-danger hover:bg-red-600" : "bg-primary hover:bg-primary-light"
            )}
          >
            {confirmText}
          </button>
        </div>

      </div>
    </div>,
    document.body
  );
};

export default ConfirmDialog;
