"use client";

import { CalendarCheck, CalendarDays, Clock3, Eye, MapPin, Scissors, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  listTousRendezVous,
  updateRendezVousStatus,
  type RendezVous,
  type RendezVousStatus,
} from "@/features/coiffures/services/coiffures.service";
import { useNotificationStore } from "@/stores/notification.store";
import { AdminPageHeader } from "./admin-shell";

function formatDate(value?: string) {
  if (!value) return "Date non précisée";
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00` : value;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

const STATUS_LABELS: Record<RendezVousStatus, string> = {
  valide: "Validé",
  confirmer: "Confirmé",
  refuser: "Refusé",
};

export function AdminAppointments() {
  const [rendezVous, setRendezVous] = useState<RendezVous[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | RendezVousStatus>("all");
  const [updatingId, setUpdatingId] = useState("");
  const [refusingId, setRefusingId] = useState("");
  const [refusalComment, setRefusalComment] = useState("");
  const [feedback, setFeedback] = useState("");
  const lastReceived = useNotificationStore((state) => state.lastReceived);
  const lastRendezVousUpdate = useNotificationStore(
    (state) => state.lastRendezVousUpdate,
  );
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    let active = true;

    listTousRendezVous()
      .then((items) => {
        if (active) setRendezVous(items);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Impossible de charger les rendez-vous.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
      isMountedRef.current = false;
    };
  }, []);

  // Actualisation en direct : nouveau rendez-vous, changement de statut ou choix de coiffure
  useEffect(() => {
    if (!lastReceived && !lastRendezVousUpdate) return;
    if (
      lastReceived &&
      !lastRendezVousUpdate &&
      lastReceived.type !== "rendez_vous_cree" &&
      lastReceived.type !== "rendez_vous_statut"
    ) {
      return;
    }

    listTousRendezVous()
      .then((items) => {
        if (isMountedRef.current) setRendezVous(items);
      })
      .catch(() => undefined);
  }, [lastReceived, lastRendezVousUpdate]);

  async function applyStatus(
    item: RendezVous,
    status: RendezVousStatus,
    commentaire?: string,
  ) {
    setUpdatingId(item.id);
    setError("");
    setFeedback("");
    try {
      const updated = await updateRendezVousStatus(item.id, status, commentaire);
      setRendezVous((current) =>
        current.map((entry) => (entry.id === item.id ? updated : entry)),
      );
      setRefusingId("");
      setRefusalComment("");
      setFeedback(
        `Statut mis à jour : ${STATUS_LABELS[status]}. Le client a été notifié en temps réel.`,
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Impossible de modifier le statut du rendez-vous.",
      );
    } finally {
      setUpdatingId("");
    }
  }

  function handleStatusChange(item: RendezVous, value: RendezVousStatus) {
    if (value === "refuser") {
      setRefusingId(item.id);
      setRefusalComment(item.status === "refuser" ? item.commentaire ?? "" : "");
      setFeedback("");
      return;
    }

    if (refusingId === item.id) {
      setRefusingId("");
      setRefusalComment("");
    }
    void applyStatus(item, value, "");
  }

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return rendezVous.filter((item) => {
      if (statusFilter !== "all" && (item.status ?? "valide") !== statusFilter) {
        return false;
      }
      if (!search) return true;
      const client = [item.user?.prenom, item.user?.nom, item.user?.email]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      const coiffure = item.choix?.coiffure?.nom?.toLowerCase() ?? "";
      const date = item.date?.date?.toLowerCase() ?? "";
      const lieu = item.lieu?.toLowerCase() ?? "";
      return (
        client.includes(search) ||
        coiffure.includes(search) ||
        date.includes(search) ||
        lieu.includes(search)
      );
    });
  }, [query, rendezVous, statusFilter]);

  return (
    <>
      <AdminPageHeader
        eyebrow="Carnet de RDV du salon"
        title="Carnet de rendez-vous"
        description="Toutes les réservations des clientes GigiBeauty : cliquez sur « Détails » pour ouvrir la fiche complète."
        icon={<CalendarCheck size={26} />}
      />

      {error && <div className="register-alert register-alert-error">{error}</div>}
      {feedback && <div className="register-alert register-alert-success">{feedback}</div>}

      <section className="admin-insight-card admin-list-panel">
        <header className="admin-insight-heading">
          <div>
            <span>Carnet de RDV</span>
            <h2>{isLoading ? "Chargement..." : `${filtered.length} rendez-vous`}</h2>
          </div>
          <CalendarDays size={20} />
        </header>

        <div className="flex flex-wrap items-center gap-3">
          <label className="admin-search-field flex-1 min-w-[220px]">
            <Search size={16} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher par cliente, coiffure, lieu ou date..."
              aria-label="Rechercher un rendez-vous"
            />
          </label>
          <select
            className="gb-status-select"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as "all" | RendezVousStatus)
            }
            aria-label="Filtrer le carnet par statut"
          >
            <option value="all">Tous les statuts</option>
            <option value="valide">Validé</option>
            <option value="confirmer">Confirmé</option>
            <option value="refuser">Refusé</option>
          </select>
        </div>

        {isLoading ? (
          <p className="admin-insight-empty">Chargement...</p>
        ) : filtered.length === 0 ? (
          <p className="admin-insight-empty">Aucun rendez-vous à afficher.</p>
        ) : (
          <div className="admin-record-list">
            {filtered.map((item) => {
              const client =
                [item.user?.prenom, item.user?.nom].filter(Boolean).join(" ") ||
                item.user?.email ||
                "Cliente";
              const currentStatus = item.status ?? "valide";
              const isRefusing = refusingId === item.id;
              const isUpdating = updatingId === item.id;

              return (
                <article className="admin-record admin-rdv-record" key={item.id}>
                  <span className="admin-record-icon"><CalendarCheck size={17} /></span>
                  <div className="admin-record-body">
                    <Link href={`/admin/rendez-vous/${item.id}`}>
                      <strong>{client}</strong>
                    </Link>
                    <small>
                      <CalendarDays size={13} /> {formatDate(item.date?.date)}
                      {" · "}
                      <Clock3 size={13} />{" "}
                      {item.creneau
                        ? `${item.creneau.heureDebut} - ${item.creneau.heureFin}`
                        : "Horaire non précisé"}
                    </small>
                    <small>
                      <MapPin size={13} />{" "}
                      {item.lieu || "GigiBeauty · New Town Palace, Garoua, Cameroun"}
                    </small>
                    {item.choix?.coiffure ? (
                      <small>
                        <Scissors size={13} /> {item.choix.coiffure.nom || "Coiffure"} ·{" "}
                        {Number(item.choix.prixPropose).toLocaleString("fr-FR")} FCFA proposés
                        {item.choix.coiffure.prix !== undefined &&
                          ` (catalogue : ${Number(item.choix.coiffure.prix).toLocaleString("fr-FR")} FCFA)`}
                      </small>
                    ) : (
                      <small>
                        <Scissors size={13} /> Choix de coiffure en attente
                      </small>
                    )}
                    {item.commentaire && !isRefusing && (
                      <small className="gb-rdv-commentaire">
                        Motif : {item.commentaire}
                      </small>
                    )}

                    {isRefusing && (
                      <div className="gb-refusal-box">
                        <label htmlFor={`refusal-${item.id}`}>
                          Motif du refus (obligatoire)
                        </label>
                        <textarea
                          id={`refusal-${item.id}`}
                          value={refusalComment}
                          onChange={(event) => setRefusalComment(event.target.value)}
                          placeholder="Expliquez à la cliente pourquoi le rendez-vous est refusé..."
                          rows={2}
                        />
                        <div className="gb-refusal-actions">
                          <button
                            type="button"
                            disabled={isUpdating || !refusalComment.trim()}
                            onClick={() =>
                              void applyStatus(
                                item,
                                "refuser",
                                refusalComment.trim(),
                              )
                            }
                          >
                            {isUpdating ? "Envoi..." : "Confirmer le refus"}
                          </button>
                          <button
                            type="button"
                            className="gb-refusal-cancel"
                            disabled={isUpdating}
                            onClick={() => {
                              setRefusingId("");
                              setRefusalComment("");
                            }}
                          >
                            Annuler
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="admin-record-side">
                    <span className={`gb-status-badge rdv-status-${currentStatus}`}>
                      {STATUS_LABELS[currentStatus]}
                    </span>
                    <select
                      className="gb-status-select"
                      value={isRefusing ? "refuser" : currentStatus}
                      disabled={isUpdating}
                      aria-label={`Statut du rendez-vous de ${client}`}
                      onChange={(event) =>
                        handleStatusChange(
                          item,
                          event.target.value as RendezVousStatus,
                        )
                      }
                    >
                      <option value="valide">Valider</option>
                      <option value="confirmer">Confirmer</option>
                      <option value="refuser">Refuser</option>
                    </select>
                    <Link
                      href={`/admin/rendez-vous/${item.id}`}
                      className="gb-rdv-detail-link"
                    >
                      <Eye size={13} /> Détails
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
