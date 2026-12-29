import type { Metadata } from "next";

import { MaReineExperience } from "@/features/admin/components/ma-reine-experience";
import { RoleGuard } from "@/guards/role.guard";

export const instant = false;

export const metadata: Metadata = {
  title: "Pour ma reine · GigiBeauty",
};

export default function MaReinePage() {
  return (
    <RoleGuard role="admin" redirectTo="/users/dashboard">
      <MaReineExperience />
    </RoleGuard>
  );
}
