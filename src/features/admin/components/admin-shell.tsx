"use client";

import {
  CalendarCheck,
  CalendarDays,
  FilePenLine,
  Heart,
  LayoutDashboard,
  Scissors,
  ShieldCheck,
  Sparkles,
  UsersRound,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const adminLinks = [
  { label: "Vue d'ensemble", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Publications", href: "/admin/publications", icon: FilePenLine },
  { label: "Utilisateurs", href: "/admin/utilisateurs", icon: UsersRound },
  { label: "Carnet de RDV", href: "/admin/rendez-vous", icon: CalendarCheck },
  { label: "Coiffures", href: "/admin/coiffures", icon: Scissors },
  { label: "Agenda & créneaux", href: "/admin/agenda", icon: CalendarDays },
  { label: "Choix clients", href: "/admin/choix", icon: Sparkles },
  { label: "Pour ma reine", href: "/admin/ma-reine", icon: Heart, special: true },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar" aria-label="Navigation administrateur">
        <div className="admin-sidebar-brand">
          <Image
            src="/logo-gigibeauty-rond.png"
            alt="GigiBeauty"
            width={46}
            height={46}
            priority
          />
          <div>
            <strong>Espace gestion</strong>
            <small>GigiBeauty · Garoua</small>
          </div>
        </div>

        <nav className="admin-sidebar-links">
          {adminLinks.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const isSpecial = "special" in item && Boolean(item.special);
            const linkClassName = [
              isActive ? "admin-sidebar-link-active" : "",
              isSpecial ? "admin-sidebar-link-special" : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <Link
                href={item.href}
                key={item.href}
                className={linkClassName}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon size={18} fill={isSpecial ? "currentColor" : "none"} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="admin-sidebar-note">
          <ShieldCheck size={15} />
          <span>Données réelles issues des endpoints actifs</span>
        </div>
      </aside>

      <section className="admin-main">{children}</section>
    </main>
  );
}

interface AdminPageHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  icon: React.ReactNode;
}

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  icon,
}: AdminPageHeaderProps) {
  return (
    <header className="admin-heading">
      <div>
        <span>{eyebrow}</span>
        <h1>{title}</h1>
        {description && <p className="admin-heading-description">{description}</p>}
      </div>
      <div className="admin-heading-icon" aria-hidden="true">{icon}</div>
    </header>
  );
}
