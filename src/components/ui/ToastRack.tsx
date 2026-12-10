import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useEcoSort } from '../../context/EcoSortContext';

export function ToastRack() {
  const { toasts, dismissToast } = useEcoSort();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0 pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#174D38] text-white border border-[#27845A] shadow-lg"
        >
          <div className="flex items-center gap-2.5 text-sm font-medium">
            {toast.tone === 'success' && (
              <CheckCircle2 className="w-4 h-4 text-[#A9C8A5] shrink-0" />
            )}
            {toast.tone === 'info' && (
              <Info className="w-4 h-4 text-[#A9C8A5] shrink-0" />
            )}
            {(toast.tone === 'warning' || toast.tone === 'error') && (
              <AlertCircle className="w-4 h-4 text-amber-300 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss toast"
            className="p-1 rounded-lg text-white/75 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
