import { ThemeSwitch } from "./ThemeSwitch";

export function CatalogMasthead() {
  return (
    <header>
      <div className="flex flex-wrap items-center justify-between gap-x-4 border-t border-t-window-highlight bg-linear-to-b from-window-title-top to-window-title px-3 text-window-title-foreground sm:px-5">
        <div className="flex min-w-0 items-center gap-2 py-2 font-semibold">
          <img
            src="/console.svg"
            width="22"
            height="22"
            alt=""
            className="shrink-0"
          />
          <span className="wrap-anywhere">CI/CD Demo</span>
        </div>
        <ThemeSwitch />
      </div>
      <div className="border-y border-b-window-divider border-t-window-edge bg-linear-to-b from-card to-toolbar px-pane-gutter py-4 sm:px-6 sm:py-5">
        <h1 className="text-2xl font-bold tracking-tight sm:text-page-title">
          Service catalog
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Demo services for the current deployment.
        </p>
      </div>
    </header>
  );
}
