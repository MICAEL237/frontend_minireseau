"use client";

import {
  Bell,
  CalendarCheck,
  CalendarPlus,
  CheckCheck,
  Megaphone,
  Scissors,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { getNotificationHref, type AppNotification } from "@/features/notifications/services/notifications.service";
import { useNotificationStore } from "@/stores/notification.store";
import { useUserStore } from "@/stores/user.store";

function NotificationIcon({ type }: { type: AppNotification["type"] }) {
  switch (type) {
    case "rendez_vous_cree":
      return <CalendarPlus size={18} />;
    case "rendez_vous_statut":
      return <CalendarCheck size={18} />;
    case "nouvelle_publication":
      return <Megaphone size={18} />;
    case "nouvelle_coiffure":
      return <Scissors size={18} />;
    default:
      return <Bell size={18} />;
  }
}

function formatNotificationDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function NotificationBell() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const user = useUserStore((state) => state.user);

  const notifications = useNotificationStore((state) => state.notifications);
  const unreadCount = useNotificationStore((state) => state.unreadCount);
  const isOpen = useNotificationStore((state) => state.isOpen);
  const isLoading = useNotificationStore((state) => state.isLoading);
  const isConnected = useNotificationStore((state) => state.isConnected);
  const setOpen = useNotificationStore((state) => state.setOpen);
  const toggleOpen = useNotificationStore((state) => state.toggleOpen);
  const markAsRead = useNotificationStore((state) => state.markAsRead);
  const markAllAsRead = useNotificationStore((state) => state.markAllAsRead);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, setOpen]);

  const handleNotificationClick = async (notification: AppNotification) => {
    if (!notification.read) {
      await markAsRead(notification.id);
    }
    setOpen(false);

    const href = getNotificationHref(notification, user?.role);
    router.push(href);

    const hash = href.split("#")[1];
    if (hash) {
      setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
      }, 150);
    }
  };

  return (
    <div className="gb-notification-bell" ref={containerRef}>
      <button
        type="button"
        className={`app-notifications gb-bell-button${unreadCount > 0 ? " gb-bell-button-active" : ""}`}
        onClick={toggleOpen}
        aria-label={
          unreadCount > 0
            ? `Notifications (${unreadCount} non lues)`
            : "Notifications"
        }
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span className="gb-notification-badge" aria-hidden="true">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <section className="gb-notification-dropdown" aria-label="Notifications">
          <header className="gb-notification-dropdown-header">
            <div>
              <strong>Notifications</strong>
              <small className="gb-notification-live">
                <span
                  className={`gb-live-dot${isConnected ? " gb-live-dot-online" : ""}`}
                />
                {isConnected ? "Temps réel actif" : "Reconnexion..."}
              </small>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                className="gb-mark-all-btn"
                onClick={() => void markAllAsRead()}
              >
                <CheckCheck size={14} />
                Tout lire
              </button>
            )}
          </header>

          <div className="gb-notification-list">
            {isLoading && notifications.length === 0 ? (
              <p className="gb-notification-empty">Chargement...</p>
            ) : notifications.length === 0 ? (
              <p className="gb-notification-empty">
                Aucune notification pour le moment.
              </p>
            ) : (
              notifications.map((notification) => (
                <button
                  type="button"
                  key={notification.id}
                  className={`gb-notification-item${notification.read ? "" : " gb-notification-item-unread"}`}
                  onClick={() => void handleNotificationClick(notification)}
                >
                  <span
                    className={`gb-notification-item-icon gb-notif-icon-${notification.type}`}
                  >
                    <NotificationIcon type={notification.type} />
                  </span>
                  <span className="gb-notification-item-content">
                    <strong>{notification.title}</strong>
                    <span className="gb-notification-message">
                      {notification.message}
                    </span>
                    <small>{formatNotificationDate(notification.createAt)}</small>
                  </span>
                  {!notification.read && (
                    <span
                      className="gb-notification-unread-dot"
                      aria-label="Non lu"
                    />
                  )}
                </button>
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
}
