import { RendezVousDetails } from "@/features/coiffures/components/rendez-vous-details";
import { RoleGuard } from "@/guards/role.guard";

export const instant = false;

export default async function UserRendezVousDetailPage({
  params,
}: PageProps<"/users/rendez-vous/[id]">) {
  const { id } = await params;

  return (
    <RoleGuard role="client" redirectTo="/admin/dashboard">
      {id && <RendezVousDetails id={id} mode="client" />}
    </RoleGuard>
  );
}
