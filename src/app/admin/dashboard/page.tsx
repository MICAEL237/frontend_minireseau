import { RoleGuard } from "@/guards/role.guard";
import { AdminOverview } from "@/features/admin/components/admin-overview";

export default function AdminDashboardPage() {
  return (
    <RoleGuard role="admin" redirectTo="/users/dashboard">
      <AdminOverview />
    </RoleGuard>
  );
}
