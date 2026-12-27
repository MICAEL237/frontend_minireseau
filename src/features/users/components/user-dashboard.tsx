"use client";

import {
  CalendarDays,
  CalendarHeart,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useEffect } from "react";

import { PasswordForm } from "./password-form";
import { useUserStore } from "@/stores/user.store";

export function UserDashboard() {
  const user = useUserStore((state) => state.user);
  const isLoading = useUserStore((state) => state.isLoading);
  const error = useUserStore((state) => state.error);
  const loadUser = useUserStore((state) => state.loadUser);

  useEffect(() => {
    if (!user) {
      void loadUser();
    }
  }, [loadUser, user]);

  const displayName =
    [user?.prenom, user?.nom].filter(Boolean).join(" ") ||
    "Bienvenue";

  const memberSince = (() => {
    if (!user?.createAt) return "Date indisponible";
    const date = new Date(user.createAt);
    if (Number.isNaN(date.getTime())) return "Date indisponible";

    return new Intl.DateTimeFormat("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);
  })();

  return (
    <main className="dashboard-shell">
      <section className="dashboard-welcome">
        <div>
          <span>Mon espace personnel</span>
          <h1>Bonjour, {displayName}</h1>
          <p>Retrouvez vos informations GigiBeauty et gérez votre compte.</p>
        </div>
        <div className="dashboard-welcome-icon" aria-hidden="true">
          <UserRound size={34} />
        </div>
      </section>

      {error && <div className="register-alert register-alert-error">{error}</div>}

      <div className="dashboard-grid">
        <section className="dashboard-card dashboard-profile-card">
          <div className="dashboard-card-heading">
            <span>Mes informations</span>
            <h2>Profil</h2>
          </div>

          {isLoading ? (
            <div className="dashboard-profile-loading" aria-label="Chargement du profil">
              <span />
              <div>
                <span />
                <span />
              </div>
            </div>
          ) : (
          <div className="dashboard-profile">
            {user?.profil_picture ? (
              <img
                className="dashboard-avatar dashboard-avatar-image"
                src={user.profil_picture}
                alt=""
              />
            ) : (
              <div className="dashboard-avatar" aria-hidden="true">
                {user?.prenom?.[0]?.toUpperCase() ??
                  user?.nom?.[0]?.toUpperCase() ??
                  "G"}
              </div>
            )}
            <div>
              <strong>{displayName}</strong>
              <span>
                {user?.role === "admin" ? "Administratrice GigiBeauty" : "Cliente fidèle"}
              </span>
            </div>
          </div>
          )}

          <div className="dashboard-info-list">
            <div>
              <Mail size={17} />
              <span>
                <small>Adresse email</small>
                <strong>{isLoading ? "Chargement..." : user?.email ?? "Non renseignée"}</strong>
              </span>
            </div>
            <div>
              <ShieldCheck size={17} />
              <span>
                <small>Type de compte</small>
                <strong>
                  {isLoading
                    ? "Chargement..."
                    : user?.role === "admin"
                      ? "Administratrice"
                      : "Cliente"}
                </strong>
              </span>
            </div>
            <div>
              <CalendarHeart size={17} />
              <span>
                <small>Membre depuis</small>
                <strong>{isLoading ? "Chargement..." : memberSince}</strong>
              </span>
            </div>
          </div>
        </section>

        <section className="dashboard-card">
          <div className="dashboard-card-heading">
            <span>Prochains rendez-vous</span>
            <h2>Mes rendez-vous</h2>
          </div>
          <div className="dashboard-empty">
            <CalendarDays size={30} />
            <div>
              <strong>Aucun rendez-vous pour le moment</strong>
              <p>Vos prochaines réservations apparaîtront ici.</p>
            </div>
          </div>
        </section>

        <section className="dashboard-card dashboard-password-card">
          <div className="dashboard-card-heading">
            <span>Sécurité</span>
            <h2>Changer mon mot de passe</h2>
          </div>
          <PasswordForm />
        </section>
      </div>
    </main>
  );
}
