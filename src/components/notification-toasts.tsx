"use client";

import {
  Bell,
  CalendarCheck,
  CalendarPlus,
  Megaphone,
  Scissors,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";

import { getNotificationHref, type AppNotification } from "@/features/notifications/services/notifications.service";
import { useNotificationStore } from "@/stores/notification.store";
import { useUserStore } from "@/stores/user.store";

function ToastIcon({ type }: { type: AppNotification["type"] }) {
  switch (type) {
    case "rendez_vous_cree":
      return <CalendarPlus size={20} />;
    case "rendez_vous_statut":
      return <CalendarCheck size={20} />;
    case "nouvelle_publication":
      return <Megaphone size={20} />;
    case "nouvelle_coiffure":
      return <Scissors size={20} />;
    default:
      return <Bell size={20} />;
  }
}

export function NotificationToasts() {
  const router = useRouter();
  const toasts = useNotificationStore((state) => state.toasts);
  const dismissToast = useNotificationStore((state) => state.dismissToast);
  const markAsRead = useNotificationStore((state) => state.markAsRead);
  const user = useUserStore((state) => state.user);

  const handleOpen = (notification: AppNotification) => {
    dismissToast(notification.id);
    if (!notification.read) {
      void markAsRead(notification.id);
    }

    const href = getNotificationHref(notification, user?.role);
    router.push(href);

    const hash = href.split("#")[1];
    if (hash) {
      setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
      }, 150);
    }
  };

  if (toasts.length === 0) return null;

  return (
    <div className="gb-toast-stack" aria-live="polite" aria-label="Alertes en temps réel">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`gb-toast gb-toast-${toast.type}`}
          role="status"
        >
          <button
            type="button"
            className="gb-toast-main"
            onClick={() => handleOpen(toast)}
          >
            <span className="gb-toast-icon">
              <ToastIcon type={toast.type} />
            </span>
            <span className="gb-toast-copy">
              <strong>{toast.title}</strong>
              <span>{toast.message}</span>
            </span>
          </button>
          <button
            type="button"
            className="gb-toast-close"
            onClick={() => dismissToast(toast.id)}
            aria-label="Fermer la notification"
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
