import { AppNavigation } from "@/components/app-navigation";

export default function CoiffuresLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="app-shell">
      <AppNavigation publicPage />
      {children}
    </div>
  );
}
