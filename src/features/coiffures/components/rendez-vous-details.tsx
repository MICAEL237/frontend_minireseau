"use client";

import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  ExternalLink,
  Mail,
  MapPin,
  MessageSquare,
  Scissors,
  Sparkles,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useNotificationStore } from "@/stores/notification.store";
import {
  getCoiffureImageUrl,
  getRendezVousById,
  updateRendezVousStatus,
  type RendezVous,
  type RendezVousStatus,
} from "../services/coiffures.service";

const DEFAULT_MAP_URL =
  "https://www.openstreetmap.org/?mlat=9.29512&mlon=13.38568#map=17/9.29512/13.38568";

const STATUS_LABELS: Record<RendezVousStatus, string> = {
  valide: "Validé",
  confirmer: "Confirmé",
  refuser: "Refusé",
};

function formatLongDate(value?: string) {
  if (!value) return "Date non précisée";
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? `${value}T12:00:00`
    : value;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatDateTime(value?: string) {
  if (!value) return "Non précisée";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

interface RendezVousDetailsProps {
  id: string;
  mode: "admin" | "client";
}

export function RendezVousDetails({ id, mode }: RendezVousDetailsProps) {
  const [rendezVous, setRendezVous] = useState<RendezVous | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [refusingOpen, setRefusingOpen] = useState(false);
  const [refusalComment, setRefusalComment] = useState("");
  const [reloadToken, setReloadToken] = useState(0);
  const lastReceived = useNotificationStore((state) => state.lastReceived);
  const lastRendezVousUpdate = useNotificationStore(
    (state) => state.lastRendezVousUpdate,
  );

  useEffect(() => {
    let active = true;

    getRendezVousById(id)
      .then((data) => {
        if (!active) return;
        setRendezVous(data);
        setError("");
        setIsLoading(false);
      })
      .catch((requestError) => {
        if (!active) return;
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Impossible de charger les détails du rendez-vous.",
        );
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, reloadToken]);

  // Mise a jour en direct si le statut de ce rendez-vous change
  useEffect(() => {
    if (!lastReceived) return;
    if (
      lastReceived.type !== "rendez_vous_statut" &&
      lastReceived.type !== "rendez_vous_cree"
    ) {
      return;
    }

    const notifRdvId = lastReceived.data?.rendezVousId;
    if (notifRdvId && notifRdvId !== id) return;

    getRendezVousById(id)
      .then((data) => setRendezVous(data))
      .catch(() => undefined);
  }, [id, lastReceived]);

  // Rafraichissement temps reel (statut, choix de coiffure, lieu) via WebSocket
  useEffect(() => {
    if (!lastRendezVousUpdate) return;
    if (
      lastRendezVousUpdate.rendezVousId &&
      lastRendezVousUpdate.rendezVousId !== id
    ) {
      return;
    }

    getRendezVousById(id)
      .then((data) => setRendezVous(data))
      .catch(() => undefined);
  }, [id, lastRendezVousUpdate]);

  async function applyStatus(status: RendezVousStatus, commentaire?: string) {
    setIsUpdating(true);
    setError("");
    setFeedback("");
    try {
      const updated = await updateRendezVousStatus(id, status, commentaire);
      setRendezVous((current) =>
        current ? { ...current, ...updated } : updated,
      );
      setRefusingOpen(false);
      setRefusalComment("");
      setFeedback("Statut mis à jour et cliente notifiée en temps réel.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Impossible de modifier le statut.",
      );
    } finally {
      setIsUpdating(false);
    }
  }

  if (isLoading) {
    const loadingContent = (
      <p className="gb-rdv-detail-empty">Chargement des détails du rendez-vous...</p>
    );
    return mode === "admin" ? (
      <section className="admin-insight-card">{loadingContent}</section>
    ) : (
      <main className="dashboard-shell gb-rdv-detail-shell">{loadingContent}</main>
    );
  }

  if (!rendezVous || error) {
    const errorContent = (
      <>
        <div className="register-alert register-alert-error" role="alert">
          {error || "Rendez-vous introuvable."}
        </div>
        <div className="gb-rdv-detail-actions-row">
          <button
            type="button"
            className="gb-rdv-secondary-btn"
            onClick={() => {
              setError("");
              setIsLoading(true);
              setReloadToken((value) => value + 1);
            }}
          >
            Réessayer
          </button>
          <Link
            href={mode === "admin" ? "/admin/rendez-vous" : "/coiffures"}
            className="gb-rdv-secondary-btn"
          >
            Retour aux rendez-vous
          </Link>
        </div>
      </>
    );
    return mode === "admin" ? (
      <section className="admin-insight-card">{errorContent}</section>
    ) : (
      <main className="dashboard-shell gb-rdv-detail-shell">{errorContent}</main>
    );
  }

  const client = rendezVous.user;
  const clientFullName =
    [client?.prenom, client?.nom].filter(Boolean).join(" ") ||
    client?.nom ||
    "Cliente";
  const clientInitials =
    [client?.prenom?.[0], client?.nom?.[0]]
      .filter(Boolean)
      .join("")
      .toUpperCase() || "GB";
  const choix = rendezVous.choix;
  const coiffure = choix?.coiffure;
  const prixPropose = choix?.prixPropose !== undefined ? Number(choix.prixPropose) : null;
  const prixCatalogue = coiffure?.prix !== undefined ? Number(coiffure.prix) : null;
  const status = rendezVous.status ?? "valide";
  const backHref = mode === "admin" ? "/admin/rendez-vous" : "/coiffures";
  const mapUrl = rendezVous.lieuDetails?.mapUrl || DEFAULT_MAP_URL;
  const adresseComplete =
    rendezVous.lieuDetails?.adresse || "New Town Palace, Garoua, Cameroun";

  const content = (
    <>
      {feedback && (
        <div className="register-alert register-alert-success">{feedback}</div>
      )}
      {error && (
        <div className="register-alert register-alert-error" role="alert">
          {error}
        </div>
      )}

      <div className="gb-rdv-detail-topbar">
        <Link href={backHref} className="gb-rdv-back-link">
          <ArrowLeft size={16} />
          Retour aux rendez-vous
        </Link>
        <div className="gb-rdv-topbar-meta">
          <span className={`gb-status-badge rdv-status-${status}`}>
            {STATUS_LABELS[status]}
          </span>
          <small>Demande créée le {formatDateTime(rendezVous.createAt)}</small>
        </div>
      </div>

      <div className="gb-rdv-detail-grid">
        {/* QUI */}
        <section className="gb-rdv-detail-card">
          <header className="gb-rdv-detail-card-header">
            <span className="gb-rdv-detail-icon">
              <UserRound size={20} />
            </span>
            <div>
              <small>Cliente</small>
              <h2>Qui a pris rendez-vous ?</h2>
            </div>
          </header>
          <div className="gb-rdv-client-identity">
            <span className="gb-rdv-avatar" aria-hidden="true">
              {clientInitials}
            </span>
            <div>
              <strong>{clientFullName}</strong>
              <span className="gb-rdv-muted">
                {client?.role === "admin" ? "Compte administrateur" : "Cliente GigiBeauty"}
              </span>
            </div>
          </div>
          <dl className="gb-rdv-info-list">
            <div>
              <dt>Prénom</dt>
              <dd>{client?.prenom || "Non renseigné"}</dd>
            </div>
            <div>
              <dt>Nom</dt>
              <dd>{client?.nom || "Non renseigné"}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd className="gb-rdv-email">
                <Mail size={14} />
                {client?.email || "Non renseigné"}
              </dd>
            </div>
          </dl>
        </section>

        {/* QUAND */}
        <section className="gb-rdv-detail-card">
          <header className="gb-rdv-detail-card-header">
            <span className="gb-rdv-detail-icon">
              <CalendarDays size={20} />
            </span>
            <div>
              <small>Date & créneau</small>
              <h2>À quelle date et quelle heure ?</h2>
            </div>
          </header>
          <p className="gb-rdv-big-value">{formatLongDate(rendezVous.date?.date)}</p>
          <dl className="gb-rdv-info-list">
            <div>
              <dt>
                <Clock3 size={13} /> Créneau horaire
              </dt>
              <dd>
                {rendezVous.creneau
                  ? `${rendezVous.creneau.heureDebut} – ${rendezVous.creneau.heureFin}`
                  : "Créneau non précisé"}
              </dd>
            </div>
            <div>
              <dt>Date (AAAA-MM-JJ)</dt>
              <dd>{rendezVous.date?.date || "—"}</dd>
            </div>
            <div>
              <dt>Statut actuel</dt>
              <dd>{STATUS_LABELS[status]}</dd>
            </div>
          </dl>
        </section>

        {/* CHOIX COIFFURE & PRIX */}
        <section className="gb-rdv-detail-card">
          <header className="gb-rdv-detail-card-header">
            <span className="gb-rdv-detail-icon">
              <Scissors size={20} />
            </span>
            <div>
              <small>Prestation</small>
              <h2>Choix de coiffure & prix proposé</h2>
            </div>
          </header>

          <div className="gb-rdv-coiffure-preview">
            {coiffure?.images?.[0] ? (
              <div
                className="gb-rdv-coiffure-thumb"
                role="img"
                aria-label={coiffure.nom || "Coiffure choisie"}
                style={{
                  backgroundImage: `url("${getCoiffureImageUrl(coiffure.images[0])}")`,
                }}
              />
            ) : (
              <span className="gb-rdv-coiffure-thumb gb-rdv-coiffure-thumb-empty">
                <Scissors size={24} />
              </span>
            )}
            <div>
              <strong>
                {coiffure?.nom ||
                  (choix
                    ? "Coiffure choisie"
                    : "Choix de coiffure en attente")}
              </strong>
              {prixCatalogue !== null && !Number.isNaN(prixCatalogue) && (
                <span className="gb-rdv-muted">
                  Prix catalogue : {prixCatalogue.toLocaleString("fr-FR")} FCFA
                </span>
              )}
            </div>
          </div>

          <div className="gb-rdv-price-box">
            <span>
              <Sparkles size={15} /> Prix proposé par la cliente
            </span>
            <strong>
              {prixPropose !== null && !Number.isNaN(prixPropose)
                ? `${prixPropose.toLocaleString("fr-FR")} FCFA`
                : "Non précisé"}
            </strong>
          </div>
        </section>

        {/* LIEU */}
        <section className="gb-rdv-detail-card">
          <header className="gb-rdv-detail-card-header">
            <span className="gb-rdv-detail-icon">
              <MapPin size={20} />
            </span>
            <div>
              <small>Localisation</small>
              <h2>Lieu du rendez-vous</h2>
            </div>
          </header>

          <p className="gb-rdv-big-value">
            {rendezVous.lieu || rendezVous.lieuDetails?.libelleComplet || "Salon GigiBeauty"}
          </p>

          <dl className="gb-rdv-info-list">
            <div>
              <dt>Adresse</dt>
              <dd>{adresseComplete}</dd>
            </div>
            {rendezVous.lieuDetails?.latitude !== undefined &&
              rendezVous.lieuDetails?.longitude !== undefined && (
                <div>
                  <dt>Coordonnées GPS</dt>
                  <dd>
                    {rendezVous.lieuDetails.latitude}, {rendezVous.lieuDetails.longitude}
                  </dd>
                </div>
              )}
          </dl>

          <div className="gb-rdv-detail-actions-row">
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="gb-rdv-primary-btn"
            >
              Ouvrir l’itinéraire <ExternalLink size={14} />
            </a>
            <Link href="/coiffures#notre-carte" className="gb-rdv-secondary-btn">
              Carte du salon
            </Link>
          </div>
        </section>
      </div>

      {rendezVous.commentaire && !refusingOpen && (
        <section className="gb-rdv-comment-card">
          <MessageSquare size={18} />
          <div>
            <strong>Commentaire / motif du salon</strong>
            <p>{rendezVous.commentaire}</p>
          </div>
        </section>
      )}

      {mode === "admin" && (
        <section className="admin-insight-card gb-rdv-admin-status-card">
          <header className="admin-insight-heading">
            <div>
              <span>Gestion du rendez-vous</span>
              <h2>Modifier le statut</h2>
            </div>
          </header>
          <p className="gb-rdv-muted">
            La cliente recevra une notification en temps réel et sur sa cloche.
          </p>

          {refusingOpen ? (
            <div className="gb-refusal-box">
              <label htmlFor="detail-refusal-comment">
                Motif du refus (obligatoire)
              </label>
              <textarea
                id="detail-refusal-comment"
                rows={3}
                value={refusalComment}
                onChange={(event) => setRefusalComment(event.target.value)}
                placeholder="Expliquez à la cliente pourquoi le rendez-vous est refusé..."
              />
              <div className="gb-refusal-actions">
                <button
                  type="button"
                  disabled={isUpdating || !refusalComment.trim()}
                  onClick={() =>
                    void applyStatus("refuser", refusalComment.trim())
                  }
                >
                  {isUpdating ? "Envoi..." : "Confirmer le refus"}
                </button>
                <button
                  type="button"
                  className="gb-refusal-cancel"
                  disabled={isUpdating}
                  onClick={() => {
                    setRefusingOpen(false);
                    setRefusalComment("");
                  }}
                >
                  Annuler
                </button>
              </div>
            </div>
          ) : (
            <div className="gb-rdv-status-buttons">
              <button
                type="button"
                className="gb-rdv-status-btn gb-rdv-status-btn-valide"
                disabled={isUpdating}
                onClick={() => void applyStatus("valide", "")}
              >
                Valider
              </button>
              <button
                type="button"
                className="gb-rdv-status-btn gb-rdv-status-btn-confirmer"
                disabled={isUpdating}
                onClick={() => void applyStatus("confirmer", "")}
              >
                Confirmer
              </button>
              <button
                type="button"
                className="gb-rdv-status-btn gb-rdv-status-btn-refuser"
                disabled={isUpdating}
                onClick={() => {
                  setRefusingOpen(true);
                  setRefusalComment(rendezVous.commentaire ?? "");
                }}
              >
                Refuser (avec motif)
              </button>
            </div>
          )}
        </section>
      )}
    </>
  );

  if (mode === "admin") {
    return content;
  }

  return (
    <main className="dashboard-shell gb-rdv-detail-shell">
      <header className="gb-rdv-detail-title">
        <span>Détail de ma réservation</span>
        <h1>Mon rendez-vous</h1>
      </header>
      {content}
    </main>
  );
}
