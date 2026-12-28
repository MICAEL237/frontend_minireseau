"use client";

import {
  CalendarDays,
  MessagesSquare,
  Scissors,
  Sparkles,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useUserStore } from "@/stores/user.store";
import {
  getProfileMediaUrl,
  updateProfile,
} from "@/features/users/services/users.service";
import { PasswordForm } from "./password-form";

const quickLinks = [
  {
    label: "Publications",
    description: "Voir le fil, aimer et commenter",
    href: "/users/publications",
    icon: MessagesSquare,
  },
  {
    label: "Nos coiffures",
    description: "Découvrir le catalogue du salon",
    href: "/coiffures",
    icon: Scissors,
  },
  {
    label: "Mes rendez-vous",
    description: "Consulter vos réservations",
    href: "/coiffures#mes-rendez-vous",
    icon: CalendarDays,
  },
];

export function UserDashboard() {
  const user = useUserStore((state) => state.user);
  const error = useUserStore((state) => state.error);
  const loadUser = useUserStore((state) => state.loadUser);

  const [profileNom, setProfileNom] = useState("");
  const [profilePrenom, setProfilePrenom] = useState("");
  const [profilePicture, setProfilePicture] = useState<File | null>(null);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
    if (!user) void loadUser();
  }, [loadUser, user]);

  useEffect(() => {
    if (!user) return;
    void Promise.resolve().then(() => {
      setProfileNom(user.nom ?? "");
      setProfilePrenom(user.prenom ?? "");
    });
  }, [user]);

  const displayName =
    [user?.prenom, user?.nom].filter(Boolean).join(" ") || "Bienvenue";

  async function submitProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileMessage("");
    setProfileError("");

    try {
      const updated = await updateProfile({
        nom: profileNom,
        prenom: profilePrenom,
        profil_picture: profilePicture ?? undefined,
      });
      useUserStore.getState().setUser(updated);
      setProfilePicture(null);
      setProfileMessage("Profil modifié avec succès.");
    } catch (requestError) {
      setProfileError(
        requestError instanceof Error
          ? requestError.message
          : "Impossible de modifier le profil.",
      );
    }
  }

  return (
    <main className="dashboard-shell user-home-shell">
      {error && <div className="register-alert register-alert-error">{error}</div>}

      <header className="user-home-hero">
        <div>
          <span>Espace client · GigiBeauty</span>
          <h1>Bonjour, {displayName}</h1>
          <p className="gb-salon-slogan">Votre beauté, notre priorité</p>
        </div>
        <div className="user-home-avatar-wrap">
          {user?.profil_picture ? (
            <img
              className="user-home-avatar"
              src={getProfileMediaUrl(user.profil_picture)}
              alt="Photo de profil"
            />
          ) : (
            <span className="user-home-avatar user-home-avatar-initial" aria-hidden="true">
              <UserRound size={30} />
            </span>
          )}
          <small>{user?.email}</small>
        </div>
      </header>

      <section className="user-home-links" aria-label="Accès rapides">
        {quickLinks.map((item) => {
          const Icon = item.icon;
          return (
            <Link href={item.href} key={item.label} className="user-home-link">
              <span className="user-home-link-icon"><Icon size={20} /></span>
              <div>
                <strong>{item.label}</strong>
                <small>{item.description}</small>
              </div>
              <Sparkles size={16} />
            </Link>
          );
        })}
      </section>

      <div className="user-home-grid">
        <section className="client-side-card" id="profil">
          <header className="client-card-heading">
            <div>
              <span>Mon compte</span>
              <h2>Modifier mon profil</h2>
            </div>
            <UserRound size={20} />
          </header>
          {profileMessage && (
            <div className="register-alert register-alert-success">{profileMessage}</div>
          )}
          {profileError && (
            <div className="register-alert register-alert-error">{profileError}</div>
          )}
          <form className="client-profile-form" onSubmit={submitProfile}>
            <label>
              Prénom
              <input
                value={profilePrenom}
                onChange={(event) => setProfilePrenom(event.target.value)}
                placeholder="Votre prénom"
              />
            </label>
            <label>
              Nom
              <input
                value={profileNom}
                onChange={(event) => setProfileNom(event.target.value)}
                placeholder="Votre nom"
              />
            </label>
            <label>
              Photo de profil
              <input
                type="file"
                accept="image/*"
                onChange={(event) => setProfilePicture(event.target.files?.[0] ?? null)}
              />
            </label>
            <button type="submit">Enregistrer mon profil</button>
          </form>
        </section>

        <section className="client-side-card" id="mot-de-passe">
          <header className="client-card-heading">
            <div>
              <span>Sécurité</span>
              <h2>Mot de passe</h2>
            </div>
          </header>
          <PasswordForm />
        </section>
      </div>
    </main>
  );
}
