"use client";

import { useEffect, type ReactNode } from "react";
import { io, type Socket } from "socket.io-client";

import { API_BASE_URL } from "../../services/api";
import type { AppNotification } from "@/features/notifications/services/notifications.service";
import { useNotificationStore } from "@/stores/notification.store";
import { useUserStore } from "@/stores/user.store";
import { NotificationToasts } from "./notification-toasts";

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const user = useUserStore((state) => state.user);
  const userId = user?.id ? String(user.id) : null;

  useEffect(() => {
    if (!useUserStore.getState().user) {
      void useUserStore.getState().loadUser();
    }
  }, []);

  useEffect(() => {
    if (!userId) {
      useNotificationStore.getState().reset();
      return;
    }

    void useNotificationStore.getState().loadNotifications();

    const socket: Socket = io(API_BASE_URL, {
      withCredentials: true,
      transports: ["websocket"],
    });

    socket.on("connect", () => {
      useNotificationStore.getState().setConnected(true);
      void useNotificationStore.getState().loadNotifications();
    });

    socket.on("disconnect", () => {
      useNotificationStore.getState().setConnected(false);
    });

    socket.on("connect_error", () => {
      useNotificationStore.getState().setConnected(false);
    });

    socket.on("notification", (notification: AppNotification) => {
      if (notification && typeof notification.id === "string") {
        useNotificationStore.getState().receiveNotification(notification);
      }
    });

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
      useNotificationStore.getState().setConnected(false);
    };
  }, [userId]);

  return (
    <>
      {children}
      <NotificationToasts />
    </>
  );
}
