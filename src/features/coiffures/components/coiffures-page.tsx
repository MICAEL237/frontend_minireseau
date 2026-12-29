"use client";

import {
  CalendarDays,
  CalendarPlus,
  Check,
  ExternalLink,
  Eye,
  MapPin,
  Scissors,
  Sparkles,
  UserRound,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useUserStore } from "@/stores/user.store";
import { useNotificationStore } from "@/stores/notification.store";
import { SalonMap } from "./salon-map";
import {
  getCoiffureImageUrl,
  listMesRendezVous,
  listMesChoix,
  listPublicCoiffures,
  type ChoixCoiffure,
  type Coiffure,
  type RendezVous,
} from "../services/coiffures.service";

export function CoiffuresPage() {
  const user = useUserStore((state) => state.user);
  const loadUser = useUserStore((state) => state.loadUser);
  const [coiffures, setCoiffures] = useState<Coiffure[]>([]);
  const [mesRendezVous, setMesRendezVous] = useState<RendezVous[]>([]);
  const [mesChoix, setMesChoix] = useState<ChoixCoiffure[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const lastReceived = useNotificationStore((state) => state.lastReceived);
  const lastRendezVousUpdate = useNotificationStore(
    (state) => state.lastRendezVousUpdate,
  );

  const isAuthenticated = Boolean(user?.id);

  useEffect(() => {
    if (!user) void loadUser();
  }, [loadUser, user]);

  // Actualisation en direct : nouvelle coiffure, nouveau RDV ou changement de statut
  useEffect(() => {
    if (!lastReceived) return;

    if (lastReceived.type === "nouvelle_coiffure") {
      listPublicCoiffures()
        .then(setCoiffures)
        .catch(() => undefined);
    }

    if (
      isAuthenticated &&
      (lastReceived.type === "rendez_vous_statut" ||
        lastReceived.type === "rendez_vous_cree")
    ) {
      listMesRendezVous()
        .then(setMesRendezVous)
        .catch(() => undefined);
    }
  }, [isAuthenticated, lastReceived]);

  useEffect(() => {
    if (!isAuthenticated || !lastRendezVousUpdate) return;
    listMesRendezVous()
      .then(setMesRendezVous)
      .catch(() => undefined);
  }, [isAuthenticated, lastRendezVousUpdate]);

  useEffect(() => {
    let active = true;

    listPublicCoiffures()
      .then((items) => {
        if (active) setCoiffures(items);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Impossible de charger les coiffures.",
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

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;

    Promise.all([
      listMesRendezVous(),
      listMesChoix(),
    ])
      .then(([rendezVousItems, choixItems]) => {
        if (!active) return;
        setMesRendezVous(rendezVousItems);
        setMesChoix(choixItems);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Impossible de charger votre espace de réservation.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  return (
    <main className="coiffures-page">
      <header className="coiffures-hero gigi-ambiance">
        <div className="register-orb register-orb-one" />
        <div className="register-orb register-orb-two" />
        <div className="register-orb register-orb-three" />

        <div className="gigi-ambiance-inner">
          <div className="coiffures-hero-copy">
            <span className="coiffures-hero-eyebrow">Le salon GigiBeauty · Garoua</span>
            <h1>Votre beauté, <span>notre priorité</span></h1>
            <p>
              GigiBeauty est un salon de coiffure basé à New Town Palace à Garoua,
              dirigé par Giletta. Découvrez nos créations et réservez votre séance
              en toute simplicité.
            </p>
            <div className="coiffures-hero-badges">
              <span><MapPin size={15} /> New Town Palace · Garoua</span>
              <span><UserRound size={15} /> Dirigé par Giletta</span>
            </div>
            <div className="coiffures-hero-actions">
              {isAuthenticated ? (
                <Link href="/rendez-vous" className="coiffures-cta-primary">
                  <CalendarPlus size={16} /> Prendre rendez-vous
                </Link>
              ) : (
                <Link href="/auth/login" className="coiffures-cta-primary">
                  Se connecter pour réserver
                </Link>
              )}
              {!isAuthenticated && (
                <Link href="/auth/register" className="coiffures-cta-secondary">
                  Créer un compte
                </Link>
              )}
              <Link href="/publications" className="coiffures-cta-secondary">
                Voir les publications
              </Link>
            </div>
          </div>
          <div className="coiffures-hero-emblem" aria-hidden="true">
            <Image
              src="/logo-gigibeauty-rond.png"
              alt=""
              width={92}
              height={92}
              priority
              className="gigi-ambiance-logo"
            />
            <span>GigiBeauty</span>
            <small>New Town Palace · Garoua</small>
          </div>
        </div>
      </header>

      {error && <div className="register-alert register-alert-error">{error}</div>}

      <section className="coiffures-catalogue" id="catalogue">
        <div className="coiffures-heading">
          <div>
            <span>Catalogue</span>
            <h2>Nos coiffures</h2>
            <p>
              {isAuthenticated
                ? "Découvrez nos créations puis réservez votre prochain rendez-vous."
                : "Une sélection de nos prestations, consultable sans connexion."}
            </p>
          </div>
          <Sparkles size={26} />
        </div>

        {isLoading ? (
          <div className="coiffures-state">Chargement des coiffures...</div>
        ) : coiffures.length === 0 ? (
          <div className="coiffures-state">Aucune coiffure disponible pour le moment.</div>
        ) : (
          <div className="coiffures-grid" aria-label="Liste des coiffures">
            {coiffures.map((coiffure) => (
              <article className="coiffure-card" key={coiffure.id}>
                <Link
                  href={`/coiffures/${encodeURIComponent(coiffure.id)}`}
                  className="coiffure-images"
                  aria-label={`Voir les détails de ${coiffure.nom || "cette coiffure"}`}
                >
                  {coiffure.images?.length ? (
                    <>
                      <img
                        className="coiffure-image-backdrop"
                        src={getCoiffureImageUrl(coiffure.images[0])}
                        alt=""
                        aria-hidden="true"
                      />
                      <img
                        className="coiffure-image-main"
                        src={getCoiffureImageUrl(coiffure.images[0])}
                        alt={coiffure.nom ?? "Coiffure"}
                      />
                    </>
                  ) : (
                    <div className="coiffure-no-image"><Scissors size={28} /></div>
                  )}
                  <span className="coiffure-view-badge">
                    <Eye size={13} aria-hidden="true" /> Voir les détails
                  </span>
                  {coiffure.images?.length > 1 && (
                    <span className="coiffure-count-badge">
                      +{coiffure.images.length - 1}
                    </span>
                  )}
                </Link>
                <div className="coiffure-card-content">
                  <div>
                    <h3>{coiffure.nom || "Coiffure GigiBeauty"}</h3>
                    <strong>{Number(coiffure.prix).toLocaleString("fr-FR")} FCFA</strong>
                  </div>
                  {isAuthenticated && (
                    <Link
                      href={`/rendez-vous?coiffureId=${encodeURIComponent(coiffure.id)}`}
                      className="coiffure-choose-link"
                    >
                      Choisir
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <SalonMap />

      {isAuthenticated && (
        <>
          <section className="client-choices" id="mes-choix">
            <div className="client-choices-heading">
              <div>
                <span>Ma sélection</span>
                <h2>Mes choix de coiffure</h2>
              </div>
              <Scissors size={22} />
            </div>
            {mesChoix.length === 0 ? (
              <p>Vous n’avez encore choisi aucune coiffure.</p>
            ) : (
              <div className="client-choices-list">
                {mesChoix.map((choix) => {
                  const coiffure =
                    choix.coiffure ??
                    coiffures.find((item) => item.id === choix.coiffureId);
                  return (
                    <div key={choix.id}>
                      <Scissors size={16} />
                      <span>
                        <strong>{coiffure?.nom ?? "Coiffure choisie"}</strong>
                        <small>{Number(choix.prixPropose).toLocaleString("fr-FR")} FCFA</small>
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="client-appointments" id="mes-rendez-vous">
            <div className="client-appointments-heading">
              <div>
                <span>Mon agenda</span>
                <h2>Mes rendez-vous</h2>
              </div>
              <CalendarDays size={22} />
            </div>
            <div className="coiffures-hero-actions" style={{ marginTop: 0, marginBottom: 14 }}>
              <Link href="/rendez-vous" className="coiffures-cta-primary">
                <CalendarPlus size={16} /> Prendre un nouveau rendez-vous
              </Link>
            </div>
            {mesRendezVous.length === 0 ? (
              <p>Aucun rendez-vous réservé.</p>
            ) : (
              <div className="client-appointments-list">
                {mesRendezVous.map((rendezVous) => {
                  const status = rendezVous.status ?? "valide";
                  const statusLabel =
                    status === "confirmer"
                      ? "Confirmé"
                      : status === "refuser"
                        ? "Refusé"
                        : "Validé";
                  return (
                    <article key={rendezVous.id}>
                      <Check size={18} />
                      <div>
                        <strong>
                          {rendezVous.date?.date ??
                            new Date(rendezVous.createAt ?? "").toLocaleDateString("fr-FR")}
                        </strong>
                        <span>
                          {rendezVous.creneau
                            ? `${rendezVous.creneau.heureDebut} - ${rendezVous.creneau.heureFin}`
                            : "Créneau réservé"}
                        </span>
                        {rendezVous.choix?.coiffure?.nom && (
                          <small>{rendezVous.choix.coiffure.nom}</small>
                        )}
                        {!rendezVous.choix && (
                          <Link
                            href={`/rendez-vous/choix?rdvId=${encodeURIComponent(rendezVous.id)}`}
                            className="gb-rdv-detail-link"
                          >
                            <Scissors size={12} /> Compléter mon choix de coiffure
                          </Link>
                        )}
                        <span className={`gb-status-badge rdv-status-${status}`}>
                          {statusLabel}
                        </span>
                        {rendezVous.commentaire && (
                          <small className="gb-rdv-commentaire">
                            Motif : {rendezVous.commentaire}
                          </small>
                        )}
                        <Link
                          href={`/users/rendez-vous/${rendezVous.id}`}
                          className="gb-rdv-detail-link"
                        >
                          <ExternalLink size={12} /> Voir les détails
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
