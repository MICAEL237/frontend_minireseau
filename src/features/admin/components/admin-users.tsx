"use client";

import { Trash2, UserRoundX, UsersRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { useUserStore } from "@/stores/user.store";
import {
  listCoiffures,
  listDisponibilites,
  listTousChoix,
  listTousRendezVous,
} from "@/features/coiffures/services/coiffures.service";
import { listPublications } from "@/features/publications/services/publications.service";
import {
  deleteUser,
  getAdminStats,
  getProfileMediaUrl,
} from "@/features/users/services/users.service";
import { deriveActiveUsers } from "../lib/active-users";
import { AdminPageHeader } from "./admin-shell";

export function AdminUsers() {
  const user = useUserStore((state) => state.user);
  const [stats, setStats] = useState<{ users: number; roles: { admins: number; clients: number } } | null>(null);
  const [publications, setPublications] = useState<Awaited<ReturnType<typeof listPublications>>>([]);
  const [rendezVous, setRendezVous] = useState<Awaited<ReturnType<typeof listTousRendezVous>>>([]);
  const [choix, setChoix] = useState<Awaited<ReturnType<typeof listTousChoix>>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [confirmBanId, setConfirmBanId] = useState("");
  const [banningId, setBanningId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [activeRemovedIds, setActiveRemovedIds] = useState<string[]>([]);

  useEffect(() => {
    let active = true;

    Promise.allSettled([
      getAdminStats(),
      listPublications(),
      listTousRendezVous(),
      listTousChoix(),
      listCoiffures(),
      listDisponibilites(),
    ])
      .then(([statsResult, publicationsResult, rendezVousResult, choixResult]) => {
        if (!active) return;
        if (statsResult.status === "fulfilled") setStats(statsResult.value);
        if (publicationsResult.status === "fulfilled") setPublications(publicationsResult.value);
        if (rendezVousResult.status === "fulfilled") setRendezVous(rendezVousResult.value);
        if (choixResult.status === "fulfilled") setChoix(choixResult.value);

        const failed = [statsResult, publicationsResult, rendezVousResult, choixResult]
          .find((result) => result.status === "rejected");
        if (failed?.status === "rejected") {
          setError(failed.reason instanceof Error ? failed.reason.message : "Erreur de chargement.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const activeUsers = useMemo(
    () => deriveActiveUsers({ currentUser: user, publications, rendezVous, choix }),
    [choix, publications, rendezVous, user],
  );

  async function banUser(id: string) {
    setMessage("");
    setError("");
    setBanningId(id);
    try {
      await deleteUser(id);
      setConfirmBanId("");
      setMessage("Utilisateur banni et données associées supprimées.");
      setActiveRemovedIds((current) => [...current, id]);
      setStats((current) =>
        current
          ? {
              ...current,
              users: Math.max(0, current.users - 1),
              roles: {
                ...current.roles,
                clients: Math.max(0, current.roles.clients - 1),
              },
            }
          : current,
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Impossible de bannir cet utilisateur.",
      );
    } finally {
      setBanningId("");
    }
  }

  const visibleUsers = activeUsers.filter(
    (account) => !activeRemovedIds.includes(account.id),
  );

  return (
    <>
      <AdminPageHeader
        eyebrow="Communauté"
        title="Utilisateurs & bannissement"
        description="Comptes identifiés à partir des publications, choix et rendez-vous enregistrés."
        icon={<UsersRound size={26} />}
      />

      {message && <div className="register-alert register-alert-success">{message}</div>}
      {error && <div className="register-alert register-alert-error">{error}</div>}

      <section className="admin-stats" aria-label="Effectifs">
        <article>
          <span className="admin-stat-icon"><UsersRound size={17} /></span>
          <span>Total comptes</span>
          <strong>{stats?.users ?? 0}</strong>
          <small>Inscrits en base</small>
        </article>
        <article>
          <span className="admin-stat-icon"><UserRoundX size={17} /></span>
          <span>Clients</span>
          <strong>{stats?.roles.clients ?? 0}</strong>
          <small>Comptes clients</small>
        </article>
        <article>
          <span className="admin-stat-icon"><UsersRound size={17} /></span>
          <span>Administrateurs</span>
          <strong>{stats?.roles.admins ?? 0}</strong>
          <small>Équipe GigiBeauty</small>
        </article>
        <article>
          <span className="admin-stat-icon"><UserRoundX size={17} /></span>
          <span>Actifs récents</span>
          <strong>{isLoading ? 0 : visibleUsers.length}</strong>
          <small>Avec activité enregistrée</small>
        </article>
      </section>

      <section className="admin-insight-card admin-users-panel">
        <header className="admin-insight-heading">
          <div>
            <span>Activité réelle</span>
            <h2>Comptes actifs</h2>
          </div>
          <UserRoundX size={20} />
        </header>
        <p className="admin-insight-note">
          Le bannissement supprime le compte via <code>DELETE /users/:id</code> et ses données associées.
        </p>

        {isLoading ? (
          <p className="admin-insight-empty">Chargement...</p>
        ) : visibleUsers.length === 0 ? (
          <p className="admin-insight-empty">Aucun compte actif à afficher.</p>
        ) : (
          <ul className="admin-user-list admin-user-list-full">
            {visibleUsers.map((account) => {
              const fullName =
                [account.prenom, account.nom].filter(Boolean).join(" ") ||
                account.email ||
                "Utilisateur";
              const canBan =
                account.role !== "admin" && account.id !== String(user?.id ?? "");

              return (
                <li key={account.id} className="admin-user-row">
                  <div className="admin-user-identity">
                    {account.profil_picture ? (
                      <img
                        src={getProfileMediaUrl(account.profil_picture)}
                        alt=""
                        className="admin-user-avatar"
                      />
                    ) : (
                      <span className="admin-user-avatar" aria-hidden="true">
                        {fullName.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <div>
                      <strong>{fullName}</strong>
                      <small>
                        {account.email ? `${account.email} · ` : ""}
                        {account.role === "admin" ? "Administrateur" : "Client"} · {account.activity} activité(s)
                      </small>
                    </div>
                  </div>
                  {canBan &&
                    (confirmBanId === account.id ? (
                      <div className="admin-ban-confirm">
                        <button
                          type="button"
                          onClick={() => void banUser(account.id)}
                          disabled={banningId === account.id}
                        >
                          {banningId === account.id ? "En cours..." : "Confirmer le ban"}
                        </button>
                        <button type="button" onClick={() => setConfirmBanId("")}>
                          Annuler
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="admin-ban-button"
                        onClick={() => {
                          setConfirmBanId(account.id);
                          setMessage("");
                          setError("");
                        }}
                        aria-label={`Bannir ${fullName}`}
                        title="Bannir cet utilisateur"
                      >
                        <Trash2 size={15} />
                      </button>
                    ))}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
