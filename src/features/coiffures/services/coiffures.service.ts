import { API_BASE_URL, apiFetchRaw } from "../../../../services/api";

export interface Coiffure {
  id: string;
  nom?: string;
  prix: number;
  images: string[];
  createAt?: string;
}

export interface ActivityUser {
  id: string;
  nom?: string;
  prenom?: string;
  email?: string;
  role?: "admin" | "client";
  profil_picture?: string | null;
  createAt?: string;
}

export interface Creneau {
  id: string;
  dateId?: string;
  date?: string;
  heureDebut: string;
  heureFin: string;
  reservationId?: string | null;
  reservations?: unknown[];
  reserve?: boolean;
  disponible?: boolean;
}

export interface SalonLieuDetails {
  nom: string;
  adresse: string;
  libelleComplet: string;
  latitude?: number;
  longitude?: number;
  mapUrl: string;
}

export interface Disponibilite {
  id: string;
  date: string;
  creneaux: Creneau[];
}

export type RendezVousStatus = "valide" | "confirmer" | "refuser";

export interface RendezVous {
  id: string;
  dateId: string;
  creneauId: string;
  choixId?: string | null;
  lieu?: string | null;
  lieuDetails?: SalonLieuDetails;
  status?: RendezVousStatus;
  commentaire?: string | null;
  date?: Disponibilite;
  creneau?: Creneau;
  choix?: ChoixCoiffure | null;
  user?: ActivityUser;
  createAt?: string;
}

export interface ChoixCoiffure {
  id: string;
  coiffureId: string;
  prixPropose: number;
  coiffure?: Coiffure;
  user?: ActivityUser;
  createAt?: string;
}

async function readJson<T>(response: Response): Promise<T> {
  const contentType = response.headers.get("content-type");
  const data = contentType?.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const firstIssue =
      typeof data === "object" &&
      data !== null &&
      "errors" in data &&
      Array.isArray(data.errors) &&
      data.errors[0] &&
      typeof data.errors[0] === "object" &&
      "message" in data.errors[0] &&
      typeof data.errors[0].message === "string"
        ? data.errors[0].message
        : undefined;
    const message =
      firstIssue ??
      (typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
        ? data.message
        : `Erreur HTTP ${response.status}`);
    throw new Error(message);
  }

  return data as T;
}

export function getCoiffureImageUrl(path: string) {
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  return `${API_BASE_URL}/${path.replace(/^\/+/, "")}`;
}

export async function listPublicCoiffures() {
  const response = await apiFetchRaw(`${API_BASE_URL}/public/coiffures`);
  return readJson<Coiffure[]>(response);
}

export async function getPublicCoiffure(id: string) {
  const response = await apiFetchRaw(
    `${API_BASE_URL}/public/coiffures/${encodeURIComponent(id)}`,
    { credentials: "omit" },
  );
  const data = await readJson<
    Coiffure | { coiffure?: Coiffure; data?: Coiffure }
  >(response);

  if (data && typeof data === "object" && !("id" in data)) {
    return data.coiffure ?? data.data ?? (data as Coiffure);
  }
  return data as Coiffure;
}

export async function listCoiffures() {
  const response = await apiFetchRaw(`${API_BASE_URL}/coiffures`, {
    credentials: "include",
  });
  return readJson<Coiffure[]>(response);
}

export async function getCoiffure(id: string) {
  const response = await apiFetchRaw(`${API_BASE_URL}/coiffures/${id}`, {
    credentials: "include",
  });
  return readJson<Coiffure>(response);
}

export async function createCoiffure(nom: string, prix: number, images: File[]) {
  const formData = new FormData();
  if (nom) formData.append("nom", nom);
  formData.append("prix", String(prix));
  images.forEach((image) => formData.append("images", image));

  const response = await apiFetchRaw(`${API_BASE_URL}/coiffures`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });
  return readJson<Coiffure>(response);
}

export async function updateCoiffure(
  id: string,
  values: { nom?: string; prix?: number; images?: File[] },
) {
  const formData = new FormData();
  if (values.nom !== undefined) formData.append("nom", values.nom);
  if (values.prix !== undefined) formData.append("prix", String(values.prix));
  values.images?.forEach((image) => formData.append("images", image));

  const response = await apiFetchRaw(`${API_BASE_URL}/coiffures/${id}`, {
    method: "PATCH",
    credentials: "include",
    body: formData,
  });
  return readJson<Coiffure>(response);
}

export async function deleteCoiffure(id: string) {
  const response = await apiFetchRaw(`${API_BASE_URL}/coiffures/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  return readJson<{ message: string }>(response);
}

export async function listDisponibilites() {
  const response = await apiFetchRaw(`${API_BASE_URL}/coiffures/disponibilites`, {
    credentials: "include",
  });
  return readJson<Disponibilite[]>(response);
}

export async function createDisponibilite(date: string) {
  const response = await apiFetchRaw(`${API_BASE_URL}/coiffures/disponibilites`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ date }),
  });
  return readJson<Disponibilite>(response);
}

export async function deleteDisponibilite(id: string) {
  const response = await apiFetchRaw(`${API_BASE_URL}/coiffures/disponibilites/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  return readJson<{ message: string }>(response);
}

export async function createCreneau(
  dateId: string,
  heureDebut: string,
  heureFin: string,
) {
  const response = await apiFetchRaw(
    `${API_BASE_URL}/coiffures/disponibilites/${dateId}/creneaux`,
    {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ heureDebut, heureFin }),
    },
  );
  return readJson<Creneau>(response);
}

export async function deleteCreneau(id: string) {
  const response = await apiFetchRaw(`${API_BASE_URL}/coiffures/creneaux/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  return readJson<{ message: string }>(response);
}

export async function listCreneauxByDate(date: string) {
  const response = await apiFetchRaw(
    `${API_BASE_URL}/coiffures/creneaux/date/${encodeURIComponent(date)}`,
    { credentials: "include" },
  );
  return readJson<Creneau[]>(response);
}

export async function createRendezVous(
  dateId: string,
  creneauId: string,
  choixId?: string,
  lieu?: string,
) {
  const response = await apiFetchRaw(`${API_BASE_URL}/coiffures/rendez-vous`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      dateId,
      creneauId,
      ...(choixId ? { choixId } : {}),
      ...(lieu ? { lieu } : {}),
    }),
  });
  return readJson<RendezVous>(response);
}

export async function attachRendezVousChoix(
  rendezVousId: string,
  coiffureId: string,
  prixPropose: number,
) {
  const response = await apiFetchRaw(
    `${API_BASE_URL}/coiffures/rendez-vous/${encodeURIComponent(rendezVousId)}/choix`,
    {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ coiffureId, prixPropose }),
    },
  );
  return readJson<RendezVous>(response);
}

export async function createChoix(coiffureId: string, prixPropose: number) {
  const response = await apiFetchRaw(`${API_BASE_URL}/coiffures/choix`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ coiffureId, prixPropose }),
  });
  return readJson<ChoixCoiffure>(response);
}

export async function listMesChoix() {
  const response = await apiFetchRaw(`${API_BASE_URL}/coiffures/choix/me`, {
    credentials: "include",
  });
  return readJson<ChoixCoiffure[]>(response);
}

export async function getChoix(id: string) {
  const response = await apiFetchRaw(`${API_BASE_URL}/coiffures/choix/${id}`, {
    credentials: "include",
  });
  return readJson<ChoixCoiffure>(response);
}

export async function listTousChoix() {
  const response = await apiFetchRaw(`${API_BASE_URL}/coiffures/choix`, {
    credentials: "include",
  });
  return readJson<ChoixCoiffure[]>(response);
}

export async function listMesRendezVous() {
  const response = await apiFetchRaw(`${API_BASE_URL}/coiffures/rendez-vous/me`, {
    credentials: "include",
  });
  return readJson<RendezVous[]>(response);
}

export async function listTousRendezVous() {
  const response = await apiFetchRaw(`${API_BASE_URL}/coiffures/rendez-vous`, {
    credentials: "include",
  });
  return readJson<RendezVous[]>(response);
}

export async function getRendezVousById(id: string) {
  const response = await apiFetchRaw(
    `${API_BASE_URL}/coiffures/rendez-vous/${encodeURIComponent(id)}`,
    { credentials: "include" },
  );
  return readJson<RendezVous>(response);
}

export async function updateRendezVousStatus(
  id: string,
  status: RendezVousStatus,
  commentaire?: string,
) {
  const response = await apiFetchRaw(
    `${API_BASE_URL}/coiffures/rendez-vous/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, ...(commentaire !== undefined ? { commentaire } : {}) }),
    },
  );
  return readJson<RendezVous>(response);
}
