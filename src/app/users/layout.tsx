import { AppNavigation } from "@/components/app-navigation";

export default function UsersLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="app-shell">
      <AppNavigation activeTab="feed" />
      {children}
    </div>
  );
}
