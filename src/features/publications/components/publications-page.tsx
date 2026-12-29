"use client";

import { Heart, LogIn, MapPin, MessageCircle, Scissors, Sparkles, UserPlus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useUserStore } from "@/stores/user.store";
import {
  listPublications,
  type Publication,
} from "../services/publications.service";
import { PublicationCard } from "./publication-card";

export function PublicationsPage() {
  const user = useUserStore((state) => state.user);
  const loadUser = useUserStore((state) => state.loadUser);
  const [publications, setPublications] = useState<Publication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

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

  const totalLikes = publications.reduce(
    (sum, item) => sum + (item._count?.likes ?? 0),
    0,
  );
  const totalComments = publications.reduce(
    (sum, item) => sum + (item._count?.comments ?? 0),
    0,
  );

  return (
    <main className="publications-page">
      <header className="gigi-ambiance">
        <div className="register-orb register-orb-one" />
        <div className="register-orb register-orb-two" />
        <div className="register-orb register-orb-three" />

        <div className="gigi-ambiance-inner">
          <div>
            <span className="gigi-ambiance-eyebrow">Le journal du salon · GigiBeauty</span>
            <h1>Nos <span>publications</span></h1>
            <p>
              Découvrez les actualités, les créations et les moments du salon.
              Aimez et commentez chaque publication juste en dessous.
            </p>
            <div className="gigi-ambiance-badges">
              <span><Sparkles size={15} /> {publications.length} publication{publications.length > 1 ? "s" : ""}</span>
              <span><Heart size={15} /> {totalLikes} like{totalLikes > 1 ? "s" : ""}</span>
              <span><MessageCircle size={15} /> {totalComments} commentaire{totalComments > 1 ? "s" : ""}</span>
            </div>
          </div>

          <div className="gigi-ambiance-emblem" aria-hidden="true">
            <Image
              src="/logo-gigibeauty-rond.png"
              alt=""
              width={92}
              height={92}
              priority
              className="gigi-ambiance-logo"
            />
            <span>GigiBeauty</span>
            <small>Votre beauté, notre priorité</small>
          </div>
        </div>
      </header>

      <div className="publications-page-grid">
        <section className="publications-feed" id="publications">
          <div className="publications-feed-heading">
            <div>
              <span>Fil du salon</span>
              <h2>Toutes les publications</h2>
            </div>
            <Sparkles size={22} color="#ff2d75" aria-hidden="true" />
          </div>

          {error && <div className="register-alert register-alert-error">{error}</div>}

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
              defaultShowComments
              onError={setError}
            />
          ))}
        </section>

        <aside className="publications-sidebar">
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
            <Link href="/coiffures#notre-carte" className="client-booking-button">
              <MapPin size={16} />
              Voir le salon sur la carte
            </Link>
            <Link href="/coiffures" className="client-booking-button">
              <Scissors size={16} />
              Découvrir les coiffures
            </Link>
          </section>

          {!user && (
            <section className="client-side-card">
              <header className="client-card-heading">
                <div>
                  <span>Communauté</span>
                  <h2>Participez</h2>
                </div>
                <Heart size={20} />
              </header>
              <p className="gb-salon-copy">
                Connectez-vous pour aimer les publications et laisser un commentaire.
              </p>
              <div className="coiffures-hero-actions" style={{ marginTop: 0 }}>
                <Link href="/auth/login" className="coiffures-cta-primary">
                  <LogIn size={15} />
                  Connexion
                </Link>
                <Link href="/auth/register" className="coiffures-cta-secondary">
                  <UserPlus size={15} />
                  Inscription
                </Link>
              </div>
            </section>
          )}
        </aside>
      </div>
    </main>
  );
}
