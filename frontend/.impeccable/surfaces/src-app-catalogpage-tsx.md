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

**THESIS** — Treat the catalog as one application workspace. The entry form and list are two parts of the same task.

**OWN-WORLD** — Early-2000s desktop utility, interpreted through cobalt title chrome, a lavender task pane, an inset catalog, and a blue-gray status rail. Compact UI typography, with monospace for build values.

**STORY** — Add a service in the task pane, see the named confirmation and marked row, then confirm the build in the status rail. Retain keyboard recovery, refresh, and both themes.

**FIRST VIEWPORT** — A centered single window. The title bar and page heading span both columns. The form appears on the left and the wider catalog on the right, with build details below. On phones the form precedes the catalog. The green Add service button leads.

**FORM** — Explorer workspace, approved by the user. Dealt position 4, seed:a6186a55eb7c51ae.

**FINISH** — unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
