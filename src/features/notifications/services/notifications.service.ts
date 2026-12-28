import { apiFetch } from "../../../../services/api";

export type NotificationType =
  | "rendez_vous_cree"
  | "rendez_vous_statut"
  | "nouvelle_publication"
  | "nouvelle_coiffure";

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: {
    rendezVousId?: string;
    publicationId?: string;
    coiffureId?: string;
    status?: "valide" | "confirmer" | "refuser";
    link?: string;
    [key: string]: unknown;
  } | null;
  read: boolean;
  createAt: string;
  userId: string;
}

export interface NotificationsListResponse {
  notifications: AppNotification[];
  unreadCount: number;
}

export function listNotifications() {
  return apiFetch<NotificationsListResponse>({
    method: "GET",
    path: "/notifications",
  });
}

export function markNotificationAsRead(id: string) {
  return apiFetch<AppNotification>({
    method: "PATCH",
    path: `/notifications/${encodeURIComponent(id)}/read`,
  });
}

export function markAllNotificationsAsRead() {
  return apiFetch<{ message: string; count: number }>({
    method: "PATCH",
    path: "/notifications/read-all",
  });
}

export function getNotificationHref(
  notification: Pick<AppNotification, "type" | "data">,
  role?: string,
): string {
  if (notification.type === "nouvelle_publication") {
    return role?.toLowerCase() === "admin"
      ? "/admin/publications"
      : "/users/publications";
  }

  return notification.data?.link || "/";
}
