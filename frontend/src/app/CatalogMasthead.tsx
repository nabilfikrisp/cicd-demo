import { ThemeSwitch } from "./ThemeSwitch";

export function CatalogMasthead() {
  return (
    <header>
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 theme-title-bar px-2.5">
        <div className="flex min-w-0 items-center gap-2 font-bold">
          <img src="/console.svg" width="18" height="18" alt="" />
          <span>CI/CD Demo</span>
        </div>
        <ThemeSwitch />
      </div>
      <div className="flex items-center gap-3 px-pane-gutter pt-5 pb-4">
        <span
          aria-hidden="true"
          className="grid size-12 shrink-0 place-items-center theme-icon-tile"
        >
          <img src="/console.svg" width="32" height="32" alt="" />
        </span>
        <div className="min-w-0">
          <h1 className="theme-page-heading">Service catalog</h1>
          <p className="mt-0.5 theme-note">
            Demo services for the current deployment.
          </p>
        </div>
      </div>
    </header>
  );
}
