import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

const DURATION = { success: 4000, info: 4000, error: 6000 };
const ICONS = { success: '\u2713', error: '!', info: 'i' };
const TITLES = { success: 'Success', error: 'Something went wrong', info: 'Notice' };

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const counter = useRef(0);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const push = useCallback(
    (type, message, title) => {
      counter.current += 1;
      const id = counter.current;
      setToasts((list) => [...list.slice(-3), { id, type, message, title: title || TITLES[type] }]);
      setTimeout(() => dismiss(id), DURATION[type]);
    },
    [dismiss]
  );

  const api = useMemo(
    () => ({
      success: (message, title) => push('success', message, title),
      error: (message, title) => push('error', message, title),
      info: (message, title) => push('info', message, title),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`} role={t.type === 'error' ? 'alert' : 'status'}>
            <span className="toast-icon" aria-hidden="true">{ICONS[t.type]}</span>
            <div className="toast-body">
              <strong>{t.title}</strong>
              <span>{t.message}</span>
            </div>
            <button className="toast-close" onClick={() => dismiss(t.id)} aria-label="Dismiss notification">&times;</button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
