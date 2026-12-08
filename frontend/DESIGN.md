---
name: "CI/CD Demo"
description: "A late-1990s desktop utility for demo services and deployed build details."
colors:
  background: "#087b79"
  chrome: "#d1d1cb"
  panel: "#e2e2dc"
  card: "#ffffff"
  foreground: "#171b21"
  muted-foreground: "#474d52"
  highlight: "#ffffff"
  edge-light: "#e9e9e3"
  edge-shade: "#747873"
  edge-dark: "#303936"
  border: "#b2b4ae"
  title-start: "#182b75"
  title-end: "#285d9c"
  title-ink: "#ffffff"
  shortcut-ink: "#ffffff"
  utility-ink: "#234583"
  ring: "#172c77"
  success: "#21562c"
  success-surface: "#e7f2dd"
  destructive: "#971f20"
  destructive-surface: "#fff0eb"
  dark-background: "#103c43"
  dark-chrome: "#41494c"
  dark-panel: "#343c40"
  dark-card: "#272e33"
  dark-foreground: "#f1f2eb"
  dark-muted-foreground: "#ced5d6"
  dark-highlight: "#858f91"
  dark-edge-light: "#515d60"
  dark-edge-shade: "#20282a"
  dark-edge-dark: "#101516"
  dark-border: "#606d72"
  dark-title-start: "#191d4d"
  dark-title-end: "#355281"
  dark-utility-ink: "#c2d9ff"
  dark-ring: "#bfdaff"
  dark-success: "#bce7af"
  dark-success-surface: "#253c31"
  dark-destructive: "#ffc2bb"
  dark-destructive-surface: "#4b282a"
typography:
  page-title:
    fontFamily: 'Tahoma, Verdana, "DejaVu Sans", sans-serif'
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.25
  page-title-compact:
    fontFamily: 'Tahoma, Verdana, "DejaVu Sans", sans-serif'
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.25
  body:
    fontFamily: 'Tahoma, Verdana, "DejaVu Sans", sans-serif'
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4285714285714286
  section-title:
    fontFamily: 'Tahoma, Verdana, "DejaVu Sans", sans-serif'
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.4285714285714286
  small-label:
    fontFamily: 'Tahoma, Verdana, "DejaVu Sans", sans-serif'
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.3333333333333333
  build-value:
    fontFamily: "ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4285714285714286
rounded:
  square: "0px"
spacing:
  unit: "0.25rem"
  control-gap: "0.5rem"
  pane-gutter: "clamp(0.75rem, 3vw, 1.375rem)"
components:
  workspace:
    backgroundColor: "{colors.chrome}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.square}"
    padding: "0.25rem"
  title-bar:
    backgroundColor: "{colors.title-start}"
    textColor: "{colors.title-ink}"
    typography: "{typography.section-title}"
    padding: "0 0.625rem"
  task-pane:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.foreground}"
    padding: "0.5rem 0.875rem 1rem"
  button-primary:
    backgroundColor: "{colors.chrome}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.square}"
    padding: "0.5rem 1rem"
  button-primary-hover:
    backgroundColor: "{colors.edge-light}"
  button-refresh:
    backgroundColor: "{colors.chrome}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.square}"
    padding: "0.5rem 0.75rem"
  field-name:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.square}"
    padding: "0.25rem 0.625rem"
  field-description:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.square}"
    padding: "0.5rem 0.625rem"
  theme-switch:
    textColor: "{colors.title-ink}"
    typography: "{typography.small-label}"
  desktop-shortcut:
    backgroundColor: "{colors.chrome}"
    textColor: "{colors.shortcut-ink}"
    typography: "{typography.small-label}"
    rounded: "{rounded.square}"
  catalog-inset:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.square}"
    padding: "0.125rem"
  build-footer:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.muted-foreground}"
    typography: "{typography.body}"
    padding: "0.625rem clamp(0.75rem, 3vw, 1.375rem)"
  build-value:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    typography: "{typography.build-value}"
    padding: "0.25rem 0.625rem"
  form-success:
    backgroundColor: "{colors.success-surface}"
    textColor: "{colors.success}"
    typography: "{typography.body}"
    rounded: "{rounded.square}"
    padding: "0.5rem 0.625rem"
---

# Design System: CI/CD Demo

## Overview

**Creative North Star: "Late-1990s desktop utility"**

A teal desktop surrounds a silver window with a blue title bar. Square controls and crisp bevels give the interface the feel of a late-1990s desktop utility. The service form, catalog, and build details each have a distinct surface.

Retro and light mode are the defaults. The title bar offers a Theme picker and a separate Dark mode checkbox. The browser remembers both preferences.

**Key Characteristics:**

- Teal desktop, silver chrome, and a blue title bar
- Raised controls and sunken work surfaces
- Compact Tahoma typography with monospace build values

## Colors

- **Title blue** runs horizontally across the title bar and pairs with white text. Utility blue marks icons and links. Both themes use a dedicated focus color.
- **Teal** frames the window. The light theme uses silver chrome, lighter gray panes, and white work surfaces. Dark mode moves those surfaces to charcoal over deep teal.
- **Green and red** identify success and errors. Pair feedback colors with a label or message.

## Typography

Use Tahoma, Verdana, then DejaVu Sans for the interface. Set the page heading in bold at `1.25rem`, rising to `1.5rem` at `40rem`. Use bold `0.875rem` for section headings and regular `0.875rem` for body copy. Table headings, shortcut labels, and the theme label use `0.75rem`. Set version and commit values in monospace.

## Layout

The centered window has a maximum width of `64rem` until `80rem`, when a `5.5rem` shortcut column joins it inside a `72rem` grid. The form and catalog stack below `48rem`. At that breakpoint, they share a two-to-three split. The build status strip spans the bottom of the window.

Keep Name and Description as two table columns at every width. Allow long service names, descriptions, and build values to wrap. The Add service button fills the form below `40rem`. Title controls, catalog toolbar, and build details wrap as room narrows.

## Elevation & Depth

**The Bevel Rule.** Raise window frames, section panes, table headers, and resting buttons. Sink fields, the catalog well, build status, and pressed buttons. Both Retro color modes use one- and two-pixel inset edges with opposing highlights and shadows to make the surface depth clear.

## Shapes

Use square corners on windows, controls, and feedback panels. Keep focus outlines distinct from bevels in each theme. Give the primary action, Refresh, and the theme checkbox label a minimum height of `2.75rem`.

## Components

- **Title bar and shortcuts.** Place the terminal mark and product name beside the Theme picker and Dark mode checkbox. On wide screens, desktop shortcuts link to the service name field, catalog heading, and build status.
- **Add-service pane.** Use inset fields for the required unique name and optional description. Keep inline validation near each field, preserve the draft on failure, and make fields read-only during submission. On success, clear the form and announce the saved name for six seconds. Return focus to the name field when focus is still in the form. Keep the note about hourly and restart resets beside the action.
- **Catalog.** Place the count and Refresh control above the inset table. Use a green tint and “Just added” on the new row for ten seconds. The empty state links to the name field. Offer a retry after a load failure and show the last known catalog with its last successful check after a failed refresh when available.
- **Build status.** Use inset label-and-value cells for Version and Commit. Report missing details in text, offer a retry on request failure, and show last known values after a failed refresh.

## Do's and Don'ts

- Do keep the add-service flow keyboard operable with visible focus, field-level errors, and a skip link.
- Do reuse the desktop variants for buttons and fields, and keep layout in the owning feature. [Theme tokens and global styles](src/shared/styles.css)

## Theme implementation

Edit [theme.css](src/shared/theme.css) for colors, type, surface treatments, and control states in both color modes. The catalog uses `theme-*` utilities for visual roles such as the title bar, raised panes, and inset data surfaces. The shadcn button and field variants use those same utilities. Keep responsive layout and spacing in the owning component.

### Modern

Use [modern-theme.css](src/shared/modern-theme.css) for the Modern appearance. Its warm neutral canvas, flat bordered surfaces, rounded fields, and forest green primary action use the same layout and visual roles as Retro. Dark mode changes the palette independently of the selected appearance. Keep focus, validation, recent-entry feedback, and the build status readable in both palettes.
