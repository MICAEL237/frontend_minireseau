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
      setMessage("Date disponible ajout?e.");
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
      setMessage("Date supprim?e.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Suppression impossible.");
    }
  }

  async function addCreneau() {
    if (!selectedDate || !heureDebut || !heureFin) {
      setError("Choisissez une date, une heure de d?but et une heure de fin.");
      return;
    }
    if (heureDebut >= heureFin) {
      setError("L'heure de fin doit ?tre apr?s l'heure de d?but.");
      return;
    }
    setMessage("");
    setError("");
    try {
      const creneau = await createCreneau(selectedDate, heureDebut, heureFin);
      setDisponibilites((current) =>
        current.map((item) =>
          item.id === selectedDate
            ? {
                ...item,
                creneaux: [...item.creneaux, creneau].sort((a, b) =>
                  a.heureDebut.localeCompare(b.heureDebut),
                ),
              }
            : item,
        ),
      );
      setMessage("Cr?neau ajout? avec succ?s.");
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
      setMessage("Cr?neau supprim?.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Suppression impossible.");
    }
  }

  function formatDateLabel(value: string) {
    return new Date(`${value}T12:00:00`).toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="Planification"
        title="Agenda & cr?neaux"
        description="Ajoutez d'abord une date disponible, puis cr?ez les cr?neaux horaires qui vont avec cette date."
        icon={<CalendarDays size={26} />}
      />

      {message && <div className="register-alert register-alert-success">{message}</div>}
      {error && <div className="register-alert register-alert-error">{error}</div>}

      <section className="admin-coiffure-create" id="disponibilites">
        <header>
          <div>
            <span>?tape 1</span>
            <h2>Ouvrir une date disponible</h2>
          </div>
          <CalendarDays size={22} />
        </header>
        <div className="admin-inline-form">
          <label>
            Date ? ouvrir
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
        <p className="admin-form-help">
          La date appara?t ensuite dans la liste ci-dessous pour y ajouter des cr?neaux.
        </p>
      </section>

      <section className="admin-coiffure-create" id="ajout-creneau">
        <header>
          <div>
            <span>?tape 2</span>
            <h2>Ajouter un cr?neau horaire</h2>
          </div>
          <Clock3 size={22} />
        </header>
        <div className="admin-inline-form admin-inline-form-slots">
          <label className="admin-slot-date-field">
            Date concern?e
            <select
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
              disabled={disponibilites.length === 0}
            >
              <option value="">
                {disponibilites.length === 0
                  ? "Ajoutez d'abord une date"
                  : "Choisir une date"}
              </option>
              {disponibilites.map((item) => (
                <option key={item.id} value={item.id}>
                  {formatDateLabel(item.date)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Heure de d?but
            <input
              type="time"
              value={heureDebut}
              onChange={(event) => setHeureDebut(event.target.value)}
            />
          </label>
          <label>
            Heure de fin
            <input
              type="time"
              value={heureFin}
              onChange={(event) => setHeureFin(event.target.value)}
            />
          </label>
          <button type="button" onClick={() => void addCreneau()} disabled={!selectedDate}>
            <Plus size={15} /> Ajouter le cr?neau
          </button>
        </div>
        <p className="admin-form-help">
          Exemple : date du 12 janvier, d?but <strong>09:00</strong>, fin <strong>10:30</strong>.
          Le cr?neau sera propos? aux clients pour la date choisie.
        </p>
      </section>

      <section className="admin-insight-card admin-list-panel" id="creneaux">
        <header className="admin-insight-heading">
          <div>
            <span>Dates ouvertes</span>
            <h2>Dates et cr?neaux configur?s</h2>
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
                  <CalendarDays size={15} /> {formatDateLabel(item.date)}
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
                  <small>Aucun cr?neau pour cette date. Utilisez le formulaire ?Ajouter un cr?neau horaire? ci-dessus.</small>
                ) : (
                  item.creneaux.map((creneau) => (
                    <span className="admin-agenda-slot" key={creneau.id}>
                      <Clock3 size={13} /> {creneau.heureDebut} - {creneau.heureFin}
                      <button
                        type="button"
                        onClick={() => void removeCreneau(creneau.id)}
                        aria-label={`Supprimer le cr?neau ${creneau.heureDebut} - ${creneau.heureFin}`}
                      >
                        <Trash2 size={12} />
                      </button>
                    </span>
                  ))
                )}
              </div>

              <div className="admin-agenda-day-actions">
                <button
                  type="button"
                  className="admin-agenda-pick-btn"
                  onClick={() => {
                    setSelectedDate(item.id);
                    const target = document.getElementById("ajout-creneau");
                    target?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                >
                  <Plus size={13} /> Ajouter un cr?neau pour cette date
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
