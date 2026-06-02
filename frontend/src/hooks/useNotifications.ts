import { useNotificationStore } from '../store/notificationStore';
import { useCallback } from 'react';

export const useNotifications = () => {
  const {
    notifications,
    unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
  } = useNotificationStore();

  const notifyInfo = useCallback((title: string, message: string) => {
    addNotification({ title, message, type: 'info' });
  }, [addNotification]);

  const notifySuccess = useCallback((title: string, message: string) => {
    addNotification({ title, message, type: 'success' });
  }, [addNotification]);

  const notifyWarning = useCallback((title: string, message: string) => {
    addNotification({ title, message, type: 'warning' });
  }, [addNotification]);

  const notifyError = useCallback((title: string, message: string) => {
    addNotification({ title, message, type: 'error' });
  }, [addNotification]);

  return {
    notifications,
    unreadCount,
    notifyInfo,
    notifySuccess,
    notifyWarning,
    notifyError,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
  };
};
export default useNotifications;
