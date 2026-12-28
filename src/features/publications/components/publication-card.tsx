"use client";

import { Heart, LogIn, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import {
  getProfileInitials,
  getPublicationLikeStatus,
  getPublicationMediaUrl,
  togglePublicationLike,
  type Publication,
} from "../services/publications.service";
import { PublicationComments } from "./publication-comments";

interface PublicationCardProps {
  publication: Publication;
  currentUserId?: string | number;
  currentUserRole?: string;
  defaultShowComments?: boolean;
  actions?: React.ReactNode;
  onError?: (message: string) => void;
}

function formatDate(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function PublicationCard({
  publication,
  currentUserId,
  currentUserRole,
  defaultShowComments = false,
  actions,
  onError,
}: PublicationCardProps) {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(publication._count?.likes ?? 0);
  const [commentCount, setCommentCount] = useState(publication._count?.comments ?? 0);
  const [showComments, setShowComments] = useState(defaultShowComments);
  const [isLiking, setIsLiking] = useState(false);

  useEffect(() => {
    if (currentUserId === undefined) return;
    let active = true;

    getPublicationLikeStatus(publication.id)
      .then((status) => {
        if (!active) return;
        setLiked(status.liked);
        setLikeCount(status.count ?? 0);
      })
      .catch(() => {
        // Le compteur issu de _count reste affiché (0 si aucun like).
      });

    return () => {
      active = false;
    };
  }, [currentUserId, publication.id]);

  async function handleLike() {
    if (isLiking || currentUserId === undefined) return;
    setIsLiking(true);
    try {
      const status = await togglePublicationLike(publication.id);
      setLiked(status.liked);
      setLikeCount(status.count ?? 0);
    } catch (error) {
      onError?.(
        error instanceof Error ? error.message : "Impossible d'enregistrer le like.",
      );
    } finally {
      setIsLiking(false);
    }
  }

  const author =
    [publication.user?.prenom, publication.user?.nom].filter(Boolean).join(" ") ||
    "GigiBeauty";
  const mediaUrl = publication.image
    ? getPublicationMediaUrl(publication.image)
    : "";

  return (
    <article className="client-post gb-publication-card">
      <header className="client-post-header">
        <div className="client-post-brand">{getProfileInitials(author)}</div>
        <div>
          <strong>{author}</strong>
          <span>
            {publication.user?.role === "admin" ? "GigiBeauty · " : ""}
            {formatDate(publication.createAt)}
          </span>
        </div>
        {actions && <div className="gb-publication-actions">{actions}</div>}
      </header>

      {publication.description && <p className="gb-publication-description">{publication.description}</p>}

      {mediaUrl &&
        (publication.mediaType === "video" ? (
          <video
            className="client-post-media-element"
            src={mediaUrl}
            controls
            preload="metadata"
          />
        ) : (
          <img
            className="client-post-media-element"
            src={mediaUrl}
            alt={publication.description ?? "Publication GigiBeauty"}
          />
        ))}

      <div className="client-post-actions">
        <button
          type="button"
          className={liked ? "client-action-liked" : ""}
          onClick={() => void handleLike()}
          disabled={isLiking || currentUserId === undefined}
          aria-pressed={liked}
          title={currentUserId === undefined ? "Connectez-vous pour aimer" : "Aimer"}
        >
          <Heart size={20} fill={liked ? "currentColor" : "none"} />
          <span>{likeCount}</span>
        </button>
        <button
          type="button"
          className={showComments ? "client-action-liked" : ""}
          onClick={() => setShowComments((current) => !current)}
          aria-expanded={showComments}
        >
          <MessageCircle size={20} />
          <span>{commentCount}</span>
        </button>
        {currentUserId === undefined && (
          <Link href="/auth/login" className="gb-post-login-hint">
            <LogIn size={14} aria-hidden="true" />
            Connectez-vous pour aimer et commenter
          </Link>
        )}
      </div>

      {showComments && (
        <PublicationComments
          publicationId={publication.id}
          count={commentCount}
          currentUserId={currentUserId}
          currentUserRole={currentUserRole}
          onCountChange={setCommentCount}
          onError={onError}
        />
      )}
    </article>
  );
}
