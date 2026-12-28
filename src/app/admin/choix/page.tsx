import { RoleGuard } from "@/guards/role.guard";
import { AdminChoices } from "@/features/admin/components/admin-choices";

export default function AdminChoicesPage() {
  return (
    <RoleGuard role="admin" redirectTo="/users/dashboard">
      <AdminChoices />
    </RoleGuard>
  );
}
