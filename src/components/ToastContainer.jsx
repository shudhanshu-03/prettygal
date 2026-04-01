import { useToast } from '../context/ToastContext';
import { Check, X, Info, AlertCircle } from 'lucide-react';

const CONFIG = {
  success: { icon: Check,        accent: '#111111', label: 'Success' },
  info:    { icon: Info,         accent: '#4A6FA5', label: 'Info'    },
  error:   { icon: AlertCircle,  accent: '#B94040', label: 'Error'   },
};

function Toast({ id, message, type, leaving }) {
  const { dismiss } = useToast();
  const { icon: Icon, accent } = CONFIG[type] || CONFIG.success;

  return (
    <div
      className={`
        flex items-start gap-3 bg-white shadow-[0_4px_24px_rgba(0,0,0,0.1)]
        pl-0 pr-4 py-4 min-w-[280px] max-w-[360px] overflow-hidden
        transition-all duration-300 ease-out select-none
        ${leaving
          ? 'opacity-0 translate-x-4'
          : 'opacity-100 translate-x-0'}
      `}
      role="alert"
      aria-live="polite"
    >
      {/* Accent bar */}
      <div className="w-1 self-stretch shrink-0 rounded-r" style={{ backgroundColor: accent }} />

      {/* Icon */}
      <div
        className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5"
        style={{ backgroundColor: `${accent}18` }}
      >
        <Icon className="w-3.5 h-3.5" style={{ color: accent }} strokeWidth={2.5} />
      </div>

      {/* Message */}
      <p className="text-[12.5px] font-medium text-gray-800 tracking-wide leading-snug flex-1 pt-0.5">
        {message}
      </p>

      {/* Dismiss */}
      <button
        onClick={() => dismiss(id)}
        className="text-gray-300 hover:text-gray-600 transition-colors shrink-0 mt-0.5"
        aria-label="Dismiss"
      >
        <X className="w-3.5 h-3.5" strokeWidth={2} />
      </button>
    </div>
  );
}

export default function ToastContainer() {
  const { toasts } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-6 right-6 z-[200] flex flex-col gap-3 items-end pointer-events-none"
      aria-label="Notifications"
    >
      {toasts.map(toast => (
        <div key={toast.id} className="pointer-events-auto">
          <Toast {...toast} />
        </div>
      ))}
    </div>
  );
}
