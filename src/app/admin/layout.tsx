import { Suspense } from "react";

import { AppNavigation } from "@/components/app-navigation";
import { AdminShell } from "@/features/admin/components/admin-shell";

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="app-shell admin-app-shell">
      <Suspense fallback={null}>
        <AppNavigation />
      </Suspense>
      <Suspense fallback={null}>
        <AdminShell>{children}</AdminShell>
      </Suspense>
    </div>
  );
}
