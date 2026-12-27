"use client";

import {
  Bell,
  CalendarPlus,
  CalendarDays,
  MessagesSquare,
  Search,
  Scissors,
  UserRound,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useUserStore } from "@/stores/user.store";

export type AppNavigationTab =
  | "feed"
  | "appointments"
  | "booking"
  | "styles";

interface AppNavigationProps {
  activeTab?: AppNavigationTab;
  userName?: string;
  userLabel?: string;
}

const navigationItems = [
  {
    id: "feed" as const,
    label: "Espace publication",
    shortLabel: "Publication",
    href: "/users/dashboard",
    icon: MessagesSquare,
  },
  {
    id: "appointments" as const,
    label: "Mes RDV",
    shortLabel: "Mes RDV",
    href: "/appointments",
    icon: CalendarDays,
  },
  {
    id: "booking" as const,
    label: "Prendre RDV",
    shortLabel: "Prendre RDV",
    href: "/booking",
    icon: CalendarPlus,
  },
  {
    id: "styles" as const,
    label: "Choix de coiffure",
    shortLabel: "Coiffures",
    href: "/styles",
    icon: Scissors,
  },
];

export function AppNavigation({
  activeTab = "feed",
  userName,
  userLabel,
}: AppNavigationProps) {
  const [showPetals, setShowPetals] = useState(false);
  const user = useUserStore((state) => state.user);
  const loadUser = useUserStore((state) => state.loadUser);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowPetals(true), 3500);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!user) {
      void loadUser();
    }
  }, [loadUser, user]);

  const displayName =
    [user?.prenom, user?.nom].filter(Boolean).join(" ") ||
    userName ||
    "Mon profil";
  const displayLabel =
    user?.role === "admin"
      ? "Administratrice"
      : userLabel || "Cliente fidèle";

  const petals = [
    { left: "7%", delay: "0s", duration: "8.5s", size: "10px" },
    { left: "18%", delay: "1.4s", duration: "9.5s", size: "8px" },
    { left: "29%", delay: "3.1s", duration: "8s", size: "12px" },
    { left: "41%", delay: "0.8s", duration: "10s", size: "9px" },
    { left: "53%", delay: "2.4s", duration: "9s", size: "11px" },
    { left: "64%", delay: "4.2s", duration: "8.8s", size: "8px" },
    { left: "76%", delay: "1.9s", duration: "10.5s", size: "12px" },
    { left: "88%", delay: "3.6s", duration: "9.2s", size: "9px" },
  ];

  return (
    <>
    <header className="app-navigation">
      <div className="app-navigation-inner">
        <Link href="/users/dashboard" className="app-brand" aria-label="Accueil GigiBeauty">
          <Image
            src="/logo-gigibeauty.jpeg"
            alt=""
            width={74}
            height={74}
            priority
            className="app-brand-logo"
          />
          <span className="app-brand-copy">
            <strong>GigiBeauty</strong>
            <small>Blog &amp; Forum Salon</small>
          </span>
        </Link>

        <nav className="app-nav-tabs" aria-label="Navigation principale">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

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
          <div className="app-search">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              placeholder="Rechercher..."
              aria-label="Rechercher"
            />
          </div>

          <button
            type="button"
            className="app-notifications"
            aria-label="Notifications"
          >
            <Bell size={20} aria-hidden="true" />
            <span className="app-notification-dot" />
          </button>

          <Link href="/users/dashboard" className="app-user" aria-label="Voir mon profil">
            {user?.profil_picture ? (
              <img
                className="app-user-avatar app-user-avatar-image"
                src={user.profil_picture}
                alt=""
              />
            ) : (
              <span className="app-user-avatar" aria-hidden="true">
                {user?.prenom?.[0]?.toUpperCase() ??
                  user?.nom?.[0]?.toUpperCase() ??
                  <UserRound size={18} />}
              </span>
            )}
            <span className="app-user-copy">
              <strong>{displayName}</strong>
              <small>{displayLabel}</small>
            </span>
          </Link>
        </div>
      </div>
    </header>

    {showPetals && (
      <div className="app-petal-field" aria-hidden="true">
        {petals.map((petal, index) => (
          <span
            key={index}
            className="app-petal"
            style={{
              left: petal.left,
              width: petal.size,
              height: petal.size,
              animationDelay: petal.delay,
              animationDuration: petal.duration,
            }}
          />
        ))}
      </div>
    )}
    </>
  );
}
