import { AppNavigation } from "@/components/app-navigation";
import { CoiffuresPage } from "@/features/coiffures/components/coiffures-page";

export default function Home() {
  return (
    <div className="app-shell">
      <AppNavigation publicPage />
      <CoiffuresPage />
    </div>
  );
}
