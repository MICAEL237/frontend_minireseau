import { Suspense } from "react";

import { RoleGuard } from "@/guards/role.guard";
import { BookingForm } from "@/features/coiffures/components/booking-form";

export default function RendezVousPage() {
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
                <p className="rdv-field-hint">Chargement du formulaire...</p>
              </section>
            </main>
          </div>
        }
      >
        <BookingForm />
      </Suspense>
    </RoleGuard>
  );
}
