---
version: 1
slug: "src-app-catalogpage-tsx"
primary_target: "src/app/CatalogPage.tsx"
related_targets:
  [
    "src/app/CatalogMasthead.tsx",
    "src/features/catalog/ServiceList.tsx",
    "src/features/catalog/add-service/ServiceFormView.tsx",
  ]
---

# Service catalog

Mode: Operate. A CI/CD learner adds a disposable service, finds it in the catalog, and reads the version and commit of the running build.

## Direction contract

**Thesis.** A late-1990s desktop utility for adding demo services and inspecting the deployment.

**Visual language.** A teal desktop frames a square silver window with a blue title bar. Raised edges mark controls and sunken edges mark editable or readable surfaces. System sans is used for the interface and monospace for build values.

**Story.** Add a service, see confirmation and the new row, and check the running build in the status strip. Desktop shortcuts move keyboard focus to their destinations.

**First viewport.** The window opens with the product title bar and the catalog heading. The narrower form and wider catalog sit beside each other on desktop and stack on narrow screens. Add service is the primary raised button.

**Form.** The user requested a Windows 97 look alike. The existing catalog supplied the side-by-side workspace. The direction was developed directly from that brief and the existing page.

**Finish.** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
