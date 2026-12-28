"use client";

import { Scissors, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import {
  createCoiffure,
  deleteCoiffure,
  getCoiffureImageUrl,
  listCoiffures,
  updateCoiffure,
  type Coiffure,
} from "@/features/coiffures/services/coiffures.service";
import { AdminPageHeader } from "./admin-shell";

export function AdminCoiffures() {
  const [coiffures, setCoiffures] = useState<Coiffure[]>([]);
  const [nom, setNom] = useState("");
  const [prix, setPrix] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [editingId, setEditingId] = useState("");
  const [editingNom, setEditingNom] = useState("");
  const [editingPrix, setEditingPrix] = useState("");
  const [editingImages, setEditingImages] = useState<File[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const imageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;

    Promise.resolve()
      .then(() => listCoiffures())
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
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function submitCoiffure(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    const numericPrice = Number(prix);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError("Le prix doit être supérieur à zéro.");
      return;
    }
    if (images.length === 0) {
      setError("Ajoutez au moins une image.");
      return;
    }
    if (images.length > 3) {
      setError("Vous ne pouvez ajouter que trois images.");
      return;
    }

    try {
      const coiffure = await createCoiffure(nom, numericPrice, images);
      setCoiffures((current) => [coiffure, ...current]);
      setNom("");
      setPrix("");
      setImages([]);
      if (imageInputRef.current) imageInputRef.current.value = "";
      setMessage("Coiffure créée avec succès.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Création impossible.");
    }
  }

  async function saveCoiffure(id: string) {
    const numericPrice = Number(editingPrix);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError("Le prix doit être supérieur à zéro.");
      return;
    }

    try {
      const updated = await updateCoiffure(id, {
        nom: editingNom,
        prix: numericPrice,
        images: editingImages.length ? editingImages : undefined,
      });
      setCoiffures((current) =>
        current.map((coiffure) => (coiffure.id === id ? updated : coiffure)),
      );
      setEditingId("");
      setEditingImages([]);
      setMessage("Coiffure modifiée avec succès.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Modification impossible.");
    }
  }

  async function removeCoiffure(id: string) {
    setMessage("");
    setError("");
    try {
      await deleteCoiffure(id);
      setCoiffures((current) => current.filter((coiffure) => coiffure.id !== id));
      setMessage("Coiffure supprimée.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Suppression impossible.");
    }
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="Catalogue beauté"
        title="Gestion des coiffures"
        description="Ajoutez, modifiez ou retirez les coiffures présentées sur la page publique du salon."
        icon={<Scissors size={26} />}
      />

      {message && <div className="register-alert register-alert-success">{message}</div>}
      {error && <div className="register-alert register-alert-error">{error}</div>}

      <section className="admin-coiffure-create" id="nouvelle-coiffure">
        <header>
          <div>
            <span>Ajouter</span>
            <h2>Nouvelle coiffure</h2>
          </div>
        </header>
        <form onSubmit={submitCoiffure}>
          <label>
            Nom
            <input
              value={nom}
              onChange={(event) => setNom(event.target.value)}
              placeholder="Ex. Coiffure classique"
            />
          </label>
          <label>
            Prix (FCFA)
            <input
              type="number"
              min="1"
              value={prix}
              onChange={(event) => setPrix(event.target.value)}
              placeholder="15000"
            />
          </label>
          <label>
            Images — maximum 3
            <input
              ref={imageInputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={(event) =>
                setImages(Array.from(event.target.files ?? []).slice(0, 3))
              }
            />
          </label>
          <button type="submit">Créer la coiffure</button>
        </form>
      </section>

      <section className="admin-coiffures-grid">
        {loading && <p>Chargement...</p>}
        {!loading && coiffures.length === 0 && <p>Aucune coiffure.</p>}
        {coiffures.map((coiffure) => (
          <article className="admin-coiffure-card" key={coiffure.id}>
            {coiffure.images?.[0] ? (
              <img
                src={getCoiffureImageUrl(coiffure.images[0])}
                alt={coiffure.nom ?? "Coiffure"}
              />
            ) : (
              <div><Scissors size={28} /></div>
            )}
            {editingId === coiffure.id ? (
              <div className="admin-coiffure-edit">
                <input
                  value={editingNom}
                  onChange={(event) => setEditingNom(event.target.value)}
                  placeholder="Nom"
                />
                <input
                  type="number"
                  min="1"
                  value={editingPrix}
                  onChange={(event) => setEditingPrix(event.target.value)}
                  placeholder="Prix"
                />
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(event) =>
                    setEditingImages(Array.from(event.target.files ?? []).slice(0, 3))
                  }
                />
                <div>
                  <button type="button" onClick={() => setEditingId("")}>Annuler</button>
                  <button type="button" onClick={() => void saveCoiffure(coiffure.id)}>
                    Enregistrer
                  </button>
                </div>
              </div>
            ) : (
              <div className="admin-coiffure-card-info">
                <strong>{coiffure.nom || "Coiffure GigiBeauty"}</strong>
                <span>{Number(coiffure.prix).toLocaleString("fr-FR")} FCFA</span>
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(coiffure.id);
                      setEditingNom(coiffure.nom ?? "");
                      setEditingPrix(String(coiffure.prix));
                    }}
                  >
                    Modifier
                  </button>
                  <button type="button" onClick={() => void removeCoiffure(coiffure.id)}>
                    <Trash2 size={15} /> Supprimer
                  </button>
                </div>
              </div>
            )}
          </article>
        ))}
      </section>
    </>
  );
}
