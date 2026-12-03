# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Product purpose

CI/CD Demo is a small service catalog for people learning CI/CD and deployments. The browser UI lets a visitor add a demo service, see it in the catalog, and check which application build is running from the version and commit in the footer.

## Capabilities and constraints

- Adding a service requires a unique name. The description is optional.
- The catalog stores entries in memory. It clears them hourly and on application restart.
- Go serves the UI and API on the same origin. For local development, Vite proxies API requests to Go.

## Accessibility

- Keep the add-service flow operable by keyboard, with visible focus and validation next to the relevant field.
- Support the catalog at narrow screen widths without horizontal scrolling.
