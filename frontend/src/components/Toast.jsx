const toneClasses = {
  success:
    'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100',
  error:
    'border-red-200 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-100',
  info: 'border-stone-200 bg-white text-stone-800 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100',
};

const toneIcons = {
  success: '✓',
  error: '!',
  info: 'i',
};

function Toast({ toasts, onDismiss }) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-3 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const tone = toneClasses[toast.type] || toneClasses.info;

        return (
          <div
            key={toast.id}
            role="status"
            className={[
              'pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg motion-safe:animate-toast-in',
              tone,
            ].join(' ')}
          >
            <span aria-hidden="true" className="mt-0.5 font-semibold">
              {toneIcons[toast.type] || toneIcons.info}
            </span>
            <p className="flex-1 break-words">{toast.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-base hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:hover:bg-white/10"
            >
              ✕
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default Toast;
