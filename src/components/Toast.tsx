import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useMarket } from '../context/MarketContext';

export function Toast() {
  const { toast, dismissToast } = useMarket();

  if (!toast) return null;

  const toneClasses =
    toast.tone === 'error'
      ? 'bg-error text-on-error'
      : toast.tone === 'info'
        ? 'bg-inverse-surface text-inverse-on-surface'
        : 'bg-success text-on-success';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 start-5 z-50 flex items-center gap-3 px-4 py-3 rounded-[12px] shadow-lg transition-transform duration-200 max-w-[calc(100vw-2.5rem)] ${toneClasses}`}
    >
      {toast.tone === 'error' ? (
        <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
      ) : toast.tone === 'info' ? (
        <Info className="w-5 h-5 shrink-0 text-inverse-primary" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
      )}
      <span className="text-[13px] font-semibold leading-5">{toast.message}</span>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="بستن پیام"
        className="opacity-80 hover:opacity-100 transition-opacity p-0.5 cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
