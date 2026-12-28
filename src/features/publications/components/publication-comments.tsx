"use client";

import { LogIn, MessageCircle, Send, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import {
  createPublicationComment,
  deletePublicationComment,
  getProfileInitials,
  listPublicationComments,
  type PublicationComment,
} from "../services/publications.service";

interface PublicationCommentsProps {
  publicationId: string;
  count: number;
  currentUserId?: string | number;
  currentUserRole?: string;
  onCountChange?: (count: number) => void;
  onError?: (message: string) => void;
}

function formatDate(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function PublicationComments({
  publicationId,
  count,
  currentUserId,
  currentUserRole,
  onCountChange,
  onError,
}: PublicationCommentsProps) {
  const [comments, setComments] = useState<PublicationComment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [content, setContent] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    let active = true;

    listPublicationComments(publicationId)
      .then((items) => {
        if (!active) return;
        setComments(items);
        onCountChange?.(items.length);
      })
      .catch(() => {
        if (!active) return;
        setLocalError("Impossible de charger les commentaires.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [onCountChange, publicationId]);

  async function submitComment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = content.trim();
    if (!value || isSending) return;

    setLocalError("");
    setIsSending(true);
    try {
      const created = await createPublicationComment(publicationId, value);
      const next = [...comments, created];
      setComments(next);
      setContent("");
      onCountChange?.(next.length);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Impossible de publier le commentaire.";
      setLocalError(message);
      onError?.(message);
    } finally {
      setIsSending(false);
    }
  }

  async function removeComment(commentId: string) {
    setLocalError("");
    try {
      await deletePublicationComment(commentId);
      const next = comments.filter((item) => item.id !== commentId);
      setComments(next);
      onCountChange?.(next.length);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Impossible de supprimer le commentaire.";
      setLocalError(message);
      onError?.(message);
    }
  }

  const isAdmin = currentUserRole?.toLowerCase() === "admin";

  return (
    <div className="gb-comments">
      <div className="gb-comments-heading">
        <MessageCircle size={15} />
        <strong>{count} commentaire{count > 1 ? "s" : ""}</strong>
      </div>

      {isLoading && <p className="gb-comments-state">Chargement des commentaires...</p>}
      {!isLoading && comments.length === 0 && (
        <p className="gb-comments-state">Aucun commentaire pour le moment.</p>
      )}

      <div className="gb-comments-list">
        {comments.map((item) => {
          const isSalonReply = item.user?.role === "admin";
          const author =
            [item.user?.prenom, item.user?.nom].filter(Boolean).join(" ") ||
            (isSalonReply ? "GigiBeauty" : "Cliente");
          const canDelete =
            isAdmin || (currentUserId !== undefined && String(item.userId) === String(currentUserId));

          return (
            <div
              key={item.id}
              className={`gb-comment-row ${isSalonReply ? "gb-comment-row-admin" : "gb-comment-row-user"}`}
            >
              <span className="gb-comment-avatar" aria-hidden="true">
                {getProfileInitials(author)}
              </span>
              <div className="gb-comment-bubble">
                <div className="gb-comment-meta">
                  <strong>{author}</strong>
                  <span>{isSalonReply ? "Salon" : "User"} · {formatDate(item.createAt)}</span>
                </div>
                <p>{item.content}</p>
                {canDelete && (
                  <button
                    type="button"
                    className="gb-comment-delete"
                    onClick={() => void removeComment(item.id)}
                    aria-label={`Supprimer le commentaire de ${author}`}
                    title="Supprimer"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {localError && <p className="gb-comments-error">{localError}</p>}

      {currentUserId !== undefined ? (
        <form className="gb-comment-form" onSubmit={submitComment}>
          <input
            value={content}
            maxLength={1000}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Écrire un commentaire..."
            aria-label="Nouveau commentaire"
          />
          <button type="submit" disabled={isSending || !content.trim()}>
            <Send size={15} />
            <span>{isSending ? "..." : "Publier"}</span>
          </button>
        </form>
      ) : (
        <div className="gb-comments-login">
          <LogIn size={15} aria-hidden="true" />
          <span>Envie de réagir ?</span>
          <Link href="/auth/login">Connectez-vous pour commenter</Link>
        </div>
      )}
    </div>
  );
}
