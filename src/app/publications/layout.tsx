import { AppNavigation } from "@/components/app-navigation";

export default function PublicationsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="app-shell">
      <AppNavigation />
      {children}
    </div>
  );
}
