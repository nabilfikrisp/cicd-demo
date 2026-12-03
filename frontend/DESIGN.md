---
name: "CI/CD Demo"
description: "An Explorer workspace for a demo service catalog and its deployed build details."
colors:
  primary: "#305b21"
  primary-hover: "#407331"
  primary-foreground: "#ffffff"
  window-title: "#21449c"
  window-title-top: "#3768c1"
  window-title-foreground: "#ffffff"
  window-edge: "#264999"
  window-highlight: "#a3bef9"
  utility-ink: "#2a4d99"
  task-pane: "#e6ebf9"
  ring: "#315cba"
  success: "#166534"
  success-surface: "#f0fdf4"
  destructive: "#991b1b"
  destructive-surface: "#fef2f2"
  background: "#cddbf0"
  desktop-glow: "#edf4ff"
  desktop-shade: "#a8bcdf"
  foreground: "#192746"
  card: "#ffffff"
  muted: "#eef2fa"
  muted-foreground: "#435679"
  window-divider: "#abbcdb"
  toolbar: "#e9effa"
  statusbar: "#e2e9f6"
  border: "#c2cee5"
  input: "#7487ac"
  dark-primary: "#9bd375"
  dark-primary-hover: "#b6e390"
  dark-primary-foreground: "#17290d"
  dark-window-title: "#23449b"
  dark-window-title-top: "#375bb4"
  dark-window-edge: "#5078c6"
  dark-window-highlight: "#89a7ee"
  dark-utility-ink: "#b3c9ff"
  dark-task-pane: "#233454"
  dark-ring: "#a9c4ff"
  dark-success: "#b6f4a5"
  dark-success-surface: "#17302b"
  dark-destructive: "#ffb5be"
  dark-destructive-surface: "#352033"
  dark-background: "#111a31"
  dark-desktop-glow: "#283c67"
  dark-desktop-shade: "#0c1326"
  dark-foreground: "#edf2ff"
  dark-card: "#19243e"
  dark-muted: "#1c2b48"
  dark-muted-foreground: "#bccbe7"
  dark-window-divider: "#536990"
  dark-toolbar: "#213253"
  dark-statusbar: "#1d2c49"
  dark-border: "#425678"
  dark-input: "#7489b0"
typography:
  page-title:
    fontFamily: 'Tahoma, "Segoe UI", "Liberation Sans", sans-serif'
    fontSize: "2rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  page-title-compact:
    fontFamily: 'Tahoma, "Segoe UI", "Liberation Sans", sans-serif'
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.3333333333333333
    letterSpacing: "-0.025em"
  section-title:
    fontFamily: 'Tahoma, "Segoe UI", "Liberation Sans", sans-serif'
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.5
  body:
    fontFamily: 'Tahoma, "Segoe UI", "Liberation Sans", sans-serif'
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4285714285714286
  label:
    fontFamily: 'Tahoma, "Segoe UI", "Liberation Sans", sans-serif'
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.4285714285714286
  small-label:
    fontFamily: 'Tahoma, "Segoe UI", "Liberation Sans", sans-serif'
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.3333333333333333
  build-value:
    fontFamily: "ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4285714285714286
rounded:
  sm: "0.1875rem"
  lg: "0.375rem"
  window: "0.75rem"
spacing:
  unit: "0.25rem"
  control-gap: "0.5rem"
  pane-gutter: "min(1rem, 4vw)"
  pane-gutter-wide: "1.5rem"
  list-gutter: "min(0.75rem, 3vw)"
components:
  workspace:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.window}"
  title-bar:
    backgroundColor: "{colors.window-title}"
    textColor: "{colors.window-title-foreground}"
    padding: "0 0.75rem"
  task-pane:
    backgroundColor: "{colors.task-pane}"
    textColor: "{colors.foreground}"
    padding: "1rem min(1rem, 4vw) 1.25rem"
  catalog-inset:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.sm}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0.5rem 1rem"
    height: "2.75rem"
  button-primary-hover:
    backgroundColor: "{colors.primary}"
  button-refresh:
    backgroundColor: "{colors.toolbar}"
    textColor: "{colors.utility-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0.5rem 0.625rem"
    height: "2.75rem"
  field-name:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.sm}"
    padding: "0.25rem 0.625rem"
    height: "2.75rem"
  field-description:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.sm}"
    padding: "0.5rem 0.625rem"
  theme-switch:
    backgroundColor: "{colors.window-title}"
    textColor: "{colors.window-title-foreground}"
    height: "2.75rem"
  build-footer:
    backgroundColor: "{colors.statusbar}"
    textColor: "{colors.muted-foreground}"
    typography: "{typography.body}"
    padding: "0.625rem min(1rem, 4vw)"
  build-value:
    textColor: "{colors.foreground}"
    typography: "{typography.build-value}"
    rounded: "{rounded.sm}"
    padding: "0.125rem 0.5rem"
  form-success:
    backgroundColor: "{colors.success-surface}"
    textColor: "{colors.success}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "0.5rem 0.625rem"
---

# Design System: CI/CD Demo

## Overview

**Creative North Star: "Explorer workspace"**

CI/CD Demo uses one compact window inspired by early-2000s desktop utilities. A cobalt title bar frames the workspace. A tinted task pane holds the form, an inset catalog shows its results, and a status footer identifies the running build.

The workspace uses its own product mark and control labels. Light mode is the default. The title bar contains the Dark mode switch, and the browser remembers the selected theme.

## Colors

### Primary

- **Action green** leads the form and darkens to a solid fill on hover. Both themes give the Add service label its own foreground token.

### Secondary

- **Cobalt title chrome** uses a vertical gradient and a lighter top edge. White title text and the theme control stay readable over the title bar.
- **Utility blue** marks action icons, the refresh control, and the empty catalog link. The task pane is pale lavender in light mode and slate blue in dark mode.

### Tertiary

- **Success green** on a tinted surface marks the latest entry. Red text and a separate alert surface identify errors. Pair each feedback color with a label or message.

### Neutral

- A pale blue desktop surrounds white work surfaces and a blue-gray footer. Dark mode uses navy surfaces with distinct workspace, pane, and footer tones. Muted text supports field hints, service counts, and status messages.
- Separate surface edges with the window divider. Keep a stronger outline on fields and a visible keyboard focus ring on interactive controls.

## Typography

- Use the Tahoma system stack for headings, fields, labels, and text. The product name and section titles stay compact while the page heading anchors the workspace.
- Set the page heading in bold at `1.5rem`, rising to `2rem` at `40rem`. Set section headings at `1rem`. Use `0.875rem` for control labels and service rows, and `0.75rem` for catalog column labels and the recent-entry label.
- Keep the version and commit values in monospace. Allow long build values and user-entered text to wrap.

## Layout

- Center a single workspace with a maximum width of `69rem` including its side gutters. The title bar and page heading span the workspace above the two panes. Build details span the bottom.
- At `48rem` and up, put the form on the left and the wider catalog on the right using two and three parts of the available width. Below that breakpoint, stack the form above the catalog. Catalog names and descriptions share a row at wider widths and stack on smaller screens.
- Keep the service name above the description at every width. Both fields begin at the same height, and the description expands for multiline text. Let the primary button fill the available form width below `40rem`. Keep the reset note close to that button.
- Keep compact gaps on the quarter-rem scale. On narrow screens, cap the pane gutters at `4vw` and the list gutters at `3vw` so content has room to wrap when text is enlarged. Let the title controls, catalog toolbar, and build details wrap as space narrows.

## Elevation & Depth

Use the ambient shadow on the outer window. Add shallow inset shading to the catalog, fields, and build values. Use a lit edge on the title bar and dividers between the main areas to establish their boundaries. Both themes retain the same depth hierarchy.

## Shapes

Round the outer window to `0.75rem` and clip its chrome to that outline. Use smaller corners on fields, the catalog, utility buttons, and build values. Give the main submit button the standard control radius.

## Components

### Title bar

Keep the product mark, name, and labeled theme switch together. Keep the theme switch reachable by keyboard and honor reduced-motion preferences for its transitions.

### Add-service task pane

Use sentence case and one primary action, “Add service.” A pending submission keeps the form visible, makes the fields read-only, and labels the action “Adding service…” Inline validation identifies the field that needs attention. Preserve the draft on failure and keep general submission errors inside the form.

A successful submission clears the form and names the service in a polite status region under the submit button for six seconds. Mark the corresponding row “Just added” for ten seconds. Return focus to the name field when the user remains in the form.

### Catalog

Put the service count and Refresh control above the inset list. Link the empty state to the service name field. Offer a retry after a load failure. During a failed refresh, show any last known catalog with a message and the last successful check when available.

### Build status footer

Use a low-profile status surface with outlined label-and-value pairs for Version and Commit. Report unavailable details in text. Offer a retry when build details fail to load and retain last known values if a refresh fails.

| Area             | States                                                                                                                        |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Service catalog  | Loading, refreshing, empty, populated, recent addition, load failure with retry, and refresh failure with last known results. |
| Add-service form | Ready, inline validation, submitting, submission failure, and success.                                                        |
| Build details    | Loading, available, commit unavailable, retrying, and request failure with or without last known values.                      |

## Do's and Don'ts

- Do keep the add-service flow operable by keyboard, with a visible focus indicator and a skip link to the workspace.
- Do compose shadcn/ui primitives in feature views. Use variant props for reusable options such as touch sizing and keep layout in the owning feature. [Theme tokens and global styles](src/shared/styles.css)
