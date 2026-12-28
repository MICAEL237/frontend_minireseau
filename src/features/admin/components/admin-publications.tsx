"use client";

import { FilePenLine, ImagePlus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useUserStore } from "@/stores/user.store";
import {
  createPublication,
  deletePublication,
  getPublicationMediaUrl,
  listPublications,
  updatePublication,
  type Publication,
} from "@/features/publications/services/publications.service";
import { PublicationCard } from "@/features/publications/components/publication-card";
import { AdminPageHeader } from "./admin-shell";

export function AdminPublications() {
  const user = useUserStore((state) => state.user);
  const [publications, setPublications] = useState<Publication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [description, setDescription] = useState("");
  const [media, setMedia] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [editingId, setEditingId] = useState("");
  const [editingDescription, setEditingDescription] = useState("");
  const [editingMedia, setEditingMedia] = useState<File | null>(null);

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

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  function selectMedia(file: File | null) {
    setMessage("");
    setError("");

    if (!file) {
      setMedia(null);
      setPreviewUrl("");
      return;
    }

    if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
      setError("Choisissez uniquement une image ou une vidéo.");
      return;
    }
    if (file.size > 100 * 1024 * 1024) {
      setError("Ce fichier dépasse la taille maximale de 100 Mo.");
      return;
    }

    setMedia(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function clearMedia() {
    setMedia(null);
    setPreviewUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function submitPublication(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    if (!media) {
      setError("Une image ou une vidéo est obligatoire.");
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await createPublication(description, media);
      setPublications((current) => [created, ...current]);
      setDescription("");
      clearMedia();
      setMessage("Publication créée avec succès.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Impossible de créer la publication.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function removePublication(id: string) {
    setMessage("");
    setError("");
    try {
      await deletePublication(id);
      setPublications((current) => current.filter((item) => item.id !== id));
      setMessage("Publication supprimée.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Impossible de supprimer la publication.",
      );
    }
  }

  function startEdit(publication: Publication) {
    setEditingId(publication.id);
    setEditingDescription(publication.description ?? "");
    setEditingMedia(null);
    setMessage("");
    setError("");
  }

  async function saveEdit(id: string) {
    setMessage("");
    setError("");
    try {
      const updated = await updatePublication(id, editingDescription, editingMedia);
      setPublications((current) => current.map((item) => (item.id === id ? updated : item)));
      setEditingId("");
      setEditingMedia(null);
      setMessage("Publication modifiée avec succès.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Impossible de modifier la publication.",
      );
    }
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="Contenu GigiBeauty"
        title="Gestion des publications"
        description="Publiez les actualités du salon et suivez les likes et commentaires réels."
        icon={<FilePenLine size={26} />}
      />

      {message && <div className="register-alert register-alert-success">{message}</div>}
      {error && <div className="register-alert register-alert-error">{error}</div>}

      <section className="admin-publication-panel" id="publications">
        <header className="admin-publication-heading">
          <div>
            <span>Nouveau contenu</span>
            <h2>Créer une publication</h2>
          </div>
          <ImagePlus size={22} />
        </header>

        <form className="admin-publication-form" onSubmit={submitPublication}>
          <div className="admin-publication-media-column">
            <div className="admin-publication-section-title">
              <span>1</span>
              <div>
                <strong>Choisir le contenu</strong>
                <small>Image ou vidéo — maximum 100 Mo</small>
              </div>
            </div>

            {previewUrl ? (
              <div className="admin-media-preview">
                {media?.type.startsWith("video/") ? (
                  <video src={previewUrl} controls preload="metadata" />
                ) : (
                  <img src={previewUrl} alt="Aperçu de la publication" />
                )}
                <button type="button" onClick={clearMedia} aria-label="Retirer le média">
                  <X size={18} />
                </button>
                <div className="admin-media-preview-info">
                  <strong>{media?.name}</strong>
                  <span>{media ? `${Math.max(1, Math.round(media.size / 1024 / 1024))} Mo` : ""}</span>
                </div>
              </div>
            ) : (
              <label
                htmlFor="admin-publication-media"
                className={`admin-media-dropzone${isDragging ? " admin-media-dropzone-dragging" : ""}`}
                onDragOver={(event) => {
                  event.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setIsDragging(false);
                  selectMedia(event.dataTransfer.files?.[0] ?? null);
                }}
              >
                <span className="admin-media-dropzone-icon"><ImagePlus size={25} /></span>
                <strong>Ajouter une image ou une vidéo</strong>
                <small>Glissez le fichier ici ou cliquez pour parcourir</small>
                <span className="admin-media-dropzone-action">Choisir un fichier</span>
              </label>
            )}

            <input
              ref={fileInputRef}
              id="admin-publication-media"
              className="admin-media-input"
              type="file"
              accept="image/*,video/*"
              onChange={(event) => selectMedia(event.target.files?.[0] ?? null)}
            />
          </div>

          <div className="admin-publication-copy-column">
            <div className="admin-publication-section-title">
              <span>2</span>
              <div>
                <strong>Ajouter une description</strong>
                <small>Optionnel mais recommandé</small>
              </div>
            </div>
            <label className="admin-description-label" htmlFor="admin-publication-description">
              Texte de la publication
            </label>
            <textarea
              id="admin-publication-description"
              value={description}
              maxLength={500}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Ex. Découvrez notre nouvelle coiffure du mois..."
            />
            <div className="admin-description-counter">{description.length}/500</div>

            <div className="admin-publication-actions">
              <button
                type="button"
                onClick={() => {
                  clearMedia();
                  setDescription("");
                }}
                disabled={!media && !description}
              >
                Effacer
              </button>
              <button type="submit" disabled={isSubmitting || !media}>
                {isSubmitting ? "Publication en cours..." : "Publier maintenant"}
              </button>
            </div>
          </div>
        </form>

        <div className="admin-publications-list">
          <div className="admin-subheading">
            <h3>Publications existantes</h3>
            <span>{isLoading ? "—" : publications.length}</span>
          </div>
          {isLoading && <p>Chargement des publications...</p>}
          {!isLoading && publications.length === 0 && (
            <p>Aucune publication pour le moment.</p>
          )}

          {publications.map((publication) => (
            <div key={publication.id} className="admin-publication-manage">
              <PublicationCard
                publication={publication}
                currentUserId={user?.id}
                currentUserRole={user?.role}
                onError={setError}
                actions={
                  <>
                    <button type="button" onClick={() => startEdit(publication)}>
                      Modifier
                    </button>
                    <button type="button" onClick={() => void removePublication(publication.id)}>
                      Supprimer
                    </button>
                  </>
                }
              />

              {editingId === publication.id && (
                <div className="admin-publication-edit-panel">
                  <div className="admin-publication-section-title">
                    <span>✎</span>
                    <div>
                      <strong>Modifier la publication</strong>
                      <small>La description et le média peuvent être mis à jour</small>
                    </div>
                  </div>
                  <textarea
                    value={editingDescription}
                    maxLength={500}
                    onChange={(event) => setEditingDescription(event.target.value)}
                    aria-label="Nouvelle description"
                  />
                  {publication.image && !editingMedia && (
                    <img
                      className="admin-publication-edit-thumb"
                      src={getPublicationMediaUrl(publication.image)}
                      alt="Média actuel"
                    />
                  )}
                  <input
                    type="file"
                    accept="image/*,video/*"
                    onChange={(event) => setEditingMedia(event.target.files?.[0] ?? null)}
                    aria-label="Remplacer le média"
                  />
                  <div className="admin-publication-edit-actions">
                    <button type="button" onClick={() => setEditingId("")}>Annuler</button>
                    <button type="button" onClick={() => void saveEdit(publication.id)}>Enregistrer</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
