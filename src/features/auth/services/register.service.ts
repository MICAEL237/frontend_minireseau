import { apiFetch } from "../../../../services/api";

export interface RegisterPayload {
  nom: string;
  prenom?: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  message: string;
}

export function registerUser(formData: FormData) {
  const payload: RegisterPayload = {
    nom: String(formData.get("nom") ?? ""),
    prenom: String(formData.get("prenom") ?? "") || undefined,
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };

  return apiFetch<RegisterResponse>({
    method: "POST",
    path: "/auth/register",
    body: payload,
  });
}
