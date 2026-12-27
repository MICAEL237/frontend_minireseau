import { apiFetch } from "../../../../services/api";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  message?: string;
  user?: unknown;
}

export function loginUser(values: LoginPayload) {
  return apiFetch<LoginResponse>({
    method: "POST",
    path: "/auth/login",
    body: values,
  });
}
