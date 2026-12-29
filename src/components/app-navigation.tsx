"use client";

import {
  CalendarPlus,
  Home,
  LayoutDashboard,
  LogIn,
  MessagesSquare,
  Scissors,
  UserPlus,
  UserRound,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { useUserStore } from "@/stores/user.store";
import { getProfileMediaUrl } from "@/features/users/services/users.service";
import { NotificationBell } from "./notification-bell";

export type AppNavigationTab =
  | "home"
  | "publications"
  | "appointments"
  | "styles"
  | "admin";

interface AppNavigationProps {
  activeTab?: AppNavigationTab;
  publicPage?: boolean;
  userName?: string;
  userLabel?: string;
}

interface NavItem {
  id: AppNavigationTab | "login" | "register";
  label: string;
  shortLabel: string;
  href: string;
  icon: typeof Home;
}

const clientItems: NavItem[] = [
  { id: "home", label: "Mon espace", shortLabel: "Accueil", href: "/users/dashboard", icon: Home },
  { id: "publications", label: "Publications", shortLabel: "Publications", href: "/publications", icon: MessagesSquare },
  { id: "styles", label: "Coiffures", shortLabel: "Coiffures", href: "/coiffures", icon: Scissors },
  { id: "appointments", label: "Mes RDV", shortLabel: "Mes RDV", href: "/coiffures#mes-rendez-vous", icon: CalendarPlus },
];

const adminItems: NavItem[] = [
  { id: "admin", label: "Administration", shortLabel: "Admin", href: "/admin/dashboard", icon: LayoutDashboard },
  { id: "publications", label: "Publications", shortLabel: "Publications", href: "/admin/publications", icon: MessagesSquare },
  { id: "styles", label: "Le salon", shortLabel: "Coiffures", href: "/coiffures", icon: Scissors },
];

const publicItems: NavItem[] = [
  { id: "home", label: "Accueil", shortLabel: "Accueil", href: "/", icon: Home },
  { id: "styles", label: "Catalogue", shortLabel: "Coiffures", href: "/coiffures", icon: Scissors },
  { id: "publications", label: "Publications", shortLabel: "Publications", href: "/publications", icon: MessagesSquare },
];

function resolveTab(pathname: string): AppNavigationTab {
  if (
    pathname.startsWith("/publications") ||
    pathname.startsWith("/users/publications") ||
    pathname.startsWith("/admin/publications")
  ) {
    return "publications";
  }
  if (pathname.startsWith("/admin")) return "admin";
  if (pathname.startsWith("/coiffures")) return "styles";
  return "home";
}

export function AppNavigation({
  activeTab,
  publicPage = false,
  userName,
  userLabel,
}: AppNavigationProps) {
  const pathname = usePathname();
  const user = useUserStore((state) => state.user);
  const loadUser = useUserStore((state) => state.loadUser);

  useEffect(() => {
    if (!publicPage && !user) {
      void loadUser();
    }
  }, [loadUser, publicPage, user]);

  const isAdmin = user?.role?.toLowerCase() === "admin";
  const items = !user ? publicItems : isAdmin ? adminItems : clientItems;
  const currentTab = activeTab ?? resolveTab(pathname);

  const displayName =
    [user?.prenom, user?.nom].filter(Boolean).join(" ") ||
    userName ||
    (user ? "Mon profil" : "Visiteur");
  const displayLabel =
    isAdmin ? "Administrateur" : user ? userLabel || "Client" : "Accès libre";

  return (
    <header className="app-navigation">
      <div className="app-navigation-inner">
        <Link href={user ? (isAdmin ? "/admin/dashboard" : "/users/dashboard") : "/"} className="app-brand" aria-label="Accueil GigiBeauty">
          <Image
            src="/logo-gigibeauty-rond.png"
            alt="GigiBeauty"
            width={74}
            height={74}
            priority
            className="app-brand-logo"
          />
          <span className="app-brand-copy">
            <strong>GigiBeauty</strong>
            <small>Votre beauté, notre priorité</small>
          </span>
        </Link>

        <nav className="app-nav-tabs" aria-label="Navigation principale">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;

            return (
              <Link
                key={item.id}
                href={item.href}
                className={`app-nav-tab${isActive ? " app-nav-tab-active" : ""}`}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon size={18} aria-hidden="true" />
                <span className="app-nav-label">{item.label}</span>
                <span className="app-nav-short-label">{item.shortLabel}</span>
              </Link>
            );
          })}
        </nav>

        <div className="app-navigation-actions">
          {user ? (
            <>
              <NotificationBell />
              <Link
                href={isAdmin ? "/admin/dashboard" : "/users/dashboard"}
                className="app-user"
                aria-label="Voir mon espace"
              >
                {user.profil_picture ? (
                  <img
                    className="app-user-avatar app-user-avatar-image"
                    src={getProfileMediaUrl(user.profil_picture)}
                    alt=""
                  />
                ) : (
                  <span className="app-user-avatar" aria-hidden="true">
                    {user.prenom?.[0]?.toUpperCase() ??
                      user.nom?.[0]?.toUpperCase() ??
                      <UserRound size={18} />}
                  </span>
                )}
                <span className="app-user-copy">
                  <strong>{displayName}</strong>
                  <small>{displayLabel}</small>
                </span>
              </Link>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="app-auth-link">
                <LogIn size={16} aria-hidden="true" />
                <span>Connexion</span>
              </Link>
              <Link href="/auth/register" className="app-auth-cta">
                <UserPlus size={16} aria-hidden="true" />
                <span>S&apos;inscrire</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
