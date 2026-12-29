"use client";

import {
  CalendarCheck,
  CalendarDays,
  FilePenLine,
  Heart,
  MessageCircle,
  RefreshCw,
  Scissors,
  Sparkles,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { useUserStore } from "@/stores/user.store";
import {
  listCoiffures,
  listDisponibilites,
  listTousChoix,
  listTousRendezVous,
} from "@/features/coiffures/services/coiffures.service";
import {
  getPublicationMediaUrl,
  listPublications,
  type Publication,
} from "@/features/publications/services/publications.service";
import { getAdminStats, type AdminStats } from "@/features/users/services/users.service";

const quickAccess = [
  { label: "Publications", description: "Créer, modifier, supprimer", href: "/admin/publications", icon: FilePenLine },
  { label: "Utilisateurs", description: "Comptes actifs & bannissement", href: "/admin/utilisateurs", icon: UsersRound },
  { label: "Carnet de RDV", description: "Toutes les réservations", href: "/admin/rendez-vous", icon: CalendarCheck },
  { label: "Coiffures", description: "Catalogue & tarifs", href: "/admin/coiffures", icon: Scissors },
  { label: "Agenda & créneaux", description: "Dates et horaires", href: "/admin/agenda", icon: CalendarDays },
  { label: "Choix clients", description: "Coiffures sélectionnées", href: "/admin/choix", icon: Sparkles },
];

export function AdminOverview() {
  const user = useUserStore((state) => state.user);
  const loadUser = useUserStore((state) => state.loadUser);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [publications, setPublications] = useState<Publication[]>([]);
  const [coiffuresCount, setCoiffuresCount] = useState(0);
  const [disponibilitesCount, setDisponibilitesCount] = useState(0);
  const [rendezVousCount, setRendezVousCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");
  const activeRef = useRef(true);

  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!user) void loadUser();
  }, [loadUser, user]);

  const loadData = useCallback(async () => {
    const [statsResult, publicationsResult, coiffuresResult, disponibilitesResult, rendezVousResult, choixResult] =
      await Promise.allSettled([
        getAdminStats(),
        listPublications(),
        listCoiffures(),
        listDisponibilites(),
        listTousRendezVous(),
        listTousChoix(),
      ]);

    if (!activeRef.current) return;

    if (statsResult.status === "fulfilled") setStats(statsResult.value);
    if (publicationsResult.status === "fulfilled") setPublications(publicationsResult.value);
    if (coiffuresResult.status === "fulfilled") setCoiffuresCount(coiffuresResult.value.length);
    if (disponibilitesResult.status === "fulfilled") setDisponibilitesCount(disponibilitesResult.value.length);
    if (rendezVousResult.status === "fulfilled") setRendezVousCount(rendezVousResult.value.length);

    const failed = [
      statsResult,
      publicationsResult,
      coiffuresResult,
      disponibilitesResult,
      rendezVousResult,
      choixResult,
    ].find((result) => result.status === "rejected");

    if (failed?.status === "rejected") {
      setError(failed.reason instanceof Error ? failed.reason.message : "Erreur de chargement.");
    }

    setIsLoading(false);
    setIsRefreshing(false);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadData());
  }, [loadData]);

  const displayName =
    [user?.prenom, user?.nom].filter(Boolean).join(" ") || "Administrateur";

  return (
    <>
      <div className="admin-heading admin-overview-heading">
        <div>
          <span>Tableau de bord</span>
          <h1>Bonjour, {displayName}</h1>
          <p className="admin-heading-description">
            Vue d&apos;ensemble de GigiBeauty · New Town Palace, Garoua
          </p>
        </div>
        <div className="admin-heading-actions">
          <span className="admin-status">Administration active</span>
          <button
            type="button"
            className="admin-refresh"
            onClick={() => {
              setIsRefreshing(true);
              void loadData();
            }}
            disabled={isRefreshing}
            aria-label="Actualiser les données"
            title="Actualiser les données"
          >
            <RefreshCw size={17} className={isRefreshing ? "admin-refresh-spin" : ""} />
          </button>
        </div>
      </div>

      {error && <div className="register-alert register-alert-error">{error}</div>}

      <section className="admin-stats" aria-label="Statistiques de la plateforme">
        <Link href="/admin/utilisateurs" className="admin-stat-link">
          <article>
            <span className="admin-stat-icon"><UsersRound size={17} /></span>
            <span>Utilisateurs</span>
            <strong>{stats?.users ?? 0}</strong>
            <small>
              {stats ? `${stats.roles.clients} clients · ${stats.roles.admins} admins` : "Chargement..."}
            </small>
          </article>
        </Link>
        <Link href="/admin/publications" className="admin-stat-link">
          <article>
            <span className="admin-stat-icon"><FilePenLine size={17} /></span>
            <span>Publications</span>
            <strong>{stats?.publications ?? 0}</strong>
            <small>{isLoading ? "Chargement..." : `${publications.length} affichées`}</small>
          </article>
        </Link>
        <article>
          <span className="admin-stat-icon"><Heart size={17} /></span>
          <span>Likes</span>
          <strong>{stats?.likes ?? 0}</strong>
          <small>Réactions enregistrées</small>
        </article>
        <article>
          <span className="admin-stat-icon"><MessageCircle size={17} /></span>
          <span>Commentaires</span>
          <strong>{stats?.comments ?? 0}</strong>
          <small>Messages publiés</small>
        </article>
      </section>

      <section className="admin-quick-access" aria-label="Accès aux gestion">
        <div className="admin-subheading">
          <h3>Gestions dédiées</h3>
          <span>{quickAccess.length} pages</span>
        </div>
        <div className="admin-quick-grid">
          {quickAccess.map((item) => {
            const Icon = item.icon;
            return (
              <Link href={item.href} key={item.href} className="admin-quick-card">
                <span className="admin-quick-icon"><Icon size={19} /></span>
                <div>
                  <strong>{item.label}</strong>
                  <small>{item.description}</small>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="admin-workspace">
        <section className="admin-insight-card">
          <header className="admin-insight-heading">
            <div>
              <span>Contenu récent</span>
              <h2>Dernières publications</h2>
            </div>
            <FilePenLine size={18} />
          </header>
          <p className="admin-insight-note">
            Compteurs réels : likes et commentaires issus de la base.
          </p>
          {isLoading ? (
            <p className="admin-insight-empty">Chargement...</p>
          ) : publications.length === 0 ? (
            <p className="admin-insight-empty">Aucune publication pour le moment.</p>
          ) : (
            <div className="admin-overview-publications">
              {publications.slice(0, 4).map((publication) => (
                <Link
                  href="/admin/publications"
                  key={publication.id}
                  className="admin-overview-publication"
                >
                  {publication.image && (
                    <img
                      src={getPublicationMediaUrl(publication.image)}
                      alt=""
                    />
                  )}
                  <div>
                    <strong>{publication.description || "Publication sans description"}</strong>
                    <small>
                      <Heart size={12} /> {publication._count?.likes ?? 0}
                      {" · "}
                      <MessageCircle size={12} /> {publication._count?.comments ?? 0}
                    </small>
                  </div>
                </Link>
              ))}
            </div>
          )}
          <Link href="/admin/publications" className="admin-insight-link">
            Gérer les publications
          </Link>
        </section>

        <aside className="admin-insights">
          <section className="admin-insight-card">
            <header className="admin-insight-heading">
              <div>
                <span>Salon</span>
                <h2>Activité en cours</h2>
              </div>
              <Sparkles size={18} />
            </header>
            <div className="admin-mini-stats">
              <div>
                <strong>{isLoading ? 0 : coiffuresCount}</strong>
                <span>Coiffures</span>
              </div>
              <div>
                <strong>{isLoading ? 0 : disponibilitesCount}</strong>
                <span>Dates</span>
              </div>
              <div>
                <strong>{isLoading ? 0 : rendezVousCount}</strong>
                <span>RDV</span>
              </div>
            </div>
            <Link href="/admin/rendez-vous" className="admin-insight-link">
              Voir les rendez-vous
            </Link>
          </section>
        </aside>
      </div>
    </>
  );
}
