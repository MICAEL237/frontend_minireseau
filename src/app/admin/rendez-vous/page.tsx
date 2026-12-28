import { RoleGuard } from "@/guards/role.guard";
import { AdminAppointments } from "@/features/admin/components/admin-appointments";

export default function AdminRendezVousPage() {
  return (
    <RoleGuard role="admin" redirectTo="/users/dashboard">
      <AdminAppointments />
    </RoleGuard>
  );
}
