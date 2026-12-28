"use client";

import { CalendarDays, Clock3, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

import {
  createCreneau,
  createDisponibilite,
  deleteCreneau,
  deleteDisponibilite,
  listDisponibilites,
  type Disponibilite,
} from "@/features/coiffures/services/coiffures.service";
import { AdminPageHeader } from "./admin-shell";

export function AdminAgenda() {
  const [disponibilites, setDisponibilites] = useState<Disponibilite[]>([]);
  const [date, setDate] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [heureDebut, setHeureDebut] = useState("09:00");
  const [heureFin, setHeureFin] = useState("10:00");
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    Promise.resolve()
      .then(() => listDisponibilites())
      .then((items) => {
        if (active) {
          setDisponibilites(items);
          setSelectedDate((current) => current || items[0]?.id || "");
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Impossible de charger l'agenda.",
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

  async function addDisponibilite() {
    if (!date) return;
    setMessage("");
    setError("");
    try {
      const added = await createDisponibilite(date);
      setDisponibilites((current) =>
        [...current, added].sort((a, b) => a.date.localeCompare(b.date)),
      );
      setSelectedDate(added.id);
      setDate("");
      setMessage("Date disponible ajoutée.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Ajout impossible.");
    }
  }

  async function removeDisponibilite(id: string) {
    setMessage("");
    setError("");
    try {
      await deleteDisponibilite(id);
      setDisponibilites((current) => current.filter((item) => item.id !== id));
      if (selectedDate === id) setSelectedDate("");
      setMessage("Date supprimée.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Suppression impossible.");
    }
  }

  async function addCreneau() {
    if (!selectedDate || !heureDebut || !heureFin) {
      setError("Choisissez une date et les deux heures.");
      return;
    }
    setMessage("");
    setError("");
    try {
      const creneau = await createCreneau(selectedDate, heureDebut, heureFin);
      setDisponibilites((current) =>
        current.map((item) =>
          item.id === selectedDate
            ? { ...item, creneaux: [...item.creneaux, creneau] }
            : item,
        ),
      );
      setMessage("Créneau ajouté.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Ajout impossible.");
    }
  }

  async function removeCreneau(creneauId: string) {
    setMessage("");
    setError("");
    try {
      await deleteCreneau(creneauId);
      setDisponibilites((current) =>
        current.map((item) => ({
          ...item,
          creneaux: item.creneaux.filter((creneau) => creneau.id !== creneauId),
        })),
      );
      setMessage("Créneau supprimé.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Suppression impossible.");
    }
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="Planification"
        title="Agenda & créneaux"
        description="Définissez les dates et horaires proposés à la réservation."
        icon={<CalendarDays size={26} />}
      />

      {message && <div className="register-alert register-alert-success">{message}</div>}
      {error && <div className="register-alert register-alert-error">{error}</div>}

      <section className="admin-coiffure-create" id="disponibilites">
        <header>
          <div>
            <span>Ouvrir une date</span>
            <h2>Nouvelle disponibilité</h2>
          </div>
          <CalendarDays size={22} />
        </header>
        <div className="admin-inline-form">
          <label>
            Date
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </label>
          <button type="button" onClick={() => void addDisponibilite()} disabled={!date}>
            <Plus size={16} /> Ajouter la date
          </button>
        </div>
      </section>

      <section className="admin-insight-card admin-list-panel" id="creneaux">
        <header className="admin-insight-heading">
          <div>
            <span>Créneaux</span>
            <h2>Horaires par date</h2>
          </div>
          <Clock3 size={20} />
        </header>

        {isLoading && <p className="admin-insight-empty">Chargement...</p>}
        {!isLoading && disponibilites.length === 0 && (
          <p className="admin-insight-empty">Aucune date disponible pour le moment.</p>
        )}

        <div className="admin-agenda-list">
          {disponibilites.map((item) => (
            <article className="admin-agenda-day" key={item.id}>
              <header>
                <strong>
                  <CalendarDays size={15} />{" "}
                  {new Date(`${item.date}T12:00:00`).toLocaleDateString("fr-FR", {
                    weekday: "long",
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </strong>
                <button
                  type="button"
                  className="admin-ban-button"
                  onClick={() => void removeDisponibilite(item.id)}
                  aria-label="Supprimer cette date"
                  title="Supprimer la date"
                >
                  <Trash2 size={15} />
                </button>
              </header>

              <div className="admin-agenda-slots">
                {item.creneaux.length === 0 ? (
                  <small>Aucun créneau</small>
                ) : (
                  item.creneaux.map((creneau) => (
                    <span className="admin-agenda-slot" key={creneau.id}>
                      <Clock3 size={13} /> {creneau.heureDebut} - {creneau.heureFin}
                      <button
                        type="button"
                        onClick={() => void removeCreneau(creneau.id)}
                        aria-label={`Supprimer le créneau ${creneau.heureDebut}`}
                      >
                        <Trash2 size={12} />
                      </button>
                    </span>
                  ))
                )}
              </div>

              {selectedDate === item.id && (
                <div className="admin-inline-form admin-inline-form-compact">
                  <label>
                    Début
                    <input
                      type="time"
                      value={heureDebut}
                      onChange={(event) => setHeureDebut(event.target.value)}
                    />
                  </label>
                  <label>
                    Fin
                    <input
                      type="time"
                      value={heureFin}
                      onChange={(event) => setHeureFin(event.target.value)}
                    />
                  </label>
                  <button type="button" onClick={() => void addCreneau()}>
                    <Plus size={15} /> Ajouter
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
