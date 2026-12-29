export type HttpMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "PATCH"
  | "DELETE";

export type QueryParams = Record<
  string,
  string | number | boolean | null | undefined
>;

export interface ApiRequestOptions
  extends Omit<RequestInit, "body" | "headers" | "method"> {
  method?: HttpMethod;
  path: string;
  body?: unknown;
  headers?: HeadersInit;
  params?: QueryParams;
  skipAuthRefresh?: boolean;
}

export interface ApiFetchInit extends RequestInit {
  skipAuthRefresh?: boolean;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly data: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "https://gigibeauty.hostless.app/"
).replace(/\/+$/, "");

const PUBLIC_AUTH_PATHS = new Set([
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
]);

export const AUTH_TOKEN_REFRESHED_EVENT = "gigibeauty:token-refreshed";
export const AUTH_SESSION_EXPIRED_EVENT = "gigibeauty:session-expired";

let refreshPromise: Promise<boolean> | null = null;
let lastRefreshFailureAt = 0;

function isPublicAuthUrl(url: string): boolean {
  try {
    const pathname = new URL(url).pathname;
    return PUBLIC_AUTH_PATHS.has(pathname);
  } catch {
    return Array.from(PUBLIC_AUTH_PATHS).some((p) => url.includes(p));
  }
}

async function performTokenRefresh(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (response.ok) {
      lastRefreshFailureAt = 0;
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent(AUTH_TOKEN_REFRESHED_EVENT));
      }
      return true;
    }

    // 401/403 = refresh token invalide ou expiré : on notifie l'application
    // (pas sur une simple panne réseau, et au plus une fois toutes les 10 s
    // pour éviter toute boucle de requêtes simultanées).
    if (response.status === 401 || response.status === 403) {
      const now = Date.now();
      const shouldNotify = now - lastRefreshFailureAt > 10_000;
      lastRefreshFailureAt = now;
      if (shouldNotify && typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent(AUTH_SESSION_EXPIRED_EVENT));
      }
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Rafraîchit le access_token via le cookie refresh_token (POST /auth/refresh).
 * Toutes les requêtes simultanées partagent une seule promesse (single-flight).
 */
export function refreshAccessToken(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);

  if (!refreshPromise) {
    refreshPromise = performTokenRefresh().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

/**
 * Wrapper fetch avec gestion automatique du refresh token :
 * sur une réponse 401 d'une route protégée, appelle /auth/refresh puis rejoue
 * la requête une seule fois avec les nouveaux cookies.
 */
export async function apiFetchRaw(
  input: string | URL,
  init: ApiFetchInit = {},
): Promise<Response> {
  const { skipAuthRefresh = false, ...fetchInit } = init;
  const url = typeof input === "string" ? input : input.toString();

  const canAttemptRefresh =
    typeof window !== "undefined" &&
    !skipAuthRefresh &&
    (url.startsWith(`${API_BASE_URL}/`) || url === API_BASE_URL) &&
    !isPublicAuthUrl(url);

  const executeRequest = () =>
    fetch(input, {
      ...fetchInit,
      credentials: fetchInit.credentials ?? "include",
    });

  let response = await executeRequest();

  if (response.status === 401 && canAttemptRefresh) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      response = await executeRequest();
    }
  }

  return response;
}

function buildUrl(path: string, params?: QueryParams): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${API_BASE_URL}${normalizedPath}`);

  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value !== null && value !== undefined) {
      url.searchParams.set(key, String(value));
    }
  });

  return url.toString();
}

/**
 * Central API call used for endpoints such as:
 * apiFetch({ method: "POST", path: "/auth/login", body: { email, password } })
 * apiFetch({ method: "POST", path: "/auth/register", body: userData })
 */
export async function apiFetch<TResponse = unknown>({
  method = "GET",
  path,
  body,
  headers,
  params,
  skipAuthRefresh,
  ...fetchOptions
}: ApiRequestOptions): Promise<TResponse> {
  const requestHeaders = new Headers(headers);

  if (body !== undefined && !(body instanceof FormData)) {
    requestHeaders.set("Content-Type", "application/json");
  }

  const response = await apiFetchRaw(buildUrl(path, params), {
    ...fetchOptions,
    method,
    headers: requestHeaders,
    credentials: "include",
    skipAuthRefresh,
    body:
      body === undefined
        ? undefined
        : body instanceof FormData
          ? body
          : JSON.stringify(body),
  });

  const contentType = response.headers.get("content-type");
  const data =
    contentType?.includes("application/json")
      ? await response.json()
      : await response.text();

  if (!response.ok) {
    const message =
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
        ? data.message
        : `API request failed with status ${response.status}`;

    throw new ApiError(message, response.status, data);
  }

  return data as TResponse;
}

export const getLastRefreshFailureAt = () => lastRefreshFailureAt;
