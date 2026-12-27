import { apiFetch } from "../../../../services/api";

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
