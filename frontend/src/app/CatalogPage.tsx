import { FolderOpen, GitCommitHorizontal, SquarePlus } from "lucide-react";
import { useEffect, useState } from "react";
import { VersionFooter } from "@/features/build-info/VersionFooter";
import { ServiceForm } from "@/features/catalog/add-service/ServiceForm";
import { ServiceList } from "@/features/catalog/ServiceList";
import { CatalogMasthead } from "./CatalogMasthead";

const shortcuts = [
  { href: "#service-name", label: "Add service", icon: SquarePlus },
  { href: "#services-heading", label: "Services", icon: FolderOpen },
  { href: "#build-details", label: "Build details", icon: GitCommitHorizontal },
];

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
      <div className="mx-auto grid w-full max-w-console px-3 py-4 sm:px-5 sm:py-14 xl:max-w-6xl xl:grid-cols-[5.5rem_minmax(0,1fr)] xl:gap-6 xl:py-24">
        <nav aria-label="Desktop shortcuts" className="hidden xl:block">
          <ul className="grid gap-4" role="list">
            {shortcuts.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <a
                  href={href}
                  className="group flex flex-col items-center gap-1.5 px-1 py-2 theme-shortcut"
                >
                  <span className="grid size-9 place-items-center theme-shortcut-icon">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="theme-shortcut-label">{label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="theme-window min-w-0 p-1">
          <CatalogMasthead />

          <main
            id="main-content"
            className="grid gap-3 px-pane-gutter pb-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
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
      className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-10 theme-skip-link focus:px-4 focus:py-2"
      href="#main-content"
    >
      Skip to content
    </a>
  );
}
