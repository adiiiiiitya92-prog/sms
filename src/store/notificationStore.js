import { create } from 'zustand';
import { mockDb } from '../services/mockDb';

export const useNotificationStore = create((set, get) => ({
  notifications: mockDb.getNotifications(),

  refreshNotifications: () => {
    set({ notifications: mockDb.getNotifications() });
  },

  addNotification: (notificationData) => {
    const notifications = get().notifications;
    const newNotif = {
      id: `notif-${Date.now()}`,
      status: "Sent",
      timestamp: "Just now",
      unread: true,
      ...notificationData
    };

    const updated = [newNotif, ...notifications];
    mockDb.saveNotifications(updated);
    set({ notifications: updated });
    
    // Add activity log
    mockDb.addLog("School Admin", "Published Notification", `Title: "${notificationData.title}" targeted at ${notificationData.target}`, notificationData.schoolId || "greenvalley");
  },

  markAllRead: () => {
    const notifications = get().notifications;
    const updated = notifications.map(n => ({ ...n, unread: false }));
    mockDb.saveNotifications(updated);
    set({ notifications: updated });
  },

  markAsRead: (id) => {
    const notifications = get().notifications;
    const updated = notifications.map(n => n.id === id ? { ...n, unread: false } : n);
    mockDb.saveNotifications(updated);
    set({ notifications: updated });
  },

  getUnreadCount: () => {
    return get().notifications.filter(n => n.unread).length;
  }
}));
