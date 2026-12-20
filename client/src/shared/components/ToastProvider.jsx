import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ToastContext } from '../ToastContext';

const MAX_TOASTS = 3;
const TOAST_DURATION = 5000;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const toastsRef = useRef([]);
  const timersRef = useRef(new Map());
  const nextId = useRef(0);

  const dismiss = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) window.clearTimeout(timer);
    timersRef.current.delete(id);

    const nextToasts = toastsRef.current.filter((toast) => toast.id !== id);
    toastsRef.current = nextToasts;
    setToasts(nextToasts);
  }, []);

  const notify = useCallback((message, type = 'success') => {
    if (typeof message !== 'string' || !message.trim()) {
      throw new TypeError('Las notificaciones requieren un mensaje de texto.');
    }
    if (type !== 'success' && type !== 'error') {
      throw new TypeError(`Tipo de notificación no admitido: ${type}`);
    }

    const toast = { id: nextId.current + 1, message: message.trim(), type };
    nextId.current = toast.id;
    const nextToasts = [...toastsRef.current, toast];

    while (nextToasts.length > MAX_TOASTS) {
      const expiredToast = nextToasts.shift();
      const timer = timersRef.current.get(expiredToast.id);
      if (timer) window.clearTimeout(timer);
      timersRef.current.delete(expiredToast.id);
    }

    toastsRef.current = nextToasts;
    setToasts(nextToasts);
    timersRef.current.set(
      toast.id,
      window.setTimeout(() => dismiss(toast.id), TOAST_DURATION),
    );
  }, [dismiss]);

  useEffect(() => () => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current.clear();
  }, []);

  const contextValue = useMemo(() => ({ notify }), [notify]);

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <div className="toast-viewport">
        {toasts.map((toast) => (
          <div
            className={`toast toast-${toast.type}`}
            key={toast.id}
            role={toast.type === 'error' ? 'alert' : 'status'}
            aria-atomic="true"
          >
            <p>{toast.message}</p>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label={`Cerrar notificación: ${toast.message}`}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
