"use client";

import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  Scissors,
  Sparkles,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import {
  attachRendezVousChoix,
  getCoiffureImageUrl,
  getRendezVousById,
  listPublicCoiffures,
  type Coiffure,
  type RendezVous,
} from "../services/coiffures.service";

function formatDateLabel(date?: string) {
  if (!date) return "Date à confirmer";
  return new Date(`${date}T12:00:00`).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function CoiffureChoiceForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rdvId = searchParams.get("rdvId") ?? "";
  const preselectedCoiffureId = searchParams.get("coiffureId") ?? "";

  const [rendezVous, setRendezVous] = useState<RendezVous | null>(null);
  const [coiffures, setCoiffures] = useState<Coiffure[]>([]);
  const [selectedCoiffureId, setSelectedCoiffureId] = useState("");
  const [prixPropose, setPrixPropose] = useState("");
  const [isLoading, setIsLoading] = useState(Boolean(rdvId));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(
    rdvId
      ? ""
      : "Identifiant du rendez-vous manquant. Recommencez depuis le formulaire de réservation.",
  );

  useEffect(() => {
    if (!rdvId) return;

    let active = true;
    Promise.all([getRendezVousById(rdvId), listPublicCoiffures()])
      .then(([rdv, items]) => {
        if (!active) return;
        setRendezVous(rdv);
        setCoiffures(items);
        if (rdv.choix?.coiffureId) {
          setSelectedCoiffureId(rdv.choix.coiffureId);
          setPrixPropose(String(Number(rdv.choix.prixPropose)));
        } else if (preselectedCoiffureId) {
          const initial = items.find((item) => item.id === preselectedCoiffureId);
          if (initial) {
            setSelectedCoiffureId(initial.id);
            setPrixPropose(String(Number(initial.prix)));
          }
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Impossible de charger votre rendez-vous ou les coiffures.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [rdvId, preselectedCoiffureId]);

  function selectCoiffure(coiffure: Coiffure) {
    setSelectedCoiffureId(coiffure.id);
    setPrixPropose(String(Number(coiffure.prix)));
    setError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!rdvId || !selectedCoiffureId) {
      setError("Sélectionnez une coiffure avant de valider votre choix.");
      return;
    }

    const prix = Number(prixPropose);
    if (!Number.isFinite(prix) || prix <= 0) {
      setError("Indiquez un prix proposé valide.");
      return;
    }

    setIsSubmitting(true);
    try {
      await attachRendezVousChoix(rdvId, selectedCoiffureId, prix);
      router.replace(`/users/rendez-vous/${encodeURIComponent(rdvId)}`);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Impossible d'enregistrer votre choix de coiffure.",
      );
      setIsSubmitting(false);
    }
  }

  return (
    <div className="register-shell">
      <div className="register-orb register-orb-one" />
      <div className="register-orb register-orb-two" />
      <div className="register-orb register-orb-three" />

      <main className="register-layout">
        <section className="register-intro">
          <Link href="/coiffures#mes-rendez-vous" className="rdv-back-link">
            <ArrowLeft size={15} /> Retour à mes rendez-vous
          </Link>
          <Image
            src="/logo-gigibeauty-rond.png"
            alt="GigiBeauty"
            width={210}
            height={210}
            priority
            className="register-brand-logo"
          />
          <h1>
            Votre choix
            <br />
            <span>de coiffure</span>
          </h1>
          <p>
            Votre rendez-vous est enregistré. Sélectionnez maintenant la
            coiffure souhaitée et proposez le prix que vous souhaitez, en lien
            direct avec votre réservation.
          </p>

          <blockquote>
            <p>Étape 2 sur 2 · Choix & prix proposé</p>
            <footer>Rendez-vous #{rdvId.slice(0, 8) || "—"}</footer>
          </blockquote>
        </section>

        <section className="register-card">
          <div className="register-card-heading">
            <span>Réservation · étape 2 / 2</span>
            <h2>Choisir ma coiffure</h2>
          </div>

          <div className="rdv-stepper" aria-label="Progression de la réservation">
            <span className="rdv-step-done">
              <Check size={13} /> 1. Rendez-vous
            </span>
            <span className="rdv-step-active">2. Choix de coiffure</span>
          </div>

          {rendezVous && (
            <div className="rdv-summary">
              <strong><CalendarDays size={15} /> {formatDateLabel(rendezVous.date?.date)}</strong>
              <span>
                <Clock3 size={14} />
                {rendezVous.creneau
                  ? `${rendezVous.creneau.heureDebut} – ${rendezVous.creneau.heureFin}`
                  : "Créneau réservé"}
              </span>
              <span>
                <MapPin size={14} />
                {rendezVous.lieu || rendezVous.lieuDetails?.libelleComplet}
              </span>
            </div>
          )}

          {error && (
            <div className="register-alert register-alert-error" role="alert">
              {error}
            </div>
          )}

          {isLoading ? (
            <p className="rdv-field-hint">Chargement de vos coiffures...</p>
          ) : (
            <form onSubmit={handleSubmit} className="rdv-form" noValidate>
              <div className="register-field">
                <label>Choisissez une coiffure</label>
                {coiffures.length === 0 ? (
                  <p className="rdv-field-hint">
                    Aucune coiffure disponible pour le moment.
                  </p>
                ) : (
                  <div className="rdv-coiffure-grid">
                    {coiffures.map((coiffure) => {
                      const active = selectedCoiffureId === coiffure.id;
                      return (
                        <button
                          type="button"
                          key={coiffure.id}
                          className={active ? "rdv-coiffure active" : "rdv-coiffure"}
                          onClick={() => selectCoiffure(coiffure)}
                        >
                          <span className="rdv-coiffure-image">
                            {coiffure.images?.[0] ? (
                              <img
                                src={getCoiffureImageUrl(coiffure.images[0])}
                                alt={coiffure.nom ?? "Coiffure"}
                              />
                            ) : (
                              <Scissors size={22} />
                            )}
                          </span>
                          <span className="rdv-coiffure-info">
                            <strong>{coiffure.nom || "Coiffure GigiBeauty"}</strong>
                            <small>
                              {Number(coiffure.prix).toLocaleString("fr-FR")} FCFA
                            </small>
                          </span>
                          {active && (
                            <span className="rdv-coiffure-check">
                              <Check size={14} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="register-field">
                <label htmlFor="rdv-prix">Prix proposé (FCFA)</label>
                <div className="register-input-wrap">
                  <Sparkles size={17} aria-hidden="true" />
                  <input
                    id="rdv-prix"
                    type="number"
                    min={1}
                    step="1"
                    value={prixPropose}
                    onChange={(event) => setPrixPropose(event.target.value)}
                    placeholder="Votre prix proposé..."
                    disabled={!selectedCoiffureId}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="register-submit rdv-submit"
                disabled={
                  isSubmitting || !selectedCoiffureId || !prixPropose || !rdvId
                }
              >
                <span>
                  {isSubmitting
                    ? "Enregistrement du choix..."
                    : "Valider mon choix de coiffure"}
                </span>
                {!isSubmitting && <ArrowRight size={18} aria-hidden="true" />}
              </button>

              <p className="rdv-form-footer">
                Votre choix sera associé au rendez-vous et visible par le salon.
              </p>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
