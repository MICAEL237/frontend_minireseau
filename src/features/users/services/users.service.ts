import { API_BASE_URL, apiFetch, apiFetchRaw } from "../../../../services/api";

export interface UserProfile {
  id?: string | number;
  nom?: string;
  prenom?: string;
  email?: string;
  role?: string;
  profil_picture?: string;
  createAt?: string;
  [key: string]: unknown;
}

export interface CurrentUserResponse {
  user?: UserProfile;
  data?: UserProfile;
  id?: string | number;
  nom?: string;
  prenom?: string;
  email?: string;
  role?: string;
  profil_picture?: string;
}

export interface PasswordUpdatePayload {
  oldPassword: string;
  newPassword: string;
}

export function getCurrentUser() {
  return apiFetch<CurrentUserResponse>({
    method: "GET",
    path: "/users/me",
  });
}

export function updatePassword(payload: PasswordUpdatePayload) {
  return apiFetch<{ message?: string }>({
    method: "PATCH",
    path: "/users/password",
    body: payload,
  });
}

export interface AdminStats {
  users: number;
  publications: number;
  likes: number;
  comments: number;
  roles: {
    admins: number;
    clients: number;
  };
}

export function getProfileMediaUrl(profilPicture: string) {
  if (/^(https?:|data:|blob:)/i.test(profilPicture)) return profilPicture;
  return `${API_BASE_URL}/${profilPicture.replace(/^\/+/, "")}`;
}

export async function getAdminStats() {
  const response = await apiFetchRaw(`${API_BASE_URL}/admin/stats`, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(`Impossible de charger les statistiques (${response.status}).`);
  }

  return response.json() as Promise<AdminStats>;
}

export async function deleteUser(id: string | number) {
  const response = await apiFetchRaw(`${API_BASE_URL}/users/${encodeURIComponent(String(id))}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const message =
      data && typeof data === "object" && "message" in data
        ? String(data.message)
        : "Impossible de supprimer l'utilisateur.";
    throw new Error(message);
  }

  return response.json().catch(() => ({ message: "Utilisateur supprime" })) as Promise<{ message: string }>;
}

export async function updateProfile(values: {
  nom?: string;
  prenom?: string;
  profil_picture?: File;
}) {
  const formData = new FormData();
  if (values.nom !== undefined) formData.append("nom", values.nom);
  if (values.prenom !== undefined) formData.append("prenom", values.prenom);
  if (values.profil_picture) {
    formData.append("profil_picture", values.profil_picture);
  }

  const response = await apiFetchRaw(`${API_BASE_URL}/users/me/profile`, {
    method: "PATCH",
    credentials: "include",
    body: formData,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const message =
      data && typeof data === "object" && "message" in data
        ? String(data.message)
        : "Impossible de modifier le profil.";
    throw new Error(message);
  }

  return response.json() as Promise<UserProfile>;
}
