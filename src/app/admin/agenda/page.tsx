import { RoleGuard } from "@/guards/role.guard";
import { AdminAgenda } from "@/features/admin/components/admin-agenda";

export default function AdminAgendaPage() {
  return (
    <RoleGuard role="admin" redirectTo="/users/dashboard">
      <AdminAgenda />
    </RoleGuard>
  );
}
