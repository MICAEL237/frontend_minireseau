"use client";

import {
  ArrowLeft,
  CalendarPlus,
  Check,
  Eye,
  MapPin,
  Scissors,
  Sparkles,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useUserStore } from "@/stores/user.store";
import {
  getCoiffureImageUrl,
  getPublicCoiffure,
  listPublicCoiffures,
  type Coiffure,
} from "../services/coiffures.service";

interface CoiffureDetailPageProps {
  id: string;
}

export function CoiffureDetailPage({ id }: CoiffureDetailPageProps) {
  const user = useUserStore((state) => state.user);
  const [coiffure, setCoiffure] = useState<Coiffure | null>(null);
  const [related, setRelated] = useState<Coiffure[]>([]);
  const [activeImage, setActiveImage] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const isAuthenticated = Boolean(user?.id);

  useEffect(() => {
    let active = true;

    Promise.resolve()
      .then(() => getPublicCoiffure(id))
      .then((item) => {
        if (active) setCoiffure(item);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Impossible de charger cette coiffure.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  useEffect(() => {
    let active = true;

    listPublicCoiffures()
      .then((items) => {
        if (active) setRelated(items.filter((item) => item.id !== id).slice(0, 3));
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [id]);

  const images = coiffure?.images ?? [];
  const currentImage = images[activeImage] ?? images[0];
  const bookingHref = `/rendez-vous?coiffureId=${encodeURIComponent(id)}`;

  return (
    <main className="coiffure-detail-page">
      <div className="coiffure-detail-topbar">
        <Link href="/" className="coiffure-detail-back">
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Retour au catalogue</span>
        </Link>
        <span className="coiffure-detail-salon">
          <MapPin size={14} aria-hidden="true" /> GigiBeauty · New Town Palace, Garoua
        </span>
      </div>

      {isLoading ? (
        <section className="coiffure-detail-state" aria-live="polite">
          <span className="coiffure-detail-spinner" />
          <p>Chargement de la coiffure...</p>
        </section>
      ) : error ? (
        <section className="coiffure-detail-state">
          <Scissors size={30} aria-hidden="true" />
          <h1>Cette coiffure n&apos;est pas disponible</h1>
          <p>{error}</p>
          <div className="coiffure-detail-actions">
            <button
              type="button"
              className="coiffure-detail-cta-primary"
              onClick={() => {
                setIsLoading(true);
                setError("");
                setCoiffure(null);
                setActiveImage(0);
                setReloadKey((current) => current + 1);
              }}
            >
              Réessayer
            </button>
            <Link href="/" className="coiffure-detail-cta-secondary">
              Voir le catalogue
            </Link>
          </div>
        </section>
      ) : !coiffure ? (
        <section className="coiffure-detail-state">
          <Scissors size={30} aria-hidden="true" />
          <h1>Coiffure introuvable</h1>
          <p>Cette création n&apos;existe plus ou a été retirée du catalogue.</p>
          <Link href="/" className="coiffure-detail-cta-primary">
            Retour au catalogue
          </Link>
        </section>
      ) : (
        <>
          <section className="coiffure-detail-layout">
            <div className="coiffure-detail-gallery">
              <div className="coiffure-detail-stage">
                {currentImage ? (
                  <>
                    <img
                      className="coiffure-detail-backdrop"
                      src={getCoiffureImageUrl(currentImage)}
                      alt=""
                      aria-hidden="true"
                    />
                    <img
                      className="coiffure-detail-image"
                      src={getCoiffureImageUrl(currentImage)}
                      alt={coiffure.nom || "Coiffure GigiBeauty"}
                    />
                  </>
                ) : (
                  <div className="coiffure-detail-placeholder">
                    <Scissors size={44} aria-hidden="true" />
                    <span>Visuel bientôt disponible</span>
                  </div>
                )}
                {images.length > 1 && (
                  <span className="coiffure-detail-count">
                    <Eye size={13} aria-hidden="true" /> {activeImage + 1} / {images.length}
                  </span>
                )}
              </div>

              {images.length > 1 && (
                <div className="coiffure-detail-thumbs" aria-label="Photos de la coiffure">
                  {images.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      className={`coiffure-detail-thumb${index === activeImage ? " active" : ""}`}
                      onClick={() => setActiveImage(index)}
                      aria-label={`Afficher la photo ${index + 1}`}
                      aria-pressed={index === activeImage}
                    >
                      <img src={getCoiffureImageUrl(image)} alt="" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="coiffure-detail-info">
              <span className="coiffure-detail-eyebrow">Catalogue GigiBeauty</span>
              <h1>{coiffure.nom || "Création GigiBeauty"}</h1>
              <p className="coiffure-detail-price">
                {Number(coiffure.prix).toLocaleString("fr-FR")} <small>FCFA</small>
              </p>
              <p className="coiffure-detail-description">
                Une création réalisée par Giletta au salon GigiBeauty, à New Town Palace
                à Garoua. Choisissez ce modèle, réservez votre créneau et laissez-nous
                sublimer votre beauté.
              </p>

              <ul className="coiffure-detail-highlights">
                <li><Check size={15} aria-hidden="true" /> Prestation sur mesure</li>
                <li><UserRound size={15} aria-hidden="true" /> Accueil par Giletta</li>
                <li><MapPin size={15} aria-hidden="true" /> Au salon ou à domicile</li>
              </ul>

              <div className="coiffure-detail-actions">
                {isAuthenticated ? (
                  <Link href={bookingHref} className="coiffure-detail-cta-primary">
                    <CalendarPlus size={16} aria-hidden="true" />
                    <span>Réserver cette coiffure</span>
                  </Link>
                ) : (
                  <>
                    <Link href="/auth/login" className="coiffure-detail-cta-primary">
                      <CalendarPlus size={16} aria-hidden="true" />
                      <span>Se connecter pour réserver</span>
                    </Link>
                    <Link href="/auth/register" className="coiffure-detail-cta-secondary">
                      Créer un compte
                    </Link>
                  </>
                )}
              </div>

              <div className="coiffure-detail-footer">
                <Sparkles size={15} aria-hidden="true" />
                <span>Votre beauté, notre priorité</span>
              </div>
            </div>
          </section>

          {related.length > 0 && (
            <section className="coiffure-detail-related" aria-label="Autres coiffures">
              <div className="coiffure-detail-related-heading">
                <div>
                  <span>À découvrir aussi</span>
                  <h2>Autres créations</h2>
                </div>
                <Link href="/#catalogue" className="coiffure-detail-related-link">
                  Tout le catalogue
                </Link>
              </div>
              <div className="coiffure-detail-related-grid">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    href={`/coiffures/${encodeURIComponent(item.id)}`}
                    className="coiffure-detail-related-card"
                  >
                    <div className="coiffure-detail-related-image">
                      {item.images?.[0] ? (
                        <img
                          src={getCoiffureImageUrl(item.images[0])}
                          alt={item.nom ?? "Coiffure"}
                        />
                      ) : (
                        <Scissors size={22} aria-hidden="true" />
                      )}
                    </div>
                    <div>
                      <strong>{item.nom || "Création GigiBeauty"}</strong>
                      <small>{Number(item.prix).toLocaleString("fr-FR")} FCFA</small>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}
