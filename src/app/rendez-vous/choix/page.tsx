import { Suspense } from "react";

import { RoleGuard } from "@/guards/role.guard";
import { CoiffureChoiceForm } from "@/features/coiffures/components/coiffure-choice-form";

export default function RendezVousChoixPage() {
  return (
    <RoleGuard role="client" redirectTo="/admin/dashboard">
      <Suspense
        fallback={
          <div className="register-shell">
            <div className="register-orb register-orb-one" />
            <div className="register-orb register-orb-two" />
            <div className="register-orb register-orb-three" />
            <main className="register-layout">
              <section className="register-card">
                <p className="rdv-field-hint">Chargement de votre choix...</p>
              </section>
            </main>
          </div>
        }
      >
        <CoiffureChoiceForm />
      </Suspense>
    </RoleGuard>
  );
}
