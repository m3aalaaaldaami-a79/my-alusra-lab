import { useEffect } from 'react';

interface ToastBannerProps {
  message: string | null;
}

export function ToastBanner({ message }: ToastBannerProps) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="noprint fixed bottom-5 left-1/2 -translate-x-1/2 z-40 px-5 py-2.5 rounded-xl bg-teal-800 dark:bg-teal-700 text-white text-sm font-semibold shadow-xl max-w-[90vw] text-center border border-teal-600/40"
    >
      {message}
    </div>
  );
}

interface ConfirmDialogProps {
  message: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ message, onConfirm, onCancel }: ConfirmDialogProps) {
  useEffect(() => {
    if (!message) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [message, onCancel]);

  if (!message) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="noprint fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 p-5 shadow-2xl border border-slate-200 dark:border-slate-700">
        <p className="text-sm sm:text-base font-semibold mb-5 leading-relaxed">{message}</p>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg text-sm font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-rose-600 text-white hover:bg-rose-700 shadow-xs"
          >
            تأكيد
          </button>
        </div>
      </div>
    </div>
  );
}
