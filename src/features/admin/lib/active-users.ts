import type { ActivityUser, ChoixCoiffure, RendezVous } from "@/features/coiffures/services/coiffures.service";
import type { Publication } from "@/features/publications/services/publications.service";
import type { UserProfile } from "@/features/users/services/users.service";

export interface ActiveUserRow extends ActivityUser {
  id: string;
  activity: number;
}

interface ActiveUsersInput {
  currentUser?: UserProfile | null;
  publications: Publication[];
  rendezVous: RendezVous[];
  choix: ChoixCoiffure[];
}

export function deriveActiveUsers({
  currentUser,
  publications,
  rendezVous,
  choix,
}: ActiveUsersInput): ActiveUserRow[] {
  const rows = new Map<string, ActiveUserRow>();

  function addUser(candidate?: ActivityUser | null) {
    if (!candidate?.id) return;
    const existing = rows.get(candidate.id);
    rows.set(candidate.id, {
      id: candidate.id,
      nom: candidate.nom ?? existing?.nom ?? "",
      prenom: candidate.prenom ?? existing?.prenom ?? "",
      email: candidate.email ?? existing?.email ?? "",
      role: candidate.role ?? existing?.role ?? "client",
      profil_picture: candidate.profil_picture ?? existing?.profil_picture ?? null,
      activity: (existing?.activity ?? 0) + 1,
    });
  }

  if (currentUser?.id) {
    addUser({
      id: String(currentUser.id),
      nom: typeof currentUser.nom === "string" ? currentUser.nom : undefined,
      prenom: typeof currentUser.prenom === "string" ? currentUser.prenom : undefined,
      email: typeof currentUser.email === "string" ? currentUser.email : undefined,
      role: currentUser.role === "admin" ? "admin" : "client",
      profil_picture:
        typeof currentUser.profil_picture === "string" ? currentUser.profil_picture : undefined,
    });
    const self = rows.get(String(currentUser.id));
    if (self) self.activity -= 1;
  }

  publications.forEach((publication) => addUser(publication.user));
  rendezVous.forEach((appointment) => addUser(appointment.user));
  choix.forEach((item) => addUser(item.user));

  return Array.from(rows.values()).sort(
    (left, right) =>
      right.activity - left.activity ||
      (left.nom ?? "").localeCompare(right.nom ?? ""),
  );
}
