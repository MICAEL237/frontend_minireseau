import { RoleGuard } from "@/guards/role.guard";
import { AdminCoiffures } from "@/features/admin/components/admin-coiffures";

export default function AdminCoiffuresPage() {
  return (
    <RoleGuard role="admin" redirectTo="/users/dashboard">
      <AdminCoiffures />
    </RoleGuard>
  );
}
