"use client";

import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  Scissors,
  Sparkles,
  UserRound,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import {
  createRendezVous,
  listCreneauxByDate,
  listDisponibilites,
  listPublicCoiffures,
  type Coiffure,
  type Creneau,
  type Disponibilite,
} from "../services/coiffures.service";

const SALON_LIEU = "GigiBeauty · New Town Palace, Garoua, Cameroun";

function formatDateLabel(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function isSlotUnavailable(creneau: Creneau) {
  return (
    creneau.reserve === true ||
    creneau.disponible === false ||
    Boolean(creneau.reservationId) ||
    Boolean(creneau.reservations?.length)
  );
}

export function BookingForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedCoiffureId = searchParams.get("coiffureId") ?? "";
  const [preselectedCoiffure, setPreselectedCoiffure] = useState<Coiffure | null>(null);
  const [disponibilites, setDisponibilites] = useState<Disponibilite[]>([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedCreneau, setSelectedCreneau] = useState("");
  const [lieuType, setLieuType] = useState<"salon" | "autre">("salon");
  const [customLieu, setCustomLieu] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    listDisponibilites()
      .then((items) => {
        if (active) setDisponibilites(items);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Impossible de charger les dates disponibles.",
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
    if (!preselectedCoiffureId) return;
    let active = true;
    listPublicCoiffures()
      .then((items) => {
        if (!active) return;
        setPreselectedCoiffure(
          items.find((item) => item.id === preselectedCoiffureId) ?? null,
        );
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [preselectedCoiffureId]);

  const selectedDateItem = disponibilites.find(
    (item) => item.id === selectedDate,
  );

  async function handleDateChange(dateId: string) {
    setSelectedDate(dateId);
    setSelectedCreneau("");
    setError("");

    const chosenDate = disponibilites.find((item) => item.id === dateId)?.date;
    if (!chosenDate) return;

    setIsLoadingSlots(true);
    try {
      // Recharge les créneaux à jour via /coiffures/creneaux/date/:date
      const creneaux = await listCreneauxByDate(chosenDate);
      setDisponibilites((current) =>
        current.map((item) =>
          item.id === dateId ? { ...item, creneaux } : item,
        ),
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Impossible de charger les créneaux de cette date.",
      );
    } finally {
      setIsLoadingSlots(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!selectedDate || !selectedCreneau) {
      setError("Choisissez une date et un créneau pour valider votre rendez-vous.");
      return;
    }

    const customLieuValue = customLieu.trim();
    if (lieuType === "autre" && customLieuValue.length < 2) {
      setError("Précisez le lieu de votre rendez-vous (au moins 2 caractères).");
      return;
    }
    const lieu = lieuType === "autre" ? customLieuValue : undefined;

    setIsSubmitting(true);
    try {
      const rendezVous = await createRendezVous(
        selectedDate,
        selectedCreneau,
        undefined,
        lieu,
      );
      // Redirection directe vers le formulaire de choix avec l'id du RDV créé
      const params = new URLSearchParams({ rdvId: rendezVous.id });
      if (preselectedCoiffureId) params.set("coiffureId", preselectedCoiffureId);
      router.replace(`/rendez-vous/choix?${params.toString()}`);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Impossible d'enregistrer votre rendez-vous.",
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
          <Link href="/coiffures" className="rdv-back-link">
            <ArrowLeft size={15} /> Retour au salon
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
            Réservez
            <br />
            <span>votre séance</span>
          </h1>
          <p>
            Choisissez votre jour, votre créneau et le lieu de votre rendez-vous
            au salon GigiBeauty à Garoua. Votre coiffure et votre prix proposé
            viendront compléter cette réservation à l’étape suivante.
          </p>

          <blockquote>
            <p>Étape 1 sur 2 · Votre rendez-vous</p>
            <footer>Date · Créneau · Lieu</footer>
          </blockquote>
        </section>

        <section className="register-card">
          <div className="register-card-heading">
            <span>Réservation · étape 1 / 2</span>
            <h2>Prendre rendez-vous</h2>
          </div>

          <div className="rdv-stepper" aria-label="Progression de la réservation">
            <span className="rdv-step-active">1. Rendez-vous</span>
            <span>2. Choix de coiffure</span>
          </div>

          {preselectedCoiffure?.id === preselectedCoiffureId && (
            <div className="rdv-summary">
              <strong>
                <Scissors size={15} />{" "}
                {preselectedCoiffure.nom || "Coiffure GigiBeauty"}
              </strong>
              <span>
                {Number(preselectedCoiffure.prix).toLocaleString("fr-FR")} FCFA (catalogue) ·
                préselectionnée pour l&apos;étape 2
              </span>
            </div>
          )}

          {error && (
            <div className="register-alert register-alert-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="rdv-form" noValidate>
            <div className="register-field">
              <label htmlFor="rdv-date">Date du rendez-vous</label>
              <div className="register-input-wrap">
                <CalendarDays size={17} aria-hidden="true" />
                <select
                  id="rdv-date"
                  value={selectedDate}
                  onChange={(event) => void handleDateChange(event.target.value)}
                  disabled={isLoading}
                >
                  <option value="">
                    {isLoading ? "Chargement des dates..." : "Choisissez une date"}
                  </option>
                  {disponibilites.map((date) => (
                    <option value={date.id} key={date.id}>
                      {formatDateLabel(date.date)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {selectedDateItem && (
              <div className="register-field">
                <label htmlFor="rdv-slot-group">Créneau horaire</label>
                {isLoadingSlots ? (
                  <p className="rdv-field-hint">
                    <Clock3 size={14} /> Mise à jour des créneaux...
                  </p>
                ) : selectedDateItem.creneaux.length === 0 ? (
                  <p className="rdv-field-hint">
                    Aucun créneau disponible pour cette date.
                  </p>
                ) : (
                  <div className="rdv-slot-grid" id="rdv-slot-group">
                    {selectedDateItem.creneaux.map((creneau) => {
                      const unavailable = isSlotUnavailable(creneau);
                      return (
                        <button
                          type="button"
                          key={creneau.id}
                          disabled={unavailable}
                          className={
                            selectedCreneau === creneau.id
                              ? "rdv-slot rdv-slot-selected"
                              : "rdv-slot"
                          }
                          onClick={() => {
                            setSelectedCreneau(creneau.id);
                            setError("");
                          }}
                        >
                          <Clock3 size={15} aria-hidden="true" />
                          <span>
                            {creneau.heureDebut} – {creneau.heureFin}
                          </span>
                          {unavailable && <small>Complet</small>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <div className="register-field">
              <label>Lieu du rendez-vous</label>
              <div className="rdv-lieu-options">
                <button
                  type="button"
                  className={lieuType === "salon" ? "rdv-lieu active" : "rdv-lieu"}
                  onClick={() => setLieuType("salon")}
                >
                  <MapPin size={17} />
                  <span>
                    <strong>Au salon GigiBeauty</strong>
                    <small>New Town Palace, Garoua, Cameroun</small>
                  </span>
                </button>
                <button
                  type="button"
                  className={lieuType === "autre" ? "rdv-lieu active" : "rdv-lieu"}
                  onClick={() => setLieuType("autre")}
                >
                  <UserRound size={17} />
                  <span>
                    <strong>Autre lieu</strong>
                    <small>Ex. Domicile cliente – Quartier Plateau</small>
                  </span>
                </button>
              </div>
              {lieuType === "autre" && (
                <div className="register-input-wrap rdv-custom-lieu">
                  <MapPin size={17} aria-hidden="true" />
                  <input
                    type="text"
                    value={customLieu}
                    maxLength={255}
                    onChange={(event) => setCustomLieu(event.target.value)}
                    placeholder="Précisez le lieu du rendez-vous..."
                    aria-label="Lieu personnalisé du rendez-vous"
                  />
                </div>
              )}
            </div>

            <p className="rdv-form-note">
              <Sparkles size={14} aria-hidden="true" />
              Lieu par défaut : {SALON_LIEU}
            </p>

            <button
              type="submit"
              className="register-submit rdv-submit"
              disabled={isSubmitting || !selectedDate || !selectedCreneau}
            >
              <span>
                {isSubmitting ? "Validation en cours..." : "Valider le rendez-vous"}
              </span>
              {!isSubmitting && <ArrowRight size={18} aria-hidden="true" />}
            </button>

            <p className="rdv-form-footer">
              <Scissors size={14} aria-hidden="true" />
              À l’étape suivante, choisissez votre coiffure et proposez votre prix.
            </p>
          </form>
        </section>
      </main>
    </div>
  );
}
