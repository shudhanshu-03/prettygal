import { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';

const ToastContext = createContext(null);

let _toastId = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const dismiss = useCallback((id) => {
    setToasts(prev => prev.map(t => t.id === id ? { ...t, leaving: true } : t));
    // Remove from DOM after exit animation (300ms)
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
      clearTimeout(timers.current[id]);
      delete timers.current[id];
    }, 320);
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    const id = ++_toastId;
    setToasts(prev => [...prev, { id, message, type, leaving: false }]);

    // Auto-dismiss after 3 seconds
    timers.current[id] = setTimeout(() => dismiss(id), 3000);
  }, [dismiss]);

  // Listen for cross-module toast requests (e.g. from AuthContext)
  useEffect(() => {
    const handler = (e) => {
      const { message, type = 'success' } = e.detail || {};
      if (message) showToast(message, type);
    };
    window.addEventListener('pg:toast', handler);
    return () => window.removeEventListener('pg:toast', handler);
  }, [showToast]);

  return (
    <ToastContext.Provider value={{ showToast, toasts, dismiss }}>
      {children}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}

