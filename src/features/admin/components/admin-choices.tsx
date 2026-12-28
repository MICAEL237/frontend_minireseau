"use client";

import { Scissors, Sparkles, UserRound } from "lucide-react";
import { useEffect, useState } from "react";

import {
  listTousChoix,
  type ChoixCoiffure,
} from "@/features/coiffures/services/coiffures.service";
import { AdminPageHeader } from "./admin-shell";

export function AdminChoices() {
  const [choix, setChoix] = useState<ChoixCoiffure[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    Promise.resolve()
      .then(() => listTousChoix())
      .then((items) => {
        if (active) setChoix(items);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Impossible de charger les choix.",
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

  return (
    <>
      <AdminPageHeader
        eyebrow="Préférences clientes"
        title="Choix de coiffure"
        description="Coiffures sélectionnées par les clientes et prix proposés."
        icon={<Sparkles size={26} />}
      />

      {error && <div className="register-alert register-alert-error">{error}</div>}

      <section className="admin-insight-card admin-list-panel">
        <header className="admin-insight-heading">
          <div>
            <span>Sélections</span>
            <h2>{isLoading ? "Chargement..." : `${choix.length} choix`}</h2>
          </div>
          <Scissors size={20} />
        </header>

        {isLoading ? (
          <p className="admin-insight-empty">Chargement...</p>
        ) : choix.length === 0 ? (
          <p className="admin-insight-empty">Aucun choix enregistré.</p>
        ) : (
          <div className="admin-record-list">
            {choix.map((item) => {
              const client =
                [item.user?.prenom, item.user?.nom].filter(Boolean).join(" ") ||
                item.user?.email ||
                "Cliente";

              return (
                <article className="admin-record" key={item.id}>
                  <span className="admin-record-icon"><Scissors size={17} /></span>
                  <div className="admin-record-body">
                    <strong>{item.coiffure?.nom ?? "Coiffure choisie"}</strong>
                    <small>
                      <UserRound size={13} /> {client}
                      {" · "}
                      {Number(item.prixPropose).toLocaleString("fr-FR")} FCFA
                    </small>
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
