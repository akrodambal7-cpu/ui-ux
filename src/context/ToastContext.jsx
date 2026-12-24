/**
 * ToastContext.jsx — Centralized toast & navbar notifications (TP5 Section 2)
 * Exposes useToast() with success (green), error (red), warning (yellow), info (blue),
 * 3.5s auto-dismiss, close button, and recent notifications list for navbar bell.
 */
import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import {
  CheckCircleIcon,
  AlertTriangleIcon,
  InfoIcon,
  XIcon,
} from '../assets/icons';
import '../styles/Toast.css';

const ToastContext = createContext(null);

const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    type: 'success',
    title: 'Menu de la semaine mis à jour',
    message: 'Couscous aux légumes planifié pour mercredi midi.',
    time: 'Il y a 12 min',
    read: false,
  },
  {
    id: 'notif-2',
    type: 'warning',
    title: 'Alerte de répétition',
    message: 'Rechta apparaît deux fois cette semaine.',
    time: 'Il y a 1 h',
    read: false,
  },
  {
    id: 'notif-3',
    type: 'info',
    title: 'Nouveau membre dans le groupe',
    message: 'Amina Benali a rejoint le foyer Repito.',
    time: 'Hier · 19:40',
    read: true,
  },
  {
    id: 'notif-4',
    type: 'error',
    title: 'Rappel allergène',
    message: 'Vérifiez l’allergène « Fruits à coque » pour Mtewem.',
    time: 'Hier · 14:15',
    read: true,
  },
];

const TOAST_ICONS = {
  success: CheckCircleIcon,
  error: AlertTriangleIcon,
  warning: AlertTriangleIcon,
  info: InfoIcon,
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'info', options = {}) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const duration = options.duration ?? 3500;
      const title = options.title || '';

      setToasts((prev) => [...prev, { id, message, title, type }]);

      if (options.recordNotification !== false) {
        setNotifications((prev) => [
          {
            id,
            type,
            title:
              title ||
              (type === 'success'
                ? 'Succès'
                : type === 'error'
                ? 'Erreur'
                : type === 'warning'
                ? 'Avertissement'
                : 'Information'),
            message,
            time: "À l'instant",
            read: false,
          },
          ...prev.slice(0, 14),
        ]);
      }

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }

      return id;
    },
    [removeToast]
  );

  const toastApi = useMemo(
    () => ({
      show: showToast,
      success: (msg, opts) => showToast(msg, 'success', opts),
      error: (msg, opts) => showToast(msg, 'error', opts),
      warning: (msg, opts) => showToast(msg, 'warning', opts),
      info: (msg, opts) => showToast(msg, 'info', opts),
      remove: removeToast,
      notifications,
      unreadCount: notifications.filter((n) => !n.read).length,
      markAllRead: () =>
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true }))),
      markOneRead: (id) =>
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, read: true } : n))
        ),
    }),
    [showToast, removeToast, notifications]
  );

  return (
    <ToastContext.Provider value={toastApi}>
      {children}

      <div
        className="toast-stack"
        role="region"
        aria-live="polite"
        aria-label="Notifications"
      >
        {toasts.map((t) => {
          const IconCmp = TOAST_ICONS[t.type] || InfoIcon;
          return (
            <div key={t.id} className={`toast-item toast-item--${t.type}`} role="status">
              <span className="toast-icon" aria-hidden="true">
                <IconCmp size={18} />
              </span>
              <div className="toast-body">
                {t.title && <strong className="toast-title">{t.title}</strong>}
                <p className="toast-msg">{t.message}</p>
              </div>
              <button
                type="button"
                className="toast-close"
                onClick={() => removeToast(t.id)}
                aria-label="Fermer la notification"
              >
                <XIcon size={15} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
};
