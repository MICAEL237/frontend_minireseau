"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useUserStore } from "@/stores/user.store";

export type UserRole = "admin" | "client";

interface RoleGuardProps {
  role: UserRole;
  redirectTo: string;
  children: React.ReactNode;
}

function normalizeRole(role?: string): UserRole {
  return role?.toLowerCase() === "admin" ? "admin" : "client";
}

export function RoleGuard({ role, redirectTo, children }: RoleGuardProps) {
  const router = useRouter();
  const user = useUserStore((state) => state.user);
  const isLoading = useUserStore((state) => state.isLoading);
  const loadUser = useUserStore((state) => state.loadUser);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    let active = true;

    if (!user) {
      void loadUser().finally(() => {
        if (active) setAuthChecked(true);
      });
      return () => {
        active = false;
      };
    }

    if (normalizeRole(user.role) !== role) {
      router.replace(redirectTo);
    }
    return undefined;
  }, [loadUser, role, router, redirectTo, user]);

  useEffect(() => {
    if (authChecked && !user && !isLoading) {
      router.replace("/auth/login");
    }
  }, [authChecked, isLoading, router, user]);

  if (!user && (isLoading || !authChecked)) {
    return (
      <main className="role-loading" aria-label="Chargement de votre espace">
        <span />
      </main>
    );
  }

  if (!user || normalizeRole(user.role) !== role) {
    return null;
  }

  return <>{children}</>;
}
