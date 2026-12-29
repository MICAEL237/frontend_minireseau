import { create } from "zustand";

import {
  listNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  type AppNotification,
} from "@/features/notifications/services/notifications.service";

const toastTimers = new Map<string, ReturnType<typeof setTimeout>>();

const clearAllToastTimers = () => {
  for (const timer of toastTimers.values()) {
    clearTimeout(timer);
  }
  toastTimers.clear();
};

export interface RendezVousRealtimeUpdate {
  rendezVousId: string;
  userId?: string;
  status?: string;
  receivedAt: number;
}

interface NotificationStore {
  notifications: AppNotification[];
  unreadCount: number;
  toasts: AppNotification[];
  lastReceived: AppNotification | null;
  lastRendezVousUpdate: RendezVousRealtimeUpdate | null;
  isOpen: boolean;
  isLoading: boolean;
  isConnected: boolean;

  setOpen: (open: boolean) => void;
  toggleOpen: () => void;
  setConnected: (connected: boolean) => void;
  loadNotifications: () => Promise<void>;
  receiveNotification: (notification: AppNotification) => void;
  receiveRendezVousUpdate: (payload: Omit<RendezVousRealtimeUpdate, "receivedAt">) => void;
  dismissToast: (id: string) => void;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  reset: () => void;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  toasts: [],
  lastReceived: null,
  lastRendezVousUpdate: null,
  isOpen: false,
  isLoading: false,
  isConnected: false,

  setOpen: (open) => set({ isOpen: open }),
  toggleOpen: () => set((state) => ({ isOpen: !state.isOpen })),
  setConnected: (connected) => set({ isConnected: connected }),

  loadNotifications: async () => {
    set({ isLoading: true });
    try {
      const response = await listNotifications();
      set({
        notifications: response.notifications ?? [],
        unreadCount: response.unreadCount ?? 0,
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  receiveNotification: (notification) => {
    const state = get();
    if (state.notifications.some((item) => item.id === notification.id)) {
      return;
    }

    const notifications = [notification, ...state.notifications].slice(0, 50);
    const unreadCount = notification.read
      ? state.unreadCount
      : state.unreadCount + 1;
    const toasts = [...state.toasts, notification].slice(-4);
    const activeToastIds = new Set(toasts.map((toast) => toast.id));

    for (const [id, timer] of toastTimers) {
      if (!activeToastIds.has(id)) {
        clearTimeout(timer);
        toastTimers.delete(id);
      }
    }

    const timer = setTimeout(() => {
      get().dismissToast(notification.id);
    }, 6500);
    toastTimers.set(notification.id, timer);

    set({
      notifications,
      unreadCount,
      toasts,
      lastReceived: notification,
    });
  },

  receiveRendezVousUpdate: (payload) => {
    if (!payload || typeof payload.rendezVousId !== "string") return;
    set({
      lastRendezVousUpdate: {
        ...payload,
        receivedAt: Date.now(),
      },
    });
  },

  dismissToast: (id) => {
    const timer = toastTimers.get(id);
    if (timer) {
      clearTimeout(timer);
      toastTimers.delete(id);
    }
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }));
  },

  markAsRead: async (id) => {
    const state = get();
    const target = state.notifications.find((item) => item.id === id);
    if (!target || target.read) return;

    set({
      notifications: state.notifications.map((item) =>
        item.id === id ? { ...item, read: true } : item,
      ),
      unreadCount: Math.max(0, state.unreadCount - 1),
    });

    try {
      await markNotificationAsRead(id);
    } catch {
      await get().loadNotifications();
    }
  },

  markAllAsRead: async () => {
    const previous = get();
    set({
      notifications: previous.notifications.map((item) => ({
        ...item,
        read: true,
      })),
      unreadCount: 0,
    });

    try {
      await markAllNotificationsAsRead();
    } catch {
      await get().loadNotifications();
    }
  },

  reset: () => {
    clearAllToastTimers();
    set({
      notifications: [],
      unreadCount: 0,
      toasts: [],
      lastReceived: null,
      lastRendezVousUpdate: null,
      isOpen: false,
      isLoading: false,
      isConnected: false,
    });
  },
}));
