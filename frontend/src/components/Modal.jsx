import { useId, useRef } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap.js';

function Modal({ open, onClose, title, children, footer }) {
  const titleId = useId();
  const closeButtonRef = useRef(null);
  const dialogRef = useRef(null);

  useFocusTrap({
    active: open,
    containerRef: dialogRef,
    initialFocusRef: closeButtonRef,
    onEscape: onClose,
  });

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 h-full w-full bg-stone-900/50 motion-safe:animate-fade-in"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl motion-safe:animate-modal-in dark:bg-stone-800"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="font-heading text-xl font-medium app-heading">
            {title}
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-xl text-stone-700 hover:bg-soft-gray focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:text-stone-200 dark:hover:bg-stone-700"
          >
            ✕
          </button>
        </div>

        <div className="mt-4">{children}</div>

        {footer && <div className="mt-6 flex flex-wrap justify-end gap-3">{footer}</div>}
      </div>
    </div>
  );
}

export default Modal;
