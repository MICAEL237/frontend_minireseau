import { API_BASE_URL, apiFetchRaw } from "../../../../services/api";

export interface PublicationAuthor {
  id: string;
  nom?: string;
  prenom?: string;
  email?: string;
  role?: "admin" | "client";
  profil_picture?: string | null;
}

export interface PublicationComment {
  id: string;
  content: string;
  createAt: string;
  publicationId: string;
  userId: string;
  user?: PublicationAuthor;
}

export interface LikeStatus {
  liked: boolean;
  count: number;
}

export interface Publication {
  id: string;
  description?: string;
  image?: string;
  mediaType: "image" | "video";
  createAt: string;
  userId: string;
  user?: PublicationAuthor;
  _count?: {
    likes: number;
    comments: number;
  };
}

async function readResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get("content-type");
  const data = contentType?.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
        ? data.message
        : `Erreur HTTP ${response.status}`;
    throw new Error(message);
  }

  return data as T;
}

export function getPublicationMediaUrl(image: string) {
  if (/^(https?:|data:|blob:)/i.test(image)) return image;
  return `${API_BASE_URL}/${image.replace(/^\/+/, "")}`;
}

export function getProfileInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "GB";
}

export async function listPublications() {
  const response = await apiFetchRaw(`${API_BASE_URL}/publications`, {
    credentials: "include",
  });
  return readResponse<Publication[]>(response);
}

export async function getPublication(id: string) {
  const response = await apiFetchRaw(`${API_BASE_URL}/publications/${id}`, {
    credentials: "include",
  });
  return readResponse<Publication>(response);
}

export async function updatePublication(
  id: string,
  description: string,
  media?: File | null,
) {
  const formData = new FormData();
  formData.append("description", description);
  if (media) formData.append("media", media);

  const response = await apiFetchRaw(`${API_BASE_URL}/publications/${id}`, {
    method: "PATCH",
    credentials: "include",
    body: formData,
  });
  return readResponse<Publication>(response);
}

export async function createPublication(description: string, media: File) {
  const formData = new FormData();
  formData.append("description", description);
  formData.append("media", media);

  const response = await apiFetchRaw(`${API_BASE_URL}/publications`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });
  return readResponse<Publication>(response);
}

export async function deletePublication(id: string) {
  const response = await apiFetchRaw(`${API_BASE_URL}/publications/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  return readResponse<{ message: string }>(response);
}

export async function getPublicationLikeStatus(id: string) {
  const response = await apiFetchRaw(`${API_BASE_URL}/publications/${id}/like`, {
    credentials: "include",
  });
  return readResponse<LikeStatus>(response);
}

export async function togglePublicationLike(id: string) {
  const response = await apiFetchRaw(`${API_BASE_URL}/publications/${id}/like`, {
    method: "POST",
    credentials: "include",
  });
  return readResponse<LikeStatus>(response);
}

export async function listPublicationComments(id: string) {
  const response = await apiFetchRaw(`${API_BASE_URL}/publications/${id}/comments`, {
    credentials: "include",
  });
  return readResponse<PublicationComment[]>(response);
}

export async function createPublicationComment(id: string, content: string) {
  const response = await apiFetchRaw(`${API_BASE_URL}/publications/${id}/comments`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
  return readResponse<PublicationComment>(response);
}

export async function updatePublicationComment(commentId: string, content: string) {
  const response = await apiFetchRaw(`${API_BASE_URL}/publications/comments/${commentId}`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
  return readResponse<PublicationComment>(response);
}

export async function deletePublicationComment(commentId: string) {
  const response = await apiFetchRaw(`${API_BASE_URL}/publications/comments/${commentId}`, {
    method: "DELETE",
    credentials: "include",
  });
  return readResponse<{ message: string }>(response);
}
