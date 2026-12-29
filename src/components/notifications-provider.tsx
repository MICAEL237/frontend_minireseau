"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { io, type Socket } from "socket.io-client";

import {
  API_BASE_URL,
  AUTH_SESSION_EXPIRED_EVENT,
  AUTH_TOKEN_REFRESHED_EVENT,
  refreshAccessToken,
} from "../../services/api";
import type { AppNotification } from "@/features/notifications/services/notifications.service";
import { useNotificationStore } from "@/stores/notification.store";
import { useUserStore } from "@/stores/user.store";
import { NotificationToasts } from "./notification-toasts";

// Le access_token expire au bout de 15 minutes : on le renouvelle en amont.
const PROACTIVE_REFRESH_INTERVAL_MS = 12 * 60 * 1000;
const SOCKET_REFRESH_COOLDOWN_MS = 20 * 1000;

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const user = useUserStore((state) => state.user);
  const userId = user?.id ? String(user.id) : null;
  const socketRef = useRef<Socket | null>(null);
  const lastSocketRefreshAttemptRef = useRef(0);

  useEffect(() => {
    if (!useUserStore.getState().user) {
      void useUserStore.getState().loadUser();
    }
  }, []);

  // Rafraîchissement préventif tant qu'un utilisateur est connecté,
  // même sans navigation (tableau de bord laissé ouvert, WebSocket actif).
  useEffect(() => {
    if (!userId) return;

    let lastRefreshAt = Date.now();

    const onTokenRefreshed = () => {
      lastRefreshAt = Date.now();
    };
    window.addEventListener(AUTH_TOKEN_REFRESHED_EVENT, onTokenRefreshed);

    const runProactiveRefresh = () => {
      if (
        document.visibilityState === "visible" &&
        Date.now() - lastRefreshAt >= PROACTIVE_REFRESH_INTERVAL_MS
      ) {
        void refreshAccessToken();
      }
    };

    const interval = window.setInterval(
      runProactiveRefresh,
      PROACTIVE_REFRESH_INTERVAL_MS / 2,
    );

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") runProactiveRefresh();
    };

    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener(AUTH_TOKEN_REFRESHED_EVENT, onTokenRefreshed);
    };
  }, [userId]);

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
    socketRef.current = socket;

    const reconnectWithFreshCookie = () => {
      const active = socketRef.current;
      if (!active) return;
      active.disconnect();
      active.connect();
    };

    socket.on("connect", () => {
      useNotificationStore.getState().setConnected(true);
      void useNotificationStore.getState().loadNotifications();
    });

    socket.on("disconnect", () => {
      useNotificationStore.getState().setConnected(false);
    });

    socket.on("connect_error", () => {
      useNotificationStore.getState().setConnected(false);
      // Le cookie access_token a pu expirer : on tente un refresh puis reconnexion.
      const now = Date.now();
      if (now - lastSocketRefreshAttemptRef.current < SOCKET_REFRESH_COOLDOWN_MS) {
        return;
      }
      lastSocketRefreshAttemptRef.current = now;
      void refreshAccessToken().then((ok) => {
        if (ok && socketRef.current === socket) {
          socket.connect();
        }
      });
    });

    const onTokenRefreshed = () => {
      // Le cookie access_token vient d'être renouvelé : on reconnecte le socket
      // pour que le serveur lise le nouveau jeton lors du handshake.
      reconnectWithFreshCookie();
    };

    const onSessionExpired = () => {
      // Refresh token expiré ou révoqué : on vide l'utilisateur local sans
      // relancer d'appel API (RoleGuard redirige alors vers /auth/login).
      if (!useUserStore.getState().user) return;
      useUserStore.getState().clearUser();
    };

    window.addEventListener(AUTH_TOKEN_REFRESHED_EVENT, onTokenRefreshed);
    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, onSessionExpired);

    socket.on("notification", (notification: AppNotification) => {
      if (notification && typeof notification.id === "string") {
        useNotificationStore.getState().receiveNotification(notification);
      }
    });

    socket.on(
      "rendez_vous:updated",
      (payload: { rendezVousId?: string; userId?: string; status?: string }) => {
        if (payload && typeof payload.rendezVousId === "string") {
          useNotificationStore.getState().receiveRendezVousUpdate({
            rendezVousId: payload.rendezVousId,
            userId: payload.userId,
            status: payload.status,
          });
        }
      },
    );

    return () => {
      window.removeEventListener(AUTH_TOKEN_REFRESHED_EVENT, onTokenRefreshed);
      window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, onSessionExpired);
      socket.removeAllListeners();
      socket.disconnect();
      socketRef.current = null;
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
