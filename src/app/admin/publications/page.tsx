import { RoleGuard } from "@/guards/role.guard";
import { AdminPublications } from "@/features/admin/components/admin-publications";

export default function AdminPublicationsPage() {
  return (
    <RoleGuard role="admin" redirectTo="/users/dashboard">
      <AdminPublications />
    </RoleGuard>
  );
}
