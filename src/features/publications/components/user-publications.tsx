"use client";

import { MapPin, Scissors, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useUserStore } from "@/stores/user.store";
import { useNotificationStore } from "@/stores/notification.store";
import {
  listPublications,
  type Publication,
} from "../services/publications.service";
import { PublicationCard } from "./publication-card";

export function UserPublications() {
  const user = useUserStore((state) => state.user);
  const loadUser = useUserStore((state) => state.loadUser);
  const [publications, setPublications] = useState<Publication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const lastReceived = useNotificationStore((state) => state.lastReceived);

  useEffect(() => {
    if (!user) void loadUser();
  }, [loadUser, user]);

  useEffect(() => {
    let active = true;

    listPublications()
      .then((items) => {
        if (active) setPublications(items);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Impossible de charger les publications.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Affichage immediat d'une nouvelle publication recue par WebSocket
  useEffect(() => {
    if (lastReceived?.type !== "nouvelle_publication") return;

    listPublications()
      .then(setPublications)
      .catch(() => undefined);
  }, [lastReceived]);

  const displayName =
    [user?.prenom, user?.nom].filter(Boolean).join(" ") || "Bienvenue";
  const totalLikes = publications.reduce(
    (sum, item) => sum + (item._count?.likes ?? 0),
    0,
  );
  const totalComments = publications.reduce(
    (sum, item) => sum + (item._count?.comments ?? 0),
    0,
  );

  return (
    <main className="dashboard-shell user-publications-shell">
      <div className="client-network-grid">
        <section className="client-feed" id="publications">
          <header className="client-feed-heading">
            <div>
              <span>Publications GigiBeauty</span>
              <h1>Bonjour, {displayName}</h1>
              <p className="gb-page-subtitle">
                Découvrez les actualités du salon, aimez et échangez avec la communauté.
              </p>
            </div>
          </header>

          {error && <div className="register-alert register-alert-error">{error}</div>}

          <div className="gb-publication-summary">
            <div>
              <strong>{publications.length}</strong>
              <span>Publications</span>
            </div>
            <div>
              <strong>{totalLikes}</strong>
              <span>Likes</span>
            </div>
            <div>
              <strong>{totalComments}</strong>
              <span>Commentaires</span>
            </div>
          </div>

          {isLoading && (
            <div className="client-publications-state">Chargement des publications...</div>
          )}
          {!isLoading && !error && publications.length === 0 && (
            <div className="client-publications-state">Aucune publication pour le moment.</div>
          )}

          {publications.map((publication) => (
            <PublicationCard
              key={publication.id}
              publication={publication}
              currentUserId={user?.id}
              currentUserRole={user?.role}
              onError={setError}
            />
          ))}
        </section>

        <aside className="client-sidebar">
          <section className="client-side-card gb-salon-card">
            <header className="client-card-heading">
              <div>
                <span>Notre salon</span>
                <h2>GigiBeauty</h2>
              </div>
              <Sparkles size={20} />
            </header>
            <p className="gb-salon-slogan">Votre beauté, notre priorité</p>
            <p className="gb-salon-copy">
              Salon de coiffure dirigé par Giletta, basé à New Town Palace à Garoua.
            </p>
            <div className="gb-salon-location">
              <MapPin size={15} />
              <span>New Town Palace · Garoua</span>
            </div>
            <Link href="/coiffures" className="client-booking-button">
              <Scissors size={16} />
              Découvrir les coiffures
            </Link>
          </section>
        </aside>
      </div>
    </main>
  );
}
