import { useEffect, useState } from "react";
import { VersionFooter } from "@/features/build-info/VersionFooter";
import { ServiceForm } from "@/features/catalog/add-service/ServiceForm";
import { ServiceList } from "@/features/catalog/ServiceList";
import { CatalogMasthead } from "./CatalogMasthead";

export function CatalogPage() {
  const [recentServiceId, setRecentServiceId] = useState<string>();

  useEffect(() => {
    if (!recentServiceId) return;

    const timeout = window.setTimeout(
      () => setRecentServiceId(undefined),
      10_000,
    );
    return () => window.clearTimeout(timeout);
  }, [recentServiceId]);

  return (
    <>
      <SkipToContent />
      <div className="mx-auto w-full max-w-console px-[min(0.625rem,2.6vw)] py-4 sm:px-6 sm:py-12 lg:py-16">
        <div className="overflow-hidden rounded-window border-3 border-window-edge bg-card shadow-(--window-shadow)">
          <CatalogMasthead />

          <main
            id="main-content"
            className="grid grid-cols-1 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
            tabIndex={-1}
          >
            <ServiceForm
              onServiceAdded={(service) => setRecentServiceId(service.id)}
            />
            <ServiceList recentServiceId={recentServiceId} />
          </main>
          <VersionFooter />
        </div>
      </div>
    </>
  );
}

function SkipToContent() {
  return (
    <a
      className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-10 focus:rounded-sm focus:bg-card focus:px-4 focus:py-2 focus:text-foreground focus:outline-2 focus:outline-offset-2 focus:outline-ring"
      href="#main-content"
    >
      Skip to content
    </a>
  );
}
