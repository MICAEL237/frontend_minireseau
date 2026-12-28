import { RoleGuard } from "@/guards/role.guard";
import { UserDashboard } from "@/features/users/components/user-dashboard";

export default function DashboardPage() {
  return (
    <RoleGuard role="client" redirectTo="/admin/dashboard">
      <UserDashboard />
    </RoleGuard>
  );
}
