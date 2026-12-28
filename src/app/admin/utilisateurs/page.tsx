import { RoleGuard } from "@/guards/role.guard";
import { AdminUsers } from "@/features/admin/components/admin-users";

export default function AdminUsersPage() {
  return (
    <RoleGuard role="admin" redirectTo="/users/dashboard">
      <AdminUsers />
    </RoleGuard>
  );
}
