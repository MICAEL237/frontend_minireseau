import { CalendarCheck } from "lucide-react";

import { AdminPageHeader } from "@/features/admin/components/admin-shell";
import { RendezVousDetails } from "@/features/coiffures/components/rendez-vous-details";
import { RoleGuard } from "@/guards/role.guard";

export const instant = false;

export default async function AdminRendezVousDetailPage({
  params,
}: PageProps<"/admin/rendez-vous/[id]">) {
  const { id } = await params;

  return (
    <RoleGuard role="admin" redirectTo="/users/dashboard">
      <AdminPageHeader
        eyebrow="Détail d'une réservation"
        title="Détails du rendez-vous"
        description="Cliente, date, créneau, choix de coiffure, prix proposé et lieu."
        icon={<CalendarCheck size={26} />}
      />
      {id && <RendezVousDetails id={id} mode="admin" />}
    </RoleGuard>
  );
}
