import { Suspense } from "react";

import { AppNavigation } from "@/components/app-navigation";

export default function CoiffuresLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="app-shell">
      <Suspense fallback={null}>
        <AppNavigation publicPage />
      </Suspense>
      {children}
    </div>
  );
}
