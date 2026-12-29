import { Suspense } from "react";

import { CoiffureDetailPage } from "@/features/coiffures/components/coiffure-detail-page";

async function CoiffureDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CoiffureDetailPage key={id} id={id} />;
}

export default function CoiffureDetailRoute({
  params,
}: PageProps<"/coiffures/[id]">) {
  return (
    <Suspense
      fallback={
        <main className="coiffure-detail-page">
          <section className="coiffure-detail-state" aria-live="polite">
            <span className="coiffure-detail-spinner" />
            <p>Chargement de la coiffure...</p>
          </section>
        </main>
      }
    >
      <CoiffureDetailContent params={params} />
    </Suspense>
  );
}
